import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const res = await api.get('/hubs');
        if (!active) return;
        const list = res.data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational) || list[0];
        if (firstOperational) setOriginHubId(firstOperational._id);
      } catch {
        if (active) setError('Unable to load hubs. Please try again.');
      } finally {
        if (active) setLoadingHubs(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const numericWeight = Number(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const estimate = isValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);
    try {
      const res = await api.post('/parcels', {
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType,
      });
      setBookedTrackingId(res.data.parcel.trackingId);
      setDestinationCity('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <h2>Book a Parcel</h2>
      {loadingHubs && <p>Loading hubs...</p>}
      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleSubmit} className="form-card">
        <label>
          Origin Hub
          <select
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
            disabled={loadingHubs}
          >
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city}){hub.isOperational ? '' : ' - Unavailable'}
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination City
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>

        <label>
          Service Type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x)</option>
          </select>
        </label>

        <div className="estimate-box">
          Estimated charge: <strong>₹{estimate}</strong>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting || loadingHubs}>
          {submitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>

      {bookedTrackingId && (
        <p className="success-msg">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>
        </p>
      )}
    </div>
  );
}
