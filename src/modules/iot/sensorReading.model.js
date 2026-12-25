const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'IoTDevice',
    required: true,
    index: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  soilMoisturePercent: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  soilTemperatureC: {
    type: Number,
    min: -20,
    max: 80,
    default: null,
  },
  ambientHumidityPercent: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  batteryVoltage: {
    type: Number,
    min: 0,
    max: 24,
    default: null,
  },
  recordedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
  versionKey: false,
});

sensorReadingSchema.index({ device: 1, recordedAt: -1 });

module.exports = mongoose.model('SensorReading', sensorReadingSchema);
