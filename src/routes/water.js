const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const WaterLog = require('../modules/water/waterLog.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const ALLOWED_METHODS = ['drip', 'sprinkler', 'furrow', 'flood', 'rainfed_observation'];

// List signed-in farmer's water & moisture observations along with threshold alerts.
router.get('/my', protect, async (req, res, next) => {
  try {
    const logs = await WaterLog.find({ farmer: req.user.id })
      .populate('farm', 'name location')
      .sort({ recordedAt: -1 })
      .limit(100)
      .lean();

    const totalLitres = logs.reduce((sum, item) => sum + (Number(item.waterUsedLitres) || 0), 0);
    const alerts = logs
      .filter((item) => item.soilMoisturePercent !== null && item.soilMoisturePercent < item.lowMoistureThreshold)
      .map((item) => ({
        logId: item._id,
        farmName: item.farm?.name || 'Farm',
        soilMoisturePercent: item.soilMoisturePercent,
        threshold: item.lowMoistureThreshold,
        recordedAt: item.recordedAt,
      }));

    return res.json({
      logs,
      summary: {
        entries: logs.length,
        totalLitres,
        lowMoistureAlerts: alerts.length,
      },
      alerts,
    });
  } catch (err) {
    return next(err);
  }
});

// Record an irrigation activity or soil moisture observation against a farmer-owned farm.
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      farm,
      method,
      durationMinutes = 0,
      waterUsedLitres = 0,
      soilMoisturePercent,
      lowMoistureThreshold = 25,
      notes = '',
      recordedAt,
    } = req.body || {};

    if (!mongoose.isValidObjectId(farm)) {
      return res.status(400).json({ error: 'Valid farm ID is required' });
    }
    const ownedFarm = await Farm.findOne({ _id: farm, farmer: req.user.id }).select('_id');
    if (!ownedFarm) {
      return res.status(403).json({ error: 'Selected farm was not found under your account' });
    }

    const safeMethod = ALLOWED_METHODS.includes(method) ? method : 'drip';
    const duration = Number(durationMinutes);
    const litres = Number(waterUsedLitres);
    const threshold = Number(lowMoistureThreshold);

    if (!Number.isFinite(duration) || duration < 0 || duration > 1440) {
      return res.status(400).json({ error: 'Duration must be between 0 and 1440 minutes' });
    }
    if (!Number.isFinite(litres) || litres < 0 || litres > 10000000) {
      return res.status(400).json({ error: 'Water usage must be a valid non-negative number of litres' });
    }
    if (!Number.isFinite(threshold) || threshold < 5 || threshold > 80) {
      return res.status(400).json({ error: 'Alert threshold must be between 5% and 80%' });
    }

    let moisture = null;
    if (soilMoisturePercent !== undefined && soilMoisturePercent !== null && soilMoisturePercent !== '') {
      moisture = Number(soilMoisturePercent);
      if (!Number.isFinite(moisture) || moisture < 0 || moisture > 100) {
        return res.status(400).json({ error: 'Soil moisture must be between 0% and 100%' });
      }
    }

    const dateObj = recordedAt ? new Date(recordedAt) : new Date();
    if (Number.isNaN(dateObj.getTime())) {
      return res.status(400).json({ error: 'Invalid observation timestamp' });
    }

    const log = await WaterLog.create({
      farmer: req.user.id,
      farm,
      method: safeMethod,
      durationMinutes: duration,
      waterUsedLitres: litres,
      soilMoisturePercent: moisture,
      lowMoistureThreshold: threshold,
      sourceType: 'farmer_observation',
      notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
      recordedAt: dateObj,
    });

    return res.status(201).json({ log });
  } catch (err) {
    return next(err);
  }
});

// Delete a water observation log (owner only).
router.delete('/:id', protect, verifyResourceOwnership('WaterLog', 'farmer'), async (req, res, next) => {
  try {
    await req.resource.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
