const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    items: [
      {
        product: { type: String, required: true },  // product ID or title
        title: { type: String, required: true },  // snapshot of product title at order time
        qty: { type: Number, required: true },
        price: { type: Number, required: true }   // price per unit at time of order
      }
    ],

    // Server-calculated financial breakdown (never trust client-sent totals)
    grossSale: {
      type: Number,
      required: true,
      default: 0,
      description: "Total sale value before expenses (quantity × price per unit)"
    },
    totalExpenses: {
      type: Number,
      required: true,
      default: 0,
      description: "Sum of transport + handling + commission costs"
    },
    estimatedNetReturn: {
      type: Number,
      required: true,
      default: 0,
      description: "grossSale - totalExpenses: what the farmer actually receives"
    },

    // Payment and status
    payment: {
      type: String,
      enum: ["upi", "cod"],
      default: "cod"
    },

    status: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled"
      ],
      default: "placed"
    },

    address: {
      type: String,
      default: ""
    },

    // Audit fields
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  },

  {
    timestamps: true
  }
);

// Index for user order history queries
orderSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);