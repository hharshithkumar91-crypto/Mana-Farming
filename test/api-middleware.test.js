const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { loadConfig } = require('../src/config/env');
const { createApp } = require('../src/app');
const { requireRole } = require('../src/middleware/roles');
const { isSmsConfigured, hashOtp } = require('../src/integrations/smsProvider');
const { isCropVisionConfigured } = require('../src/integrations/cropVisionProvider');
const { isMandiConfigured } = require('../src/integrations/mandiPriceProvider');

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
