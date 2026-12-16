const mongoose = require('mongoose');

const harvestSchema = new mongoose.Schema(
  {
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
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    sowingDate: {
      type: Date,
      required: true,
    },
    expectedHarvestDate: {
      type: Date,
      required: true,
    },
    estimatedQuantityKg: {
      type: Number,
      min: 0,
      required: true,
    },
    status: {
      type: String,
      enum: ['planned', 'growing', 'ready', 'harvested', 'cancelled'],
      default: 'planned',
    },
  },
  { timestamps: true }
);

harvestSchema.index({ farmer: 1, expectedHarvestDate: 1 });

module.exports = mongoose.model('Harvest', harvestSchema);
