const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  price: { type: Number, required: true, min: 0.01 },
  unit: { type: String, required: true, trim: true, maxlength: 20 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  minOrder: { type: Number, min: 1, default: 1 },
  imageUrl: { type: String, trim: true, maxlength: 1000, default: '' },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  harvestDate: { type: Date, default: null },
  status: { type: String, enum: ['active', 'sold_out', 'paused'], default: 'active', index: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true, versionKey: false });

productSchema.index({ title: 'text', description: 'text', category: 'text', location: 'text' });
productSchema.index({ category: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
