/**
 * Crop vision screening adapter backed by Crop.Health / Kindwise when CROP_HEALTH_API_KEY is set.
 * Fails closed until a real API key is configured.
 */
function isCropVisionConfigured(env = process.env) {
  return Boolean(String(env.CROP_HEALTH_API_KEY || '').trim());
}

async function diagnoseLeafBuffer(buffer, mimetype, env = process.env) {
  const apiKey = String(env.CROP_HEALTH_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(new Error('Crop image analysis model is not configured'), { code: 'CROP_MODEL_NOT_CONFIGURED' });
  }

  const endpoint = env.CROP_HEALTH_API_URL || 'https://crop.kindwise.com/api/v1/identification?details=treatment,description';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Api-Key': apiKey,
    },
    body: JSON.stringify({
      images: [`data:${mimetype};base64,${buffer.toString('base64')}`],
      similar_images: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Crop vision provider returned HTTP ${res.status}`);
  }

  const data = await res.json();
  const suggestions = data?.result?.disease?.suggestions || [];
  const top = suggestions[0];

  if (!top || typeof top.probability !== 'number') {
    return {
      validated: false,
      modelVersion: 'crop.kindwise.com-v1',
      prediction: null,
      disclaimer: 'Image could not be matched confidently to a supported crop disease. Please consult a local KVK expert.',
    };
  }

  return {
    validated: true,
    modelVersion: 'crop.kindwise.com-v1',
    provider: 'crop.kindwise.com',
    analyzedAt: new Date().toISOString(),
    isHealthyProbability: data?.result?.is_healthy?.probability ?? null,
    prediction: {
      label: top.name,
      confidence: Number(top.probability.toFixed(4)),
      crop: data?.result?.crop?.suggestions?.[0]?.name || '',
      description: top.details?.description || '',
      treatment: top.details?.treatment || null,
    },
    alternatives: suggestions.slice(1, 3).map((s) => ({
      name: s.name,
      confidence: Number((s.probability * 100).toFixed(1)),
    })),
    disclaimer: 'AI screening output only. Confirm chemical dosage and treatment with your local KVK or Agriculture Officer.',
  };
}

module.exports = { isCropVisionConfigured, diagnoseLeafBuffer };
