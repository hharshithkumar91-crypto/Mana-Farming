const mongoose = require('mongoose');

/**
 * Stores verified marketplace orders whose prices and totals are computed strictly server-side.
 * Includes optional idempotencyKey so retrying a slow mobile checkout never duplicates an order.
 */
const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        product: { type: String, required: true }, // Product ObjectId string
        title:   { type: String, required: true }, // Snapshot title at purchase time
        qty:     { type: Number, required: true, min: 1 },
        price:   { type: Number, required: true, min: 0 },
      },
    ],
    // Kept synchronized with grossSale for full backwards compatibility
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    grossSale: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalExpenses: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    estimatedNetReturn: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    payment: {
      type: String,
      enum: ['upi', 'cod'],
      default: 'cod',
    },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
    },
    address: {
      type: String,
      default: '',
      maxlength: 300,
    },
    idempotencyKey: {
      type: String,
      trim: true,
      maxlength: 100,
      default: undefined,
    },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index(
  { user: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);

module.exports = mongoose.model('Order', orderSchema);
