const express = require('express');
const router = express.Router();

// POST /v1/ai  { message, lang }
router.post('/', (req, res) => {
  const { message, lang = 'en' } = req.body || {};
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text || text.length > 1000) {
    return res.status(400).json({ error: 'message must be a string between 1 and 1000 characters' });
  }
  const safeLang = lang === 'te' ? 'te' : 'en';

  const q = text.toLowerCase();
  let reply =
    safeLang === 'te'
      ? 'మీ ప్రశ్నకు ధన్యవాదాలు. దయచేసి పంట, ఎరువులు, నీటి పారుదల లేదా పథకాల గురించి అడగండి.'
      : 'Thanks for asking! Ask about Paddy, Cotton, Chilli, fertilizers, irrigation, or government schemes.';

  if (q.includes('paddy') || q.includes('rice') || q.includes('వరి')) {
    reply =
      safeLang === 'te'
        ? 'వరి సాగు: ఖరీఫ్‌లో బంకమట్టి నేల అనుకూలం. 2-5 సెం.మీ నీరు నిల్వ ఉంచి NPK ఎరువులను 3 దశల్లో వేయండి.'
        : 'Paddy advice: Keep 2-5 cm standing water during vegetative growth and split NPK 120:60:40 across 3 stages.';
  } else if (q.includes('cotton') || q.includes('పత్తి')) {
    reply =
      safeLang === 'te'
        ? 'పత్తి సాగు: నల్లరేగడి నేల ఉత్తమం. గులాబీ పురుగు నివారణకు ఎకరాకు 4-5 లింగాకర్షక బుట్టలు పెట్టండి.'
        : 'Cotton advice: Black soil is ideal. Install 4-5 pheromone traps/acre early to monitor Pink Bollworm.';
  }

  res.json({
    reply,
    lang: safeLang,
    mode: 'rule_based_guidance',
    disclaimer: 'General agronomy guidance only. Confirm with a local Agriculture Officer.',
  });
});

module.exports = router;
