const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const router = express.Router();
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');
const PlantScan = require('../modules/scanner/plantScan.model');
const Farm = require('../modules/farms/farm.model');
const { isCropVisionConfigured, diagnoseLeafBuffer } = require('../integrations/cropVisionProvider');

const ALLOWED_MODES = ['identify', 'count_fruits', 'growth_stage', 'health'];
const ALLOWED_STAGES = ['seedling', 'vegetative', 'flowering', 'fruiting', 'maturity', 'not_assessed'];
const cleanText = (v, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(Object.assign(new Error('Only JPEG, PNG or WebP images are accepted'), { status: 400 }));
    }
    cb(null, true);
  },
});

// Fail closed: never fabricate a crop disease result unless CROP_HEALTH_API_KEY is configured.
router.post('/', protect, upload.single('leaf'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Upload a JPEG, PNG or WebP leaf image (maximum 5 MB).' });
  if (!isCropVisionConfigured()) {
    return res.status(503).json({
      error: 'Crop image analysis is not configured yet. No diagnosis has been generated.',
      code: 'CROP_MODEL_NOT_CONFIGURED',
      nextStep: 'Please consult your local KVK or Agriculture Extension Officer for diagnosis.',
    });
  }
  try {
    const diagnosis = await diagnoseLeafBuffer(req.file.buffer, req.file.mimetype);
    return res.json(diagnosis);
  } catch (err) {
    console.error('[crop-scan]', err.message);
    return res.status(502).json({ error: 'Unable to complete leaf analysis with external model provider right now' });
  }
});

// List signed-in user's saved plant scan history & actual harvest comparisons.
router.get('/history', protect, async (req, res, next) => {
  try {
    const scans = await PlantScan.find({ user: req.user.id })
      .populate('farm', 'name location')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return res.json({ scans });
  } catch (err) {
    return next(err);
  }
});

// Save a validated vision result or a farmer-entered field count observation.
router.post('/history', protect, async (req, res, next) => {
  try {
    const {
      farm,
      scanMode,
      plantCommonName,
      scientificName,
      cropCategory,
      growthStage,
      visibleFruitCount,
      visibleFlowerCount,
      estimatedTotalRange,
      confidence,
      modelVersion,
      sourceType,
      notes,
    } = req.body || {};

    const cleanPlant = cleanText(plantCommonName, 100);
    if (cleanPlant.length < 2) {
      return res.status(400).json({ error: 'Plant name is required (at least 2 characters)' });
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

    const parseOptionalCount = (val, max = 10000) => {
      if (val === undefined || val === null || val === '') return null;
      const num = Number(val);
      if (!Number.isFinite(num) || num < 0 || num > max) {
        throw Object.assign(new Error('Count must be a non-negative number'), { status: 400 });
      }
      return Math.round(num);
    };

    const safeConfidence =
      confidence === undefined || confidence === null || confidence === ''
        ? null
        : Number(confidence);
    if (safeConfidence !== null && (!Number.isFinite(safeConfidence) || safeConfidence < 0 || safeConfidence > 1)) {
      return res.status(400).json({ error: 'Confidence must be between 0 and 1' });
    }

    const scan = await PlantScan.create({
      user: req.user.id,
      farm: farmId,
      scanMode: ALLOWED_MODES.includes(scanMode) ? scanMode : 'identify',
      plantCommonName: cleanPlant,
      scientificName: cleanText(scientificName, 120),
      cropCategory: cleanText(cropCategory, 60),
      growthStage: ALLOWED_STAGES.includes(growthStage) ? growthStage : 'not_assessed',
      visibleFruitCount: parseOptionalCount(visibleFruitCount),
      visibleFlowerCount: parseOptionalCount(visibleFlowerCount),
      estimatedTotalRange: cleanText(estimatedTotalRange, 80),
      confidence: safeConfidence,
      modelVersion: cleanText(modelVersion, 80) || 'farmer_field_observation',
      sourceType: sourceType === 'validated_vision_model' ? 'validated_vision_model' : 'farmer_observation',
      notes: cleanText(notes, 400),
    });

    return res.status(201).json({ scan });
  } catch (err) {
    return next(err);
  }
});

// Record actual harvested count/weight later to compare against initial scan estimates.
router.patch('/history/:id/actual', protect, verifyResourceOwnership('PlantScan', 'user'), async (req, res, next) => {
  try {
    const { actualHarvestCount, actualHarvestKg, notes } = req.body || {};
    if (actualHarvestCount !== undefined && actualHarvestCount !== null && actualHarvestCount !== '') {
      const c = Number(actualHarvestCount);
      if (!Number.isFinite(c) || c < 0 || c > 1000000) {
        return res.status(400).json({ error: 'Invalid actual harvest count' });
      }
      req.resource.actualHarvestCount = Math.round(c);
    }
    if (actualHarvestKg !== undefined && actualHarvestKg !== null && actualHarvestKg !== '') {
      const kg = Number(actualHarvestKg);
      if (!Number.isFinite(kg) || kg < 0 || kg > 1000000) {
        return res.status(400).json({ error: 'Invalid actual harvest weight' });
      }
      req.resource.actualHarvestKg = Number(kg.toFixed(2));
    }
    if (typeof notes === 'string' && notes.trim()) {
      req.resource.notes = cleanText(notes, 400);
    }
    await req.resource.save();
    return res.json({ scan: req.resource });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
