const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: ['sowing', 'field_care', 'harvested', 'graded', 'stored', 'dispatched', 'delivered'],
    required: true,
  },
  location: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 300,
    default: '',
  },
  recordedBy: {
    type: String,
    enum: ['farmer_recorded', 'handler_recorded'],
    default: 'farmer_recorded',
  },
  recordedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const harvestLotSchema = new mongoose.Schema({
  lotCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true,
  },
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    default: null,
  },
  cropName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  variety: {
    type: String,
    trim: true,
    maxlength: 80,
    default: '',
  },
  quantityKg: {
    type: Number,
    required: true,
    min: 1,
    max: 1000000,
  },
  originDistrict: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  harvestDate: {
    type: Date,
    required: true,
  },
  storageMethod: {
    type: String,
    trim: true,
    maxlength: 120,
    default: 'Dry ventilated sacks',
  },
  events: {
    type: [eventSchema],
    default: [],
  },
}, {
  timestamps: true,
  versionKey: false,
});

harvestLotSchema.index({ farmer: 1, createdAt: -1 });

module.exports = mongoose.model('HarvestLot', harvestLotSchema);
