const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { loadConfig } = require('../src/config/env');
const { createApp } = require('../src/app');
const { requireRole } = require('../src/middleware/roles');
const { isSmsConfigured, hashOtp } = require('../src/integrations/smsProvider');
const { isCropVisionConfigured } = require('../src/integrations/cropVisionProvider');
const { isMandiConfigured } = require('../src/integrations/mandiPriceProvider');
const { isAiConfigured, buildSystemInstruction } = require('../src/integrations/aiProvider');
const { calculateNetReturn, calculateNetReturnPercent } = require('../src/utils/profit');
const { generateOTP, createVerifier, verifyOTP } = require('../security/otp.service');
const { hashPassword, verifyPassword } = require('../security/password.service');
const { extractToken } = require('../src/middleware/auth');
const Order = require('../src/models/Order');
const mongoose = require('mongoose');

async function withServer(app, fn) {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('loadConfig rejects missing MongoDB URI or short JWT secrets', () => {
  assert.throws(() => loadConfig({ MONGODB_URI: '', JWT_SECRET: 'x'.repeat(40) }), /MONGODB_URI/);
  assert.throws(() => loadConfig({ MONGODB_URI: 'mongodb://localhost/test', JWT_SECRET: 'short' }), /JWT_SECRET/);

  const cfg = loadConfig({
    NODE_ENV: 'production',
    PORT: '8080',
    MONGODB_URI: 'mongodb://localhost/mana',
    JWT_SECRET: 'a'.repeat(32),
    FRONTEND_URL: 'https://www.manafarming.in, https://hharshithkumar91-crypto.github.io',
  });
  assert.equal(cfg.port, 8080);
  assert.deepEqual(cfg.allowedOrigins, ['https://www.manafarming.in', 'https://hharshithkumar91-crypto.github.io']);
});

test('requireRole permits authorized roles and blocks unauthorized roles with 403', () => {
  const adminGuard = requireRole('admin');
  let nextCalled = false;
  let statusCode = null;
  let body = null;

  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  adminGuard({ user: { id: 'u1', role: 'farmer' } }, mockRes, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(statusCode, 403);
  assert.match(body.error, /permission/i);

  adminGuard({ user: { id: 'u2', role: 'admin' } }, mockRes, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
});

test('API attaches X-Request-Id, reports disconnected DB on /health, and blocks invalid CORS origins', async () => {
  const app = createApp({ allowedOrigins: ['https://www.manafarming.in'] });

  await withServer(app, async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 503);
    assert.ok(healthRes.headers.get('x-request-id'));
    const healthJson = await healthRes.json();
    assert.equal(healthJson.database, 'disconnected');

    const corsRes = await fetch(`${baseUrl}/v1/schemes`, {
      headers: { Origin: 'https://evil-example.test' },
    });
    assert.equal(corsRes.status, 403);
  });
});

test('API validates inputs cleanly on /v1/advisor, /v1/ai, and protected /v1/orders', async () => {
  const secret = 'test_secret_with_minimum_32_characters_len';
  process.env.JWT_SECRET = secret;
  const app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'farmer' }, secret, { algorithm: 'HS256' });

  await withServer(app, async (baseUrl) => {
    const advisorBad = await fetch(`${baseUrl}/v1/advisor?soil=loamy`);
    assert.equal(advisorBad.status, 400);

    const advisorOk = await fetch(`${baseUrl}/v1/advisor?soil=loamy&season=Kharif&district=Guntur`);
    assert.equal(advisorOk.status, 200);
    const advisorData = await advisorOk.json();
    assert.ok(Array.isArray(advisorData.results) && advisorData.results.length > 0);

    const aiBad = await fetch(`${baseUrl}/v1/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: ['not-a-string'] }),
    });
    assert.equal(aiBad.status, 400);

    const aiOk = await fetch(`${baseUrl}/v1/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'paddy fertilizer advice', lang: 'en' }),
    });
    assert.equal(aiOk.status, 200);
    const aiData = await aiOk.json();
    assert.equal(aiData.mode, 'rule_based_guidance');

    const unauthOrder = await fetch(`${baseUrl}/v1/orders`, { method: 'POST' });
    assert.equal(unauthOrder.status, 401);

    const badOrder = await fetch(`${baseUrl}/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ items: [], payment: 'upi', address: 'Plot 5, Guntur' }),
    });
    assert.equal(badOrder.status, 400);

    const prices503 = await fetch(`${baseUrl}/v1/prices`);
    assert.equal(prices503.status, 503);
    const pricesBody = await prices503.json();
    assert.equal(pricesBody.code, 'MARKET_DATA_NOT_CONFIGURED');

    const otp503 = await fetch(`${baseUrl}/v1/auth/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210' }),
    });
    assert.equal(otp503.status, 503);
    const otpBody = await otp503.json();
    assert.equal(otpBody.code, 'SMS_PROVIDER_NOT_CONFIGURED');
  });
});

test('integration adapters stay unconfigured by default and hashOtp is deterministic', () => {
  assert.equal(isSmsConfigured({}), false);
  assert.equal(isSmsConfigured({ SMS_PROVIDER: 'msg91', MSG91_AUTH_KEY: 'k', MSG91_TEMPLATE_ID: 't' }), true);
  assert.equal(isCropVisionConfigured({}), false);
  assert.equal(isCropVisionConfigured({ CROP_HEALTH_API_KEY: 'abc' }), true);
  assert.equal(isMandiConfigured({}), false);
  assert.equal(isMandiConfigured({ DATA_GOV_API_KEY: 'abc' }), true);

  const h1 = hashOtp('9876543210', '123456', 'secret');
  const h2 = hashOtp('9876543210', '123456', 'secret');
  const h3 = hashOtp('9876543210', '654321', 'secret');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('profit calculator and /v1/market/compare compute net returns and reject invalid offers', async () => {
  const sample = calculateNetReturn({
    quantityKg: 500,
    pricePerKg: 50,
    transportCost: 1000,
    handlingCost: 500,
    commission: 200,
  });
  assert.equal(sample.grossSale, 25000);
  assert.equal(sample.totalExpenses, 1700);
  assert.equal(sample.estimatedNetReturn, 23300);
  assert.equal(calculateNetReturnPercent({
    quantityKg: 100, pricePerKg: 20, transportCost: 200, handlingCost: 0, commission: 0,
  }), 90);

  const secret = 'test_secret_with_minimum_32_characters_len';
  process.env.JWT_SECRET = secret;
  const app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'farmer' }, secret, { algorithm: 'HS256' });

  await withServer(app, async (baseUrl) => {
    const compareBad = await fetch(`${baseUrl}/v1/market/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ quantityKg: 100, offers: [{ label: 'Bad', pricePerKg: -5 }] }),
    });
    assert.equal(compareBad.status, 400);

    const compareOk = await fetch(`${baseUrl}/v1/market/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        quantityKg: 100,
        offers: [
          { label: 'Mandi A', pricePerKg: 42, transportCost: 300, handlingCost: 100, commission: 150 },
          { label: 'Direct Buyer', pricePerKg: 41, transportCost: 0, handlingCost: 50, commission: 0 },
        ],
      }),
    });
    assert.equal(compareOk.status, 200);
    const compareBody = await compareOk.json();
    assert.equal(compareBody.results[0].label, 'Direct Buyer');
    assert.equal(compareBody.results[0].estimatedNetReturn, 4050);

    const farmBadId = await fetch(`${baseUrl}/v1/farms/not-an-object-id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'Plot 2' }),
    });
    assert.equal(farmBadId.status, 400);

    const meUnauth = await fetch(`${baseUrl}/v1/auth/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test' }),
    });
    assert.equal(meUnauth.status, 401);
  });
});

test('security services, cookie token extraction, Order schema, and admin/reset-password routes enforce safety', async () => {
  const prevOtpSecret = process.env.OTP_SECRET;
  const prevHmacSecret = process.env.OTP_HMAC_SECRET;
  delete process.env.OTP_SECRET;
  delete process.env.OTP_HMAC_SECRET;

  try {
    assert.throws(() => createVerifier('9876543210', '123456'), /OTP_SECRET/);
    const code = generateOTP();
    assert.match(code, /^\d{6}$/);
    const testOtpSecret = 'unit_test_otp_secret_32_characters';
    const digest = createVerifier('9876543210', code, testOtpSecret);
    assert.equal(verifyOTP('9876543210', code, digest, testOtpSecret), true);
    assert.equal(verifyOTP('9876543210', '000000', digest, testOtpSecret), false);
  } finally {
    if (prevOtpSecret !== undefined) process.env.OTP_SECRET = prevOtpSecret;
    if (prevHmacSecret !== undefined) process.env.OTP_HMAC_SECRET = prevHmacSecret;
  }

  const hash = await hashPassword('FarmerPass@2026');
  assert.equal(await verifyPassword('FarmerPass@2026', hash), true);
  assert.equal(await verifyPassword('WrongPass@2026', hash), false);

  const validOrder = new Order({
    user: new mongoose.Types.ObjectId(),
    items: [{ product: '507f1f77bcf86cd799439011', title: 'Organic Paddy 25kg', qty: 2, price: 650 }],
    total: 1300,
    grossSale: 1300,
    payment: 'cod',
    address: 'Plot 4, Guntur',
  });
  await validOrder.validate();

  assert.equal(extractToken({ headers: { authorization: 'Bearer abc.def.ghi' } }), 'abc.def.ghi');
  assert.equal(extractToken({ headers: { cookie: 'other=1; mf_session=cookie.jwt.token' } }), 'cookie.jwt.token');

  const secret = 'test_secret_with_minimum_32_characters_len';
  process.env.JWT_SECRET = secret;
  const app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  const farmerToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'farmer', tv: 0 }, secret, { algorithm: 'HS256' });

  await withServer(app, async (baseUrl) => {
    const adminUnauth = await fetch(`${baseUrl}/v1/admin/overview`);
    assert.equal(adminUnauth.status, 401);

    const adminForbidden = await fetch(`${baseUrl}/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    assert.equal(adminForbidden.status, 403);

    const reset503 = await fetch(`${baseUrl}/v1/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', otp: '123456', newPassword: 'NewPassword@123' }),
    });
    assert.equal(reset503.status, 503);
    const resetBody = await reset503.json();
    assert.equal(resetBody.code, 'SMS_PROVIDER_NOT_CONFIGURED');

    assert.equal(isAiConfigured({}), false);
    assert.equal(isAiConfigured({ GEMINI_API_KEY: 'abc' }), true);
    const sysPrompt = buildSystemInstruction({
      lang: 'hi',
      location: { district: 'Guntur', state: 'Andhra Pradesh' },
      mentorMode: 'beginner',
      farmProfile: { farmName: 'East Plot', acres: 2, soil: 'loamy', water: 'borewell', selectedCrop: 'Groundnut' },
    });
    assert.match(sysPrompt, /Hindi/);
    assert.match(sysPrompt, /Groundnut/);

    const aiHi = await fetch(`${baseUrl}/v1/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'धान के लिए सलाह दें', lang: 'hi', location: { district: 'Guntur', state: 'AP' } }),
    });
    assert.equal(aiHi.status, 200);
    const aiHiBody = await aiHi.json();
    assert.equal(aiHiBody.lang, 'hi');
    assert.equal(aiHiBody.aiProviderConfigured, false);
  });
});
