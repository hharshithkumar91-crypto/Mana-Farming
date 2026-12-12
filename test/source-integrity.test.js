const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('marketplace API is backed by Product model and enforces seller ownership', () => {
  const route = read('src/routes/market.js');
  assert.match(route, /Product\.find\(/);
  assert.match(route, /seller: req\.user\.id/);
  assert.match(route, /router\.post\('\/'/);
  assert.match(route, /router\.patch\('\/:id'/);
  assert.match(route, /router\.delete\('\/:id'/);
});

test('messaging endpoints authenticate and check conversation participation', () => {
  const route = read('src/routes/messages.js');
  assert.match(route, /router\.use\(protect\)/);
  assert.match(route, /isParticipant\(conversation, req\.user\.id\)/);
  assert.match(route, /maxlength: 2000|length > 2000/);
});

test('crop diagnosis and OTP do not return fabricated success', () => {
  const scan = read('src/routes/scan.js');
  const auth = read('src/controllers/authController.js');
  assert.match(scan, /CROP_MODEL_NOT_CONFIGURED/);
  assert.doesNotMatch(scan, /Leaf Blight/);
  assert.match(auth, /SMS_PROVIDER_NOT_CONFIGURED/);
  assert.match(auth, /status\(503\)/);
});

test('market prices are not falsely labelled as live hardcoded values', () => {
  const prices = read('src/routes/prices.js');
  assert.match(prices, /MARKET_DATA_NOT_CONFIGURED/);
  assert.doesNotMatch(prices, /BASE_PRICES/);
});
