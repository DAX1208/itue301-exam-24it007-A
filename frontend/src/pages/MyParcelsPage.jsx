import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([
    {
      _id: 'demo1',
      trackingId: 'SP1700000000123',
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'express',
      status: 'booked',
      charge: 135,
    },
  ]);

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((p) => (p.trackingId === trackingId ? { ...p, status: 'cancelled' } : p))
    );
  }

  return (
    <div className="page-container">
      <h2>My Parcels</h2>
      <div className="parcel-grid">
        {parcels.map((parcel) => (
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
