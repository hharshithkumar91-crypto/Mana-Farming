const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { calculateNetReturn } = require('../utils/profit');

// Compare estimated net returns across buyer/mandi offers
router.post('/compare', protect, (req, res, next) => {
  try {
    const { quantityKg, offers } = req.body || {};
    const qty = Number(quantityKg);

    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: 'quantityKg must be a positive number' });
    }
    if (!Array.isArray(offers) || offers.length === 0 || offers.length > 20) {
      return res.status(400).json({ error: 'Provide between 1 and 20 offers to compare' });
    }

    const results = offers.map((offer, idx) => {
      const pricePerKg = Number(offer?.pricePerKg);
      if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
        throw Object.assign(new Error(`Offer ${idx + 1}: pricePerKg must be a positive number`), { status: 400 });
      }
      const label = typeof offer?.label === 'string' && offer.label.trim()
        ? offer.label.trim().slice(0, 80)
        : `Offer ${idx + 1}`;
      return {
        label,
        ...calculateNetReturn({
          quantityKg: qty,
          pricePerKg,
          transportCost: Number(offer?.transportCost) || 0,
          handlingCost: Number(offer?.handlingCost) || 0,
          commission: Number(offer?.commission) || 0,
        }),
      };
    });

    results.sort((a, b) => b.estimatedNetReturn - a.estimatedNetReturn);
    return res.json({ results });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
