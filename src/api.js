// Mana Farming API client. Production requests fail clearly if the backend URL is missing.
const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  if (!BASE_URL) {
    throw new Error('Mana Farming backend is not configured. Set VITE_API_URL to your deployed API URL.');
  }
  const token = localStorage.getItem('mf_token');
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : { error: await response.text() };
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

export const api = {
  isConfigured: () => Boolean(BASE_URL),
  register: (body) => request('/v1/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/v1/auth/logout', { method: 'POST', body: '{}' }),
  logoutAll: () => request('/v1/auth/logout-all', { method: 'POST', body: '{}' }),
  resetPassword: (body) => request('/v1/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/v1/auth/me'),
  updateMe: (body) => request('/v1/auth/me', { method: 'PATCH', body: JSON.stringify(body) }),
  exportAccount: () => request('/v1/auth/export'),
  deactivateAccount: () => request('/v1/auth/me', { method: 'DELETE' }),
  adminOverview: () => request('/v1/admin/overview'),
  sendOtp: (body) => request('/v1/auth/otp/send', { method: 'POST', body: JSON.stringify(body) }),
  verifyOtp: (body) => request('/v1/auth/otp/verify', { method: 'POST', body: JSON.stringify(body) }),
  getPrices: (params = {}) => request(`/v1/prices?${new URLSearchParams(params)}`),
  getAdvice: (soil, season, district) => request(`/v1/advisor?soil=${encodeURIComponent(soil)}&season=${encodeURIComponent(season)}&district=${encodeURIComponent(district)}`),
  scanLeaf: (file) => {
    const form = new FormData();
    form.append('leaf', file);
    return request('/v1/scan', { method: 'POST', body: form });
  },
  getScanHistory: () => request('/v1/scan/history'),
  saveScanRecord: (body) => request('/v1/scan/history', { method: 'POST', body: JSON.stringify(body) }),
  updateScanActualHarvest: (id, body) => request(`/v1/scan/history/${encodeURIComponent(id)}/actual`, { method: 'PATCH', body: JSON.stringify(body) }),
  getSchemes: () => request('/v1/schemes'),
  getProducts: (params = {}) => request(`/v1/products?${new URLSearchParams(params)}`),
  getMyProducts: () => request('/v1/products/mine'),
  createProduct: (body) => request('/v1/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/v1/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/v1/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  placeOrder: (body) => request('/v1/orders', { method: 'POST', body: JSON.stringify(body) }),
  getOrders: () => request('/v1/orders'),
  getConversations: () => request('/v1/messages/conversations'),
  startConversation: (recipientId, productId) => request('/v1/messages/conversations', { method: 'POST', body: JSON.stringify({ recipientId, productId }) }),
  getMessages: (conversationId) => request(`/v1/messages/conversations/${encodeURIComponent(conversationId)}/messages`),
  sendMessage: (conversationId, body) => request(`/v1/messages/conversations/${encodeURIComponent(conversationId)}/messages`, { method: 'POST', body: JSON.stringify({ body }) }),
  blockConversation: (conversationId) => request(`/v1/messages/conversations/${encodeURIComponent(conversationId)}/block`, { method: 'POST', body: '{}' }),

  // Farms
  getFarms: () => request('/v1/farms/my'),
  createFarm: (body) => request('/v1/farms', { method: 'POST', body: JSON.stringify(body) }),
  updateFarm: (id, body) => request(`/v1/farms/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteFarm: (id) => request(`/v1/farms/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Harvest Planner
  getHarvests: () => request('/v1/harvests/my'),
  createHarvest: (body) => request('/v1/harvests', { method: 'POST', body: JSON.stringify(body) }),
  updateHarvest: (id, body) => request(`/v1/harvests/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // True Profit Finder
  compareProfit: (body) => request('/v1/market/compare', { method: 'POST', body: JSON.stringify(body) }),
  askAi: (body) => request('/v1/ai', { method: 'POST', body: JSON.stringify(body) }),

  // Water Intelligence & IoT Telemetry
  getWaterLogs: () => request('/v1/water/my'),
  createWaterLog: (body) => request('/v1/water', { method: 'POST', body: JSON.stringify(body) }),
  deleteWaterLog: (id) => request(`/v1/water/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getIotDevices: () => request('/v1/iot/devices'),
  registerIotDevice: (body) => request('/v1/iot/devices', { method: 'POST', body: JSON.stringify(body) }),
  getDeviceReadings: (id) => request(`/v1/iot/readings/${encodeURIComponent(id)}`),
  deleteIotDevice: (id) => request(`/v1/iot/devices/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Product Journey & Buyer Demand Board
  getMyLots: () => request('/v1/traceability/my'),
  lookupLot: (lotCode) => request(`/v1/traceability/lot/${encodeURIComponent(lotCode)}`),
  createLot: (body) => request('/v1/traceability', { method: 'POST', body: JSON.stringify(body) }),
  addLotEvent: (id, body) => request(`/v1/traceability/${encodeURIComponent(id)}/events`, { method: 'POST', body: JSON.stringify(body) }),
  getDemands: (params = {}) => request(`/v1/demands?${new URLSearchParams(params)}`),
  createDemand: (body) => request('/v1/demands', { method: 'POST', body: JSON.stringify(body) }),
  updateDemand: (id, body) => request(`/v1/demands/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Research Collaboration
  getResearchNotes: (params = {}) => request(`/v1/research/notes?${new URLSearchParams(params)}`),
  createResearchNote: (body) => request('/v1/research/notes', { method: 'POST', body: JSON.stringify(body) }),
  deleteResearchNote: (id) => request(`/v1/research/notes/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Feedback & Issue Reporting
  submitFeedback: (body) => request('/v1/feedback', { method: 'POST', body: JSON.stringify(body) }),
  getMyFeedback: () => request('/v1/feedback/mine'),
};
