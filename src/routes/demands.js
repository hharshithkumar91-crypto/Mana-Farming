const express = require('express');
const router = express.Router();
const BuyerDemand = require('../modules/demands/buyerDemand.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const cleanText = (v, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Public list of active buyer crop requirements so farmers can discover demand.
router.get('/', async (req, res, next) => {
  try {
    const filter = { status: 'open' };
    if (req.query.crop) {
      filter.cropName = { $regex: cleanText(req.query.crop, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }
    const demands = await BuyerDemand.find(filter)
      .populate('buyer', 'name district role verified')
      .sort({ neededByDate: 1 })
      .limit(60)
      .lean();
    return res.json({ demands });
  } catch (err) {
    return next(err);
  }
});

// Publish a new buyer crop requirement.
router.post('/', protect, async (req, res, next) => {
  try {
    const { cropName, quantityKg, targetPricePerKg, deliveryDistrict, neededByDate, qualityNotes } = req.body || {};
    const cleanCrop = cleanText(cropName, 80);
    const cleanDistrict = cleanText(deliveryDistrict, 80);
    const qty = Number(quantityKg);
    const price = Number(targetPricePerKg);
    const needed = new Date(neededByDate);

    if (!cleanCrop || !cleanDistrict) {
      return res.status(400).json({ error: 'Crop name and delivery district are required' });
    }
    if (!Number.isFinite(qty) || qty < 10 || qty > 5000000) {
      return res.status(400).json({ error: 'Quantity must be between 10 and 5,000,000 kg' });
    }
    if (!Number.isFinite(price) || price < 1 || price > 100000) {
      return res.status(400).json({ error: 'Target price per kg must be positive' });
    }
    if (Number.isNaN(needed.getTime())) {
      return res.status(400).json({ error: 'Valid expected delivery date is required' });
    }

    const demand = await BuyerDemand.create({
      buyer: req.user.id,
      cropName: cleanCrop,
      quantityKg: qty,
      targetPricePerKg: price,
      deliveryDistrict: cleanDistrict,
      neededByDate: needed,
      qualityNotes: cleanText(qualityNotes, 300),
      status: 'open',
    });

    return res.status(201).json({ demand });
  } catch (err) {
    return next(err);
  }
});

// Update demand status (owner only).
router.patch('/:id', protect, verifyResourceOwnership('BuyerDemand', 'buyer'), async (req, res, next) => {
  try {
    const nextStatus = String(req.body?.status || '');
    if (!['open', 'fulfilled', 'closed'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid demand status' });
    }
    req.resource.status = nextStatus;
    await req.resource.save();
    return res.json({ demand: req.resource });
  } catch (err) {
    return next(err);
  }
});

// Delete a buyer demand (owner only).
router.delete('/:id', protect, verifyResourceOwnership('BuyerDemand', 'buyer'), async (req, res, next) => {
  try {
    await req.resource.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
