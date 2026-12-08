# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

**Roll Number:** 24IT007  
**Batch:** A  
**Repository:** https://github.com/DAX1208/itue301-exam-24it007-A.git

---

## 1. Setup & Run Instructions

### Prerequisites
- Node.js (v18+) and npm
- Local MongoDB Community Server running on `127.0.0.1:27017`

### Backend (`/backend`)
```bash
cd backend
cp .env.example .env
# Set MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel, PORT=5000, and a strong JWT_SECRET
npm install
node config/seedHubs.js
npm start
```

> **Creating an Agent Account:** Register a normal account via `POST /api/v1/auth/register` (which always assigns `role: "customer"`), then update its role directly in MongoDB (`db.Customer.updateOne({ email: "..." }, { $set: { role: "agent" } })`) and log in again to receive an `agent` JWT.

### Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev
```

---

## 2. REST API Endpoints & Richardson Maturity Model

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register customer (bcrypt hash, role always `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and issue 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate, compute server-side charge, book parcel, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (populated origin hub, newest first) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel `booked` parcel (403 if not owner, 400 if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Atomic forward-only transition (`booked → in-transit → out-for-delivery → delivered`) |

**Richardson Maturity Model Level:** **Level 2 (Resources + HTTP Verbs + Status Codes).**  
The API models domain resources as distinct noun-based URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`), uses standard HTTP methods (`GET`, `POST`, `PATCH`) with appropriate semantics, and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## 3. Frontend Lazy-Loading Bundle Evidence

`AgentPanel` is loaded via `React.lazy()` and `<Suspense fallback={...}>` in `frontend/src/App.jsx`, producing a separate code-split chunk that downloads only when an agent navigates to `/agent`.

| Build State | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- |
| **Before `React.lazy`** (static import) | `333.16 kB` (`gzip: 108.85 kB`) | None (bundled in main JS) |
| **After `React.lazy`** (`AgentPanel` split) | `334.27 kB` (`gzip: 109.34 kB`) | `AgentPanel-ysoeJB2g.js` — `0.29 kB` (`gzip: 0.23 kB`) |

---

## 4. Hub Caching (`node-cache`) Timing Evidence

Measured on `GET /api/v1/hubs` (`TTL = 60s`, cache key `hubs:all`, invalidated via `PATCH /api/v1/hubs/:id`):

| Request Type | Run 1 | Run 2 | Run 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| **`X-Cache: MISS`** (MongoDB query) | `10.27 ms` | `4.14 ms` | `2.84 ms` | **`5.75 ms`** |
| **`X-Cache: HIT`** (In-memory `node-cache`) | `1.11 ms` | `1.20 ms` | `0.98 ms` | **`1.10 ms`** |

**Interpretation:** Serving `GET /api/v1/hubs` from in-memory `node-cache` (`1.10 ms` avg) eliminates the MongoDB round-trip and is ~5.2x faster than a cache `MISS` (`5.75 ms` avg).

---

## 5. Multi-Instance Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks both in-memory `node-cache` and the in-process `EventEmitter` because each instance has isolated process memory, violating **stateless service design**. When an agent calls `PATCH /api/v1/hubs/:id` on Instance A, only Instance A deletes `hubs:all`, leaving Instances B and C serving stale hub data until their 60s TTL expires; similarly, an in-process `EventEmitter` loses pending `parcel-booked` notifications if that instance crashes or restarts before the 2-second SMS job finishes. To make all backend instances truly stateless, replace `node-cache` with a shared **Redis** cache (so all instances read and invalidate the same `hubs:all` key) and replace `EventEmitter` with a durable **message broker / job queue** (such as **RabbitMQ**, **BullMQ on Redis**, or **Kafka**) processed by independent worker processes.
