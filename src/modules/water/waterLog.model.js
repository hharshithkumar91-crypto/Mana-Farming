const mongoose = require('mongoose');

const waterLogSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true,
  },
  recordedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  method: {
    type: String,
    enum: ['drip', 'sprinkler', 'furrow', 'flood', 'rainfed_observation'],
    default: 'drip',
  },
  durationMinutes: {
    type: Number,
    min: 0,
    max: 1440,
    default: 0,
  },
  waterUsedLitres: {
    type: Number,
    min: 0,
    max: 10000000,
    default: 0,
  },
  soilMoisturePercent: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  lowMoistureThreshold: {
    type: Number,
    min: 5,
    max: 80,
    default: 25,
  },
  sourceType: {
    type: String,
    enum: ['farmer_observation', 'iot_device'],
    default: 'farmer_observation',
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 300,
    default: '',
  },
}, {
  timestamps: true,
  versionKey: false,
});

waterLogSchema.index({ farmer: 1, recordedAt: -1 });

module.exports = mongoose.model('WaterLog', waterLogSchema);
