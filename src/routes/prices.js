const express = require('express');
const router = express.Router();
const { isMandiConfigured, fetchMandiPrices } = require('../integrations/mandiPriceProvider');

// Fail closed until DATA_GOV_API_KEY is configured; never relabel static sample values as live prices.
router.get('/', async (req, res) => {
  if (!isMandiConfigured()) {
    return res.status(503).json({
      error: 'Verified mandi price feed is not configured. No live price data is available.',
      code: 'MARKET_DATA_NOT_CONFIGURED',
      sourceToConfigure: 'Agmarknet / authorized government market data provider',
      checkedAt: new Date().toISOString(),
    });
  }
  try {
    const data = await fetchMandiPrices(req.query || {});
    return res.json(data);
  } catch (err) {
    console.error('[mandi-prices]', err.message);
    return res.status(502).json({ error: 'Unable to fetch mandi prices from upstream provider right now' });
  }
});

module.exports = router;
