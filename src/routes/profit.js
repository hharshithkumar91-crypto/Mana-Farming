const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { calculateNetReturn } = require('../utils/profit');

// Compare estimated net returns across different buyer offers
// body: { quantityKg, offers: [{ pricePerKg, transportCost, handlingCost, commission, label }] }
router.post('/compare', protect, async (req, res, next) => {
  try {
    const { quantityKg, offers } = req.body || {};

    if (!Number.isFinite(quantityKg) || quantityKg <= 0) {
      return res.status(400).json({ error: 'quantityKg must be a positive number' });
    }
    if (!Array.isArray(offers) || offers.length === 0) {
      return res.status(400).json({ error: 'offers must be a non-empty array' });
    }

    const results = offers.map((offer, idx) => {
      const { pricePerKg, transportCost, handlingCost, commission, label } = offer || {};
      if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
        throw new Error(`Offer ${idx}: pricePerKg must be a positive number`);
      }
      return {
        label: label || `Offer ${idx + 1}`,
        ...calculateNetReturn({
          quantityKg,
          pricePerKg,
          transportCost: Number(transportCost) || 0,
          handlingCost: Number(handlingCost) || 0,
          commission: Number(commission) || 0
        })
      };
    });

    // Sort by highest estimated net return
    results.sort((a, b) => b.estimatedNetReturn - a.estimatedNetReturn);

    res.json({ results });
  } catch (err) { next(err); }
});

module.exports = router;