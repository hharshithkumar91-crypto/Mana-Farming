const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { isAiConfigured, askExternalAi } = require('../integrations/aiProvider');

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many AI requests, please wait a few minutes.' },
});

function buildRuleBasedReply({ text, safeLang, location, mentorMode, farmProfile }) {
  const q = text.toLowerCase();
  const place = location?.district ? `${location.district}, ${location.state || 'India'}` : 'your district';
  const cropHint = farmProfile?.selectedCrop
    ? ` (Saved plot: ${String(farmProfile.selectedCrop).slice(0, 40)}, ${Number(farmProfile.acres) || 1} ac)`
    : '';

  if (q.includes('paddy') || q.includes('rice') || q.includes('వరి') || q.includes('धान')) {
    if (safeLang === 'te') {
      return `వరి సాగు (${place}${cropHint}): 21–25 రోజుల నారును నాటండి. భూసార పరీక్ష (Soil Health Card) ఆధారంగా NPK ఎరువులను 3 దఫాలుగా వేసి, కోతకు 10 రోజుల ముందు నీరు తీసివేయండి.`;
    }
    if (safeLang === 'hi') {
      return `धान की खेती (${place}${cropHint}): 21–25 दिन की पौध रोपें, मृदा स्वास्थ्य कार्ड के अनुसार NPK को 3 भागों में दें और कटाई से 10 दिन पहले खेत से पानी निकाल दें।`;
    }
    return `Paddy guidance (${place}${cropHint}): Transplant 21–25 day seedlings, keep 2–5 cm standing water during active tillering, split NPK across 3 stages per your Soil Health Card, and drain 10 days before harvest.`;
  }

  if (q.includes('cotton') || q.includes('పత్తి') || q.includes('कपास')) {
    if (safeLang === 'te') {
      return `పత్తి సాగు (${place}${cropHint}): నల్లరేగడి నేల ఉత్తమం. గులాబీ పురుగు నివారణకు 45 రోజులకు ఎకరాకు 4–5 లింగాకర్షక బుట్టలు పెట్టండి.`;
    }
    if (safeLang === 'hi') {
      return `कपास सलाह (${place}${cropHint}): काली मिट्टी उपयुक्त है। गुलाबी सुंडी की निगरानी के लिए 45 दिन पर 4–5 फेरोमोन ट्रैप प्रति एकड़ लगाएं।`;
    }
    return `Cotton IPM (${place}${cropHint}): Black soil is ideal. Install 4–5 pheromone traps/acre around day 45 to monitor Pink Bollworm and confirm spray thresholds with local KVK.`;
  }

  if (mentorMode === 'beginner' || q.includes('beginner') || q.includes('start') || q.includes('first season')) {
    if (safeLang === 'te') {
      return `కొత్త రైతు మార్గదర్శి (${place}): ముందుగా Start Farming Wizardలో భూమి, నీరు, బడ్జెట్ నమోదు చేయండి; భూసార పరీక్ష చేయించి Mana Academyలోని 6 పాఠాలు పూర్తి చేయండి.${cropHint}`;
    }
    if (safeLang === 'hi') {
      return `नए किसान के लिए कदम (${place}): पहले Start Farming Wizard में जमीन, पानी और बजट दर्ज करें, मृदा स्वास्थ्य परीक्षण कराएं और Mana Academy के 6 पाठ पूरे करें।${cropHint}`;
    }
    return `Beginner starter roadmap (${place}${cropHint}): (1) Save your land, water & budget in the Start Farming Wizard, (2) run a Soil Health Card test before buying inputs, and (3) follow weekly tasks in My Farms & Mana Academy.`;
  }

  if (safeLang === 'te') {
    return `మీ ప్రశ్నకు ధన్యవాదాలు (${place}${cropHint}). పంట ఎంపిక, భూసారం, నీటిపారుదల, IPM సస్యరక్షణ లేదా అమ్మకాల గురించి అడగండి.`;
  }
  if (safeLang === 'hi') {
    return `पूछने के लिए धन्यवाद (${place}${cropHint})। आप फसल चयन, मिट्टी परीक्षण, सिंचाई, कीट प्रबंधन (IPM) या बिक्री लाभ के बारे में पूछ सकते हैं।`;
  }
  return `Reference guidance (${place}${cropHint}): Ask about Paddy, Cotton, Soil Health Card, irrigation scheduling, IPM pest monitoring, or comparing mandi vs direct buyer profit.`;
}

// POST /v1/ai  { message, lang, location, mentorMode, farmProfile, history }
router.post('/', aiLimiter, async (req, res) => {
  const { message, lang = 'en', location, mentorMode, farmProfile, history } = req.body || {};
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text || text.length > 1000) {
    return res.status(400).json({ error: 'message must be a string between 1 and 1000 characters' });
  }
  const safeLang = ['te', 'hi', 'en'].includes(lang) ? lang : 'en';
  const disclaimer = 'General agronomy guidance only. Verify pesticide dosages and crop treatments with your local KVK or Kisan Call Centre (1800-180-1551).';

  if (isAiConfigured()) {
    try {
      const result = await askExternalAi({ message: text, lang: safeLang, location, mentorMode, farmProfile, history });
      return res.json({
        reply: result.reply,
        lang: safeLang,
        mode: 'live_ai_mentor',
        provider: result.provider,
        aiProviderConfigured: true,
        sources: ['ICAR / KVK Principles', ...(farmProfile ? ['Approved Farm Context'] : [])],
        disclaimer,
      });
    } catch (err) {
      console.error('[ai-provider-fallback]', err.message);
    }
  }

  return res.json({
    reply: buildRuleBasedReply({ text, safeLang, location, mentorMode, farmProfile }),
    lang: safeLang,
    mode: 'rule_based_guidance',
    aiProviderConfigured: false,
    sources: ['ICAR / State Agricultural University Reference'],
    disclaimer,
  });
});

module.exports = router;
