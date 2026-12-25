const express = require('express');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const cleanText = (value, max = 120) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const ALLOWED_SOILS = ['loamy', 'clay', 'sandy', 'black', 'alluvial', 'other'];
const ALLOWED_WATER = ['well', 'canal', 'river', 'borewell', 'rainfed', 'other'];
const ALLOWED_CROP_STATUS = ['planned', 'growing', 'ready', 'harvested', 'cancelled'];

function normalizeCrops(crops) {
  if (!Array.isArray(crops)) return [];
  return crops
    .slice(0, 20)
    .filter((c) => c && cleanText(c.cropName, 80))
    .map((c) => ({
      cropName: cleanText(c.cropName, 80),
      status: ALLOWED_CROP_STATUS.includes(c.status) ? c.status : 'planned',
    }));
}

function normalizeLocation(loc) {
  if (!loc || typeof loc !== 'object') {
    return { type: 'Point', coordinates: [0, 0], district: '' };
  }
  const coords = Array.isArray(loc.coordinates) && loc.coordinates.length === 2
    ? loc.coordinates.map((n) => (Number.isFinite(Number(n)) ? Number(n) : 0))
    : [0, 0];
  return {
    type: 'Point',
    coordinates: coords,
    district: cleanText(loc.district, 50),
  };
}

// List current farmer's farms
router.get('/my', protect, async (req, res, next) => {
  try {
    const farms = await Farm.find({ farmer: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ farms });
  } catch (err) {
    next(err);
  }
});

// Create a new farm
router.post('/', protect, async (req, res, next) => {
  try {
    const { name, location, landSizeAcres, soilType, waterSource, crops } = req.body || {};
    if (!cleanText(name, 100)) return res.status(400).json({ error: 'Farm name is required' });

    const acres = Number(landSizeAcres);
    const safeSoil = ALLOWED_SOILS.includes(soilType) ? soilType : 'other';
    const safeWater = ALLOWED_WATER.includes(waterSource) ? waterSource : 'rainfed';
    const farm = await Farm.create({
      farmer: req.user.id,
      name: cleanText(name, 100),
      location: normalizeLocation(location),
      landSizeAcres: Number.isFinite(acres) && acres >= 0 ? acres : 0,
      soilType: safeSoil,
      waterSource: safeWater,
      crops: normalizeCrops(crops),
    });
    res.status(201).json({ farm });
  } catch (err) {
    next(err);
  }
});

// Update a farm (owner only)
router.patch('/:id', protect, verifyResourceOwnership('Farm', 'farmer'), async (req, res, next) => {
  try {
    const farm = req.resource;
    const body = req.body || {};
    if (body.name !== undefined) {
      const nextName = cleanText(body.name, 100);
      if (!nextName) return res.status(400).json({ error: 'Farm name cannot be empty' });
      farm.name = nextName;
    }
    if (body.landSizeAcres !== undefined) {
      const acres = Number(body.landSizeAcres);
      if (!Number.isFinite(acres) || acres < 0) return res.status(400).json({ error: 'Invalid land size' });
      farm.landSizeAcres = acres;
    }
    if (body.location !== undefined) farm.location = normalizeLocation(body.location);
    if (body.soilType !== undefined) {
      if (!ALLOWED_SOILS.includes(body.soilType)) {
        return res.status(400).json({ error: 'Invalid soil type' });
      }
      farm.soilType = body.soilType;
    }
    if (body.waterSource !== undefined) {
      if (!ALLOWED_WATER.includes(body.waterSource)) {
        return res.status(400).json({ error: 'Invalid water source' });
      }
      farm.waterSource = body.waterSource;
    }
    if (body.crops !== undefined) {
      farm.crops = normalizeCrops(body.crops);
    }

    await farm.save();
    res.json({ farm });
  } catch (err) {
    next(err);
  }
});

// Delete a farm (owner only)
router.delete('/:id', protect, verifyResourceOwnership('Farm', 'farmer'), async (req, res, next) => {
  try {
    await req.resource.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
