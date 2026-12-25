const crypto = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const HarvestLot = require('../modules/traceability/harvestLot.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const ALLOWED_STAGES = ['sowing', 'field_care', 'harvested', 'graded', 'stored', 'dispatched', 'delivered'];
const cleanText = (v, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function buildLotCode() {
  const datePart = new Date().toISOString().slice(2, 10).replaceAll('-', '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MF-${datePart}-${randPart}`;
}

// List signed-in farmer's harvest lots (Crop Passports).
router.get('/my', protect, async (req, res, next) => {
  try {
    const lots = await HarvestLot.find({ farmer: req.user.id })
      .populate('farm', 'name location')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ lots });
  } catch (err) {
    return next(err);
  }
});

// Public verification lookup by lot code (returns non-sensitive origin & event history).
router.get('/lot/:lotCode', async (req, res, next) => {
  try {
    const code = cleanText(req.params.lotCode, 32).toUpperCase();
    if (!/^MF-[A-Z0-9-]+$/.test(code)) {
      return res.status(400).json({ error: 'Invalid harvest lot code format' });
    }
    const lot = await HarvestLot.findOne({ lotCode: code })
      .populate('farmer', 'name district verified')
      .lean();
    if (!lot) {
      return res.status(404).json({ error: 'Harvest lot passport not found' });
    }
    return res.json({
      lot,
      transparencyNotice: 'Origin and handling events below are farmer/handler recorded timestamps, not laboratory certification.',
    });
  } catch (err) {
    return next(err);
  }
});

// Create a new harvest lot passport.
router.post('/', protect, async (req, res, next) => {
  try {
    const { farm, cropName, variety, quantityKg, originDistrict, harvestDate, storageMethod } = req.body || {};
    const cleanCrop = cleanText(cropName, 80);
    const cleanDistrict = cleanText(originDistrict, 80);
    const qty = Number(quantityKg);
    const hDate = harvestDate ? new Date(harvestDate) : new Date();

    if (!cleanCrop || !cleanDistrict) {
      return res.status(400).json({ error: 'Crop name and origin district are required' });
    }
    if (!Number.isFinite(qty) || qty <= 0 || qty > 1000000) {
      return res.status(400).json({ error: 'Quantity must be between 1 and 1,000,000 kg' });
    }
    if (Number.isNaN(hDate.getTime())) {
      return res.status(400).json({ error: 'Valid harvest date is required' });
    }

    let farmId = null;
    if (farm) {
      if (!mongoose.isValidObjectId(farm)) {
        return res.status(400).json({ error: 'Invalid farm ID' });
      }
      const owned = await Farm.findOne({ _id: farm, farmer: req.user.id }).select('_id');
      if (!owned) {
        return res.status(403).json({ error: 'Selected farm was not found under your account' });
      }
      farmId = owned._id;
    }

    const lot = await HarvestLot.create({
      lotCode: buildLotCode(),
      farmer: req.user.id,
      farm: farmId,
      cropName: cleanCrop,
      variety: cleanText(variety, 80),
      quantityKg: qty,
      originDistrict: cleanDistrict,
      harvestDate: hDate,
      storageMethod: cleanText(storageMethod, 120) || 'Dry ventilated sacks',
      events: [
        {
          stage: 'harvested',
          location: cleanDistrict,
          notes: `Lot registered (${qty} kg)`,
          recordedBy: 'farmer_recorded',
          recordedAt: hDate,
        },
      ],
    });

    return res.status(201).json({ lot });
  } catch (err) {
    return next(err);
  }
});

// Append a journey checkpoint (grading, storage, dispatch, delivery) by the lot owner.
router.post('/:id/events', protect, verifyResourceOwnership('HarvestLot', 'farmer'), async (req, res, next) => {
  try {
    const { stage, location, notes } = req.body || {};
    if (!ALLOWED_STAGES.includes(stage)) {
      return res.status(400).json({ error: 'Invalid journey stage' });
    }
    req.resource.events.push({
      stage,
      location: cleanText(location, 120) || req.resource.originDistrict,
      notes: cleanText(notes, 300),
      recordedBy: 'farmer_recorded',
      recordedAt: new Date(),
    });
    await req.resource.save();
    return res.json({ lot: req.resource });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
