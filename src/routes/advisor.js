const express = require('express');
const router = express.Router();

const CROP_DB = [
  { name: 'Rice (Paddy)',  soils: ['clay','loamy'],          seasons: ['Kharif'],        reason: 'Requires water-retentive clay or loamy soil. Ideal for Kharif rains.' },
  { name: 'Wheat',         soils: ['loamy','sandy loam'],    seasons: ['Rabi'],           reason: 'Grows best in cool Rabi season in well-drained loamy soil.' },
  { name: 'Cotton',        soils: ['black','loamy'],         seasons: ['Kharif'],        reason: 'Black cotton soil retains moisture; thrives in long Kharif days.' },
  { name: 'Sugarcane',     soils: ['loamy','clay'],          seasons: ['Zaid','Kharif'], reason: 'Needs fertile loamy or clay soil with ample water.' },
  { name: 'Groundnut',     soils: ['sandy loam','loamy'],   seasons: ['Kharif','Rabi'],  reason: 'Sandy loam ensures good drainage for pod development.' },
  { name: 'Maize',         soils: ['loamy','black','sandy loam'], seasons: ['Kharif','Rabi'], reason: 'Adaptable to multiple soils; prefers well-drained loamy.' },
  { name: 'Tomato',        soils: ['loamy','sandy loam'],   seasons: ['Rabi','Zaid'],    reason: 'Needs well-drained, fertile soil with moderate temperature.' },
  { name: 'Chilli',        soils: ['loamy','black'],        seasons: ['Kharif','Rabi'],  reason: 'Warm climate and loamy or black soil with good drainage.' },
  { name: 'Turmeric',      soils: ['loamy','clay'],         seasons: ['Kharif'],         reason: 'Loamy soil with good organic matter for rhizome growth.' },
  { name: 'Sunflower',     soils: ['loamy','black','sandy loam'], seasons: ['Rabi','Zaid'], reason: 'Wide adaptability; best in fertile loamy soil.' },
];

// GET /v1/advisor?soil=loamy&season=Kharif&district=Guntur
router.get('/', (req, res) => {
  const { soil, season, district } = req.query;
  if (typeof soil !== 'string' || typeof season !== 'string' || !soil.trim() || !season.trim()) {
    return res.status(400).json({ error: 'soil and season query strings are required' });
  }

  const normalizedSoil = soil.trim().slice(0, 40).toLowerCase();
  const normalizedSeason = season.trim().slice(0, 40);
  const safeDistrict = typeof district === 'string' && district.trim() ? district.trim().slice(0, 80) : 'Your district';

  const results = CROP_DB
    .filter((c) => c.soils.includes(normalizedSoil) && c.seasons.includes(normalizedSeason))
    .map((c, i) => ({ rank: i + 1, ...c, district: safeDistrict }));

  res.json({
    results: results.length ? results : CROP_DB.slice(0, 3).map((c, i) => ({ rank: i + 1, ...c })),
    disclaimer: 'Crop recommendations are general guidance only. Confirm with your local Agriculture Officer before planting.',
    generatedAt: new Date().toISOString(),
  });
});

module.exports = router;
