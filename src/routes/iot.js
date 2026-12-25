const crypto = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Farm = require('../modules/farms/farm.model');
const IoTDevice = require('../modules/iot/iotDevice.model');
const SensorReading = require('../modules/iot/sensorReading.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const ALLOWED_HARDWARE = ['esp32_soil', 'weather_node', 'drip_valve', 'other'];

function hashDeviceToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

// List authenticated farmer's registered sensor devices.
router.get('/devices', protect, async (req, res, next) => {
  try {
    const devices = await IoTDevice.find({ owner: req.user.id })
      .populate('farm', 'name location')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ devices });
  } catch (err) {
    return next(err);
  }
});

// Register a new sensor device and issue a one-time plain token (only its SHA-256 hash is stored).
router.post('/devices', protect, async (req, res, next) => {
  try {
    const { farm, name, hardwareType } = req.body || {};
    if (!mongoose.isValidObjectId(farm)) {
      return res.status(400).json({ error: 'Valid farm ID is required' });
    }
    const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Device name must be at least 2 characters' });
    }

    const ownedFarm = await Farm.findOne({ _id: farm, farmer: req.user.id }).select('_id');
    if (!ownedFarm) {
      return res.status(403).json({ error: 'Selected farm was not found under your account' });
    }

    const rawToken = `mfdev_${crypto.randomBytes(24).toString('hex')}`;
    const device = await IoTDevice.create({
      owner: req.user.id,
      farm,
      name: cleanName,
      hardwareType: ALLOWED_HARDWARE.includes(hardwareType) ? hardwareType : 'esp32_soil',
      tokenHash: hashDeviceToken(rawToken),
      tokenPrefix: rawToken.slice(0, 12),
      status: 'awaiting_first_signal',
    });

    const safeDevice = device.toObject();
    delete safeDevice.tokenHash;

    return res.status(201).json({
      device: safeDevice,
      deviceToken: rawToken,
      notice: 'Save this device token now; it cannot be displayed again.',
    });
  } catch (err) {
    return next(err);
  }
});

// Fetch recent verified readings for a farmer-owned device.
router.get('/readings/:id', protect, verifyResourceOwnership('IoTDevice', 'owner'), async (req, res, next) => {
  try {
    const readings = await SensorReading.find({ device: req.resource._id })
      .sort({ recordedAt: -1 })
      .limit(100)
      .lean();
    return res.json({ device: req.resource, readings });
  } catch (err) {
    return next(err);
  }
});

// Authenticated hardware telemetry endpoint using X-Device-Id + X-Device-Token headers.
router.post('/readings', async (req, res, next) => {
  try {
    const deviceId = String(req.headers['x-device-id'] || '').trim();
    const rawToken = String(req.headers['x-device-token'] || '').trim();
    if (!mongoose.isValidObjectId(deviceId) || rawToken.length < 20) {
      return res.status(401).json({ error: 'Valid device ID and device token are required' });
    }

    const device = await IoTDevice.findById(deviceId).select('+tokenHash');
    if (!device || device.status === 'paused') {
      return res.status(401).json({ error: 'Device not registered or paused' });
    }

    const presentedHash = hashDeviceToken(rawToken);
    const matches = crypto.timingSafeEqual(
      Buffer.from(device.tokenHash, 'hex'),
      Buffer.from(presentedHash, 'hex')
    );
    if (!matches) {
      return res.status(401).json({ error: 'Invalid device credentials' });
    }

    const { soilMoisturePercent, soilTemperatureC, ambientHumidityPercent, batteryVoltage } = req.body || {};
    const numOrNull = (val, min, max) => {
      if (val === undefined || val === null || val === '') return null;
      const n = Number(val);
      if (!Number.isFinite(n) || n < min || n > max) {
        throw Object.assign(new Error('Sensor reading value out of valid physical range'), { status: 400 });
      }
      return n;
    };

    const reading = await SensorReading.create({
      device: device._id,
      owner: device.owner,
      soilMoisturePercent: numOrNull(soilMoisturePercent, 0, 100),
      soilTemperatureC: numOrNull(soilTemperatureC, -20, 80),
      ambientHumidityPercent: numOrNull(ambientHumidityPercent, 0, 100),
      batteryVoltage: numOrNull(batteryVoltage, 0, 24),
      recordedAt: new Date(),
    });

    device.lastSeenAt = reading.recordedAt;
    device.status = 'active';
    await device.save();

    return res.status(201).json({ reading });
  } catch (err) {
    return next(err);
  }
});

// Remove a registered IoT device and its stored readings (owner only).
router.delete('/devices/:id', protect, verifyResourceOwnership('IoTDevice', 'owner'), async (req, res, next) => {
  try {
    await SensorReading.deleteMany({ device: req.resource._id });
    await req.resource.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.hashDeviceToken = hashDeviceToken;
