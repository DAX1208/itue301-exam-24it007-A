import { useState } from 'react';

const SAMPLE_HUBS = [
  { _id: '1', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
  { _id: '2', name: 'Surat Ring Road Hub', city: 'Surat', isOperational: true },
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const numericWeight = Number(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const estimate = isValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  function handleSubmit(e) {
    e.preventDefault();
    setBookedTrackingId(`SP${Date.now()}`);
  }

  return (
    <div className="page-container">
      <h2>Book a Parcel</h2>
      <form onSubmit={handleSubmit} className="form-card">
        <label>
          Origin Hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            {SAMPLE_HUBS.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city})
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

        <button type="submit" className="btn-primary">
          Book Parcel
        </button>
      </form>

      {bookedTrackingId && (
        <p className="success-msg">Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong></p>
      )}
    </div>
  );
}
