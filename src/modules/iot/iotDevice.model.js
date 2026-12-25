const mongoose = require('mongoose');

const iotDeviceSchema = new mongoose.Schema({
  owner: {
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
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  hardwareType: {
    type: String,
    enum: ['esp32_soil', 'weather_node', 'drip_valve', 'other'],
    default: 'esp32_soil',
  },
  // Store only SHA-256 hash of device bearer key; raw token is displayed once at registration.
  tokenHash: {
    type: String,
    required: true,
    select: false,
  },
  tokenPrefix: {
    type: String,
    required: true,
  },
  lastSeenAt: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ['awaiting_first_signal', 'active', 'paused'],
    default: 'awaiting_first_signal',
  },
}, {
  timestamps: true,
  versionKey: false,
});

iotDeviceSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('IoTDevice', iotDeviceSchema);
