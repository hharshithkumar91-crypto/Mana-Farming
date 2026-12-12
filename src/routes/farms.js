const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const cleanText = (value, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';

// List current farmer's farms
router.get('/my', protect, async (req, res, next) => {
  try {
    const farms = await Farm.find({ farmer: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ farms });
  } catch (err) { next(err); }
});

// Create a new farm
router.post('/', protect, async (req, res, next) => {
  try {
    const { name, location, landSizeAcres, soilType, waterSource } = req.body || {};
    if (!cleanText(name, 100)) return res.status(400).json({ error: 'Farm name is required' });

    const farm = await Farm.create({
      farmer: req.user.id,
      name: cleanText(name, 100),
      location: location || { type: 'point', coordinates: [0, 0], district: cleanText(location?.district, 50) },
      landSizeAcres: Number(landSizeAcres) || 0,
      soilType: cleanText(soilType, 20) || 'other',
      waterSource: cleanText(waterSource, 20) || 'rainfed',
    });
    res.status(201).json({ farm });
  } catch (err) { next(err); }
});

// Update a farm (owner only)
router.patch('/:id', protect, verifyResourceOwnership('Farm', 'farmer'), async (req, res, next) => {
  try {
    const farm = req.resource;
    const body = req.body || {};
    const allowed = ['name', 'landSizeAcres', 'soilType', 'waterSource', 'location'];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        if (key === 'name') farm[key] = cleanText(body[key], 100);
        else if (key === 'landSizeAcres') farm[key] = Number(body[key]) || 0;
        else if (key === 'location' && typeof body[key] === 'object') {
          farm[key] = {
            type: 'point',
            coordinates: body[key].coordinates || [0, 0],
            district: cleanText(body[key].district, 50)
          };
        }
        else farm[key] = cleanText(body[key], 20);
      }
    }
    await farm.save();
    res.json({ farm });
  } catch (err) { next(err); }
});

// Delete a farm (owner only)
router.delete('/:id', protect, verifyResourceOwnership('Farm', 'farmer'), async (req, res, next) => {
  try {
    await req.resource.deleteOne();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;