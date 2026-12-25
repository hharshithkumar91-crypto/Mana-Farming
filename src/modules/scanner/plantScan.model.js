const mongoose = require('mongoose');

const plantScanSchema = new mongoose.Schema({
  user: {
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
  scanMode: {
    type: String,
    enum: ['identify', 'count_fruits', 'growth_stage', 'health'],
    default: 'identify',
  },
  plantCommonName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  scientificName: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  cropCategory: {
    type: String,
    trim: true,
    maxlength: 60,
    default: '',
  },
  growthStage: {
    type: String,
    enum: ['seedling', 'vegetative', 'flowering', 'fruiting', 'maturity', 'not_assessed'],
    default: 'not_assessed',
  },
  // Explicitly keep visible counts separate from whole-plant estimates and actual harvest.
  visibleFruitCount: {
    type: Number,
    min: 0,
    max: 10000,
    default: null,
  },
  visibleFlowerCount: {
    type: Number,
    min: 0,
    max: 10000,
    default: null,
  },
  estimatedTotalRange: {
    type: String,
    trim: true,
    maxlength: 80,
    default: '',
  },
  actualHarvestCount: {
    type: Number,
    min: 0,
    max: 1000000,
    default: null,
  },
  actualHarvestKg: {
    type: Number,
    min: 0,
    max: 1000000,
    default: null,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: null,
  },
  modelVersion: {
    type: String,
    trim: true,
    maxlength: 80,
    default: 'farmer_field_observation',
  },
  sourceType: {
    type: String,
    enum: ['validated_vision_model', 'farmer_observation'],
    default: 'farmer_observation',
  },
  reviewStatus: {
    type: String,
    enum: ['unverified', 'expert_verified'],
    default: 'unverified',
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 400,
    default: '',
  },
}, {
  timestamps: true,
  versionKey: false,
});

plantScanSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('PlantScan', plantScanSchema);
