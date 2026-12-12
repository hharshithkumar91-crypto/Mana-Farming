const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 1800, checkperiod: 300 });
const DEFAULT_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

function isMandiConfigured(env = process.env) {
  return Boolean(String(env.DATA_GOV_API_KEY || '').trim());
}

/**
 * Fetches Agmarknet daily mandi prices from data.gov.in with a 30-minute in-memory cache.
 * Throws MARKET_DATA_NOT_CONFIGURED if DATA_GOV_API_KEY is unset.
 */
async function fetchMandiPrices({ state, district, commodity, limit = 30 } = {}, env = process.env) {
  const apiKey = String(env.DATA_GOV_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(new Error('Verified mandi price feed is not configured'), { code: 'MARKET_DATA_NOT_CONFIGURED' });
  }

  const cleanState = typeof state === 'string' ? state.trim().slice(0, 60) : '';
  const cleanDistrict = typeof district === 'string' ? district.trim().slice(0, 60) : '';
  const cleanCommodity = typeof commodity === 'string' ? commodity.trim().slice(0, 60) : '';
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 30));

  const cacheKey = `${cleanState}:${cleanDistrict}:${cleanCommodity}:${safeLimit}`;
  const cached = cache.get(cacheKey);
  if (cached) return { ...cached, cached: true };

  const resourceId = env.DATA_GOV_RESOURCE_ID || DEFAULT_RESOURCE_ID;
  const params = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: String(safeLimit),
  });
  if (cleanState) params.set('filters[state]', cleanState);
  if (cleanDistrict) params.set('filters[district]', cleanDistrict);
  if (cleanCommodity) params.set('filters[commodity]', cleanCommodity);

  const url = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Agmarknet upstream returned HTTP ${res.status}`);

  const data = await res.json();
  const payload = {
    source: 'Agmarknet / data.gov.in',
    fetchedAt: new Date().toISOString(),
    cached: false,
    records: (data.records || []).map((r) => ({
      state: r.state || '',
      district: r.district || '',
      market: r.market || '',
      commodity: r.commodity || '',
      variety: r.variety || '',
      minPrice: Number(r.min_price) || null,
      maxPrice: Number(r.max_price) || null,
      modalPrice: Number(r.modal_price) || null,
      arrivalDate: r.arrival_date || '',
    })),
  };

  cache.set(cacheKey, payload);
  return payload;
}

module.exports = { isMandiConfigured, fetchMandiPrices };
