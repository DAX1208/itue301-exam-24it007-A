import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/parcels/my');
        if (active) {
          setParcels(res.data.parcels || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchParcels();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;
    try {
      const res = await api.patch(`/parcels/${target._id}/cancel`);
      const updated = res.data.parcel;
      setParcels((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to cancel parcel.');
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="page-container">
      <h2>My Parcels</h2>

      <div className="filter-bar">
        <label htmlFor="status-filter">Filter by status:</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <p className="error-msg">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found.</p>
      )}

      <div className="parcel-grid">
        {filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
