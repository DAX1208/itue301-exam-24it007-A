const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

function generateTrackingId() {
  const rand = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${rand}`;
}

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email,
    });

    return res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const existing = await Parcel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    if (existing.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: you do not own this parcel' });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: existing._id, customerId: req.user.id, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { new: true }
    ).populate('originHubId', 'name city');

    if (!updated) {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }

    return res.status(200).json({ success: true, parcel: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;
    const nextIdx = FLOW.indexOf(nextStatus);
    if (nextIdx <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid next status' });
    }

    const existing = await Parcel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const expectedCurrent = FLOW[nextIdx - 1];
    const updated = await Parcel.findOneAndUpdate(
      { _id: existing._id, status: expectedCurrent },
      { $set: { status: nextStatus } },
      { new: true }
    ).populate('originHubId', 'name city');

    if (!updated) {
      return res.status(400).json({
        success: false,
        message: `Cannot move parcel from '${existing.status}' to '${nextStatus}'`,
      });
    }

    return res.status(200).json({ success: true, parcel: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
