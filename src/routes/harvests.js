const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const Harvest = require('../modules/harvests/harvest.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const cleanText = (value, max = 80) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// List current farmer's harvests
router.get('/my', protect, async (req, res, next) => {
  try {
    const harvests = await Harvest.find({ farmer: req.user.id })
      .populate('farm', 'name location')
      .sort({ expectedHarvestDate: 1 })
      .lean();
    res.json({ harvests });
  } catch (err) {
    next(err);
  }
});

// Create a new harvest record linked to a farmer-owned farm
router.post('/', protect, async (req, res, next) => {
  try {
    const { farm, cropName, sowingDate, expectedHarvestDate, estimatedQuantityKg } = req.body || {};

    if (!mongoose.isValidObjectId(farm)) return res.status(400).json({ error: 'Valid farm ID required' });
    if (!cleanText(cropName, 80)) return res.status(400).json({ error: 'Crop name required' });
    if (!sowingDate || !expectedHarvestDate) return res.status(400).json({ error: 'Sowing and expected harvest dates are required' });

    const ownedFarm = await Farm.findOne({ _id: farm, farmer: req.user.id }).select('_id');
    if (!ownedFarm) return res.status(403).json({ error: 'Selected farm was not found under your account' });

    const sowing = new Date(sowingDate);
    const expected = new Date(expectedHarvestDate);
    if (Number.isNaN(sowing.getTime()) || Number.isNaN(expected.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }
    if (expected <= sowing) {
      return res.status(400).json({ error: 'Expected harvest date must be after sowing date' });
    }

    const qty = Number(estimatedQuantityKg);
    if (!Number.isFinite(qty) || qty < 0) {
      return res.status(400).json({ error: 'Estimated quantity must be non-negative' });
    }

    const harvest = await Harvest.create({
      farmer: req.user.id,
      farm,
      cropName: cleanText(cropName, 80),
      sowingDate: sowing,
      expectedHarvestDate: expected,
      estimatedQuantityKg: qty,
      status: 'planned',
    });

    res.status(201).json({ harvest });
  } catch (err) {
    next(err);
  }
});

// Update a harvest (owner only)
router.patch('/:id', protect, verifyResourceOwnership('Harvest', 'farmer'), async (req, res, next) => {
  try {
    const harvest = req.resource;
    const body = req.body || {};

    if (body.status !== undefined) {
      const allowedStatus = ['planned', 'growing', 'ready', 'harvested', 'cancelled'];
      if (!allowedStatus.includes(body.status)) return res.status(400).json({ error: 'Invalid status' });
      harvest.status = body.status;
    }
    if (body.cropName !== undefined) {
      const name = cleanText(body.cropName, 80);
      if (!name) return res.status(400).json({ error: 'Crop name cannot be empty' });
      harvest.cropName = name;
    }
    if (body.estimatedQuantityKg !== undefined) {
      const qty = Number(body.estimatedQuantityKg);
      if (!Number.isFinite(qty) || qty < 0) return res.status(400).json({ error: 'Invalid quantity' });
      harvest.estimatedQuantityKg = qty;
    }
    if (body.expectedHarvestDate !== undefined) {
      const d = new Date(body.expectedHarvestDate);
      if (Number.isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid date' });
      harvest.expectedHarvestDate = d;
    }

    await harvest.save();
    res.json({ harvest });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
