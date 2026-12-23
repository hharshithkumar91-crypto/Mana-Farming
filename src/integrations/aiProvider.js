/**
 * Optional external LLM integration adapter for Mana AI Farming Mentor.
 * Uses Node's built-in fetch and fails safely when GEMINI_API_KEY / OPENAI_API_KEY is unset.
 */

const ALLOWED_LANG_NAMES = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिन्दी)',
};

function isAiConfigured(env = process.env) {
  return Boolean(
    (typeof env.GEMINI_API_KEY === 'string' && env.GEMINI_API_KEY.trim()) ||
    (typeof env.OPENAI_API_KEY === 'string' && env.OPENAI_API_KEY.trim())
  );
}

function buildSystemInstruction({ lang = 'en', location, mentorMode, farmProfile }) {
  const targetLang = ALLOWED_LANG_NAMES[lang] || ALLOWED_LANG_NAMES.en;
  const place = location?.district
    ? `${location.district}, ${location.state || 'India'}`
    : 'Andhra Pradesh / Telangana, India';

  const farmDetails = farmProfile && typeof farmProfile === 'object'
    ? `User-approved farm context: Plot "${String(farmProfile.farmName || 'My Plot').slice(0, 60)}", ` +
      `${Number(farmProfile.acres) || 1} acres, soil: ${String(farmProfile.soil || 'unspecified').slice(0, 30)}, ` +
      `water: ${String(farmProfile.water || 'unspecified').slice(0, 30)}, ` +
      `active crop: ${String(farmProfile.selectedCrop || 'none').slice(0, 40)}, ` +
      `experience: ${String(farmProfile.experience || 'farmer').slice(0, 30)}.`
    : 'No saved farm profile provided.';

  return [
    `You are Mana AI Farming Mentor (${String(mentorMode || 'general').slice(0, 30)} mode) for Indian farmers.`,
    `Respond clearly and respectfully in ${targetLang}.`,
    `Location context: ${place}. ${farmDetails}`,
    'Grounding rules:',
    '- Give practical guidance aligned with ICAR, ANGRAU, PJTSAU, Soil Health Card, and KVK practices.',
    '- Never promise guaranteed harvest yields, profits, or exact live market prices unless the user supplied them.',
    '- Never invent chemical pesticide dosages or confirm a plant disease from text alone; advise checking official product labels or calling Kisan Call Centre (1800-180-1551) or visiting the local KVK.',
    '- Keep answers concise (4-7 short bullet points or sentences) so they read well on mobile screens.',
  ].join('\n');
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-6)
    .filter((item) => item && typeof item.text === 'string' && item.text.trim())
    .map((item) => ({
      role: item.role === 'user' ? 'user' : 'assistant',
      text: item.text.trim().slice(0, 500),
    }));
}

async function askGemini({ systemPrompt, history, message, apiKey }) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const contents = [
    ...history.map((h) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 550 },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }
  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) throw new Error('Gemini returned empty response');
  return { reply, provider: 'Google Gemini' };
}

async function askOpenAi({ systemPrompt, history, message, apiKey }) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 550,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map((h) => ({ role: h.role, content: h.text })),
        { role: 'user', content: message },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API HTTP ${response.status}`);
  }
  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('OpenAI returned empty response');
  return { reply, provider: 'OpenAI' };
}

async function askExternalAi({ message, lang, location, mentorMode, farmProfile, history }, env = process.env) {
  const systemPrompt = buildSystemInstruction({ lang, location, mentorMode, farmProfile });
  const safeHistory = sanitizeHistory(history);

  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()) {
    return askGemini({ systemPrompt, history: safeHistory, message, apiKey: env.GEMINI_API_KEY.trim() });
  }
  if (env.OPENAI_API_KEY && env.OPENAI_API_KEY.trim()) {
    return askOpenAi({ systemPrompt, history: safeHistory, message, apiKey: env.OPENAI_API_KEY.trim() });
  }
  throw new Error('AI_PROVIDER_NOT_CONFIGURED');
}

module.exports = {
  isAiConfigured,
  askExternalAi,
  buildSystemInstruction,
};
