const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const { createApp } = require('../src/app');
const WaterLog = require('../src/modules/water/waterLog.model');
const IoTDevice = require('../src/modules/iot/iotDevice.model');
const SensorReading = require('../src/modules/iot/sensorReading.model');
const HarvestLot = require('../src/modules/traceability/harvestLot.model');
const BuyerDemand = require('../src/modules/demands/buyerDemand.model');
const ResearchNote = require('../src/modules/research/researchNote.model');
const PlantScan = require('../src/modules/scanner/plantScan.model');
const FeedbackReport = require('../src/modules/feedback/feedback.model');
const User = require('../src/models/User');
const { hashDeviceToken } = require('../src/routes/iot');

async function withServer(app, fn) {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('new ecosystem Mongoose schemas validate cleanly and enforce domain constraints', async () => {
  const userId = new mongoose.Types.ObjectId();
  const farmId = new mongoose.Types.ObjectId();
  const deviceId = new mongoose.Types.ObjectId();

  const waterLog = new WaterLog({
    farmer: userId,
    farm: farmId,
    method: 'drip',
    durationMinutes: 45,
    waterUsedLitres: 900,
    soilMoisturePercent: 32,
  });
  await waterLog.validate();

  const badWater = new WaterLog({
    farmer: userId,
    farm: farmId,
    soilMoisturePercent: 140,
  });
  await assert.rejects(() => badWater.validate());

  const tokenHash = hashDeviceToken('mfdev_sample_secret_key_value');
  assert.equal(tokenHash.length, 64);

  const device = new IoTDevice({
    owner: userId,
    farm: farmId,
    name: 'East Plot ESP32',
    hardwareType: 'esp32_soil',
    tokenHash,
    tokenPrefix: 'mfdev_sample',
  });
  await device.validate();

  const reading = new SensorReading({
    device: deviceId,
    owner: userId,
    soilMoisturePercent: 28,
    soilTemperatureC: 27.5,
  });
  await reading.validate();

  const lot = new HarvestLot({
    lotCode: 'MF-261225-ABC123',
    farmer: userId,
    cropName: 'Paddy',
    quantityKg: 1200,
    originDistrict: 'Guntur',
    harvestDate: new Date(),
  });
  await lot.validate();

  const demand = new BuyerDemand({
    buyer: userId,
    cropName: 'Chilli',
    quantityKg: 1500,
    targetPricePerKg: 130,
    deliveryDistrict: 'Guntur',
    neededByDate: new Date(Date.now() + 86400000),
  });
  await demand.validate();

  const note = new ResearchNote({
    author: userId,
    title: 'Drip Moisture Retention Trial',
    crop: 'Chilli',
    observation: 'Root zone moisture stayed above 30% over 72 hours under plastic mulch.',
  });
  await note.validate();

  const scan = new PlantScan({
    user: userId,
    scanMode: 'count_fruits',
    plantCommonName: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    growthStage: 'fruiting',
    visibleFruitCount: 12,
    visibleFlowerCount: 4,
    estimatedTotalRange: '18-24 fruits',
  });
  await scan.validate();

  const feedback = new FeedbackReport({
    category: 'incorrect_crop_info',
    pagePath: '/research',
    summary: 'Paddy duration note for Guntur',
    details: 'BPT 5204 typically takes 140-145 days in Krishna-Godavari zone.',
  });
  await feedback.validate();

  const userWithPrefs = new User({
    name: 'Ravi Kumar',
    phone: '9876543210',
    password: 'StrongPassword@123',
    modulePrefs: {
      layoutStyle: 'advanced',
      enabledWorlds: { discovery: true, intelligence: true, smartFarm: true, marketplace: false, researchAcademy: true },
      worldOrder: ['discovery', 'smartFarm', 'intelligence', 'researchAcademy', 'marketplace'],
    },
  });
  await userWithPrefs.validate();
});

test('water, iot, traceability, demands, and research endpoints enforce auth and input validation', async () => {
  const secret = 'test_secret_with_minimum_32_characters_len';
  process.env.JWT_SECRET = secret;
  const app = createApp({ allowedOrigins: ['http://localhost:5173'] });
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'farmer', tv: 0 }, secret, { algorithm: 'HS256' });

  await withServer(app, async (baseUrl) => {
    const waterUnauth = await fetch(`${baseUrl}/v1/water/my`);
    assert.equal(waterUnauth.status, 401);

    const waterBadFarm = await fetch(`${baseUrl}/v1/water`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ farm: 'bad-id', method: 'drip' }),
    });
    assert.equal(waterBadFarm.status, 400);

    const iotUnauth = await fetch(`${baseUrl}/v1/iot/readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soilMoisturePercent: 40 }),
    });
    assert.equal(iotUnauth.status, 401);

    const lotBadCode = await fetch(`${baseUrl}/v1/traceability/lot/INVALID!!`);
    assert.equal(lotBadCode.status, 400);

    const lotBadPost = await fetch(`${baseUrl}/v1/traceability`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ cropName: '', quantityKg: -10 }),
    });
    assert.equal(lotBadPost.status, 400);

    const demandBad = await fetch(`${baseUrl}/v1/demands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ cropName: 'Rice', quantityKg: 2, targetPricePerKg: 20 }),
    });
    assert.equal(demandBad.status, 400);

    const noteBadUrl = await fetch(`${baseUrl}/v1/research/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Mulch Moisture Trial',
        crop: 'Tomato',
        observation: 'Measured soil temperature under organic paddy straw mulch.',
        referenceUrl: 'http://insecure.example.com/study',
      }),
    });
    assert.equal(noteBadUrl.status, 400);

    const scanUnauth = await fetch(`${baseUrl}/v1/scan/history`);
    assert.equal(scanUnauth.status, 401);

    const scanBadPayload = await fetch(`${baseUrl}/v1/scan/history`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ plantCommonName: 'X', visibleFruitCount: -3 }),
    });
    assert.equal(scanBadPayload.status, 400);

    const feedbackBad = await fetch(`${baseUrl}/v1/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ summary: 'no', details: 'short' }),
    });
    assert.equal(feedbackBad.status, 400);

    const feedbackMineUnauth = await fetch(`${baseUrl}/v1/feedback/mine`);
    assert.equal(feedbackMineUnauth.status, 401);
  });
});
