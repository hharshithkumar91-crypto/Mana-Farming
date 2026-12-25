const mongoose = require('mongoose');

const buyerDemandSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  cropName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  quantityKg: {
    type: Number,
    required: true,
    min: 10,
    max: 5000000,
  },
  targetPricePerKg: {
    type: Number,
    required: true,
    min: 1,
    max: 100000,
  },
  deliveryDistrict: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  neededByDate: {
    type: Date,
    required: true,
  },
  qualityNotes: {
    type: String,
    trim: true,
    maxlength: 300,
    default: '',
  },
  status: {
    type: String,
    enum: ['open', 'fulfilled', 'closed'],
    default: 'open',
    index: true,
  },
}, {
  timestamps: true,
  versionKey: false,
});

buyerDemandSchema.index({ status: 1, neededByDate: 1 });

module.exports = mongoose.model('BuyerDemand', buyerDemandSchema);
