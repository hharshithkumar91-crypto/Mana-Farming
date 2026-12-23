const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const protect = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');

// POST /v1/orders  (server-authoritative pricing, atomic stock decrement, idempotency protection)
router.post('/', protect, async (req, res, next) => {
  const { items, payment, address } = req.body || {};
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return res.status(400).json({ error: 'Provide between 1 and 30 order items' });
  }
  if (!['upi', 'cod'].includes(payment)) {
    return res.status(400).json({ error: 'Invalid payment method' });
  }
  if (typeof address !== 'string' || address.trim().length < 5 || address.length > 300) {
    return res.status(400).json({ error: 'A valid delivery address is required' });
  }

  const rawIdem = typeof req.headers['idempotency-key'] === 'string'
    ? req.headers['idempotency-key'].trim().slice(0, 100)
    : '';
  const idempotencyKey = /^[A-Za-z0-9._:-]+$/.test(rawIdem) ? rawIdem : undefined;

  if (idempotencyKey) {
    const existing = await Order.findOne({ user: req.user.id, idempotencyKey }).lean();
    if (existing) return res.status(200).json({ order: existing, deduplicated: true });
  }

  const decremented = [];
  try {
    const verifiedItems = [];
    let total = 0;

    for (const entry of items) {
      const productId = String(entry?.productId || '');
      const qty = Number(entry?.qty);
      if (!mongoose.isValidObjectId(productId) || !Number.isInteger(qty) || qty <= 0 || qty > 10000) {
        throw Object.assign(new Error('Invalid product or quantity'), { status: 400 });
      }

      // Atomic conditional stock decrement avoids overselling under concurrent buyers
      const product = await Product.findOneAndUpdate(
        { _id: productId, status: 'active', stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) {
        throw Object.assign(new Error('Product unavailable or insufficient stock'), { status: 409 });
      }
      if (product.stock === 0) {
        await Product.updateOne({ _id: product._id, stock: 0 }, { $set: { status: 'sold_out' } });
      }

      decremented.push({ id: product._id, qty });
      verifiedItems.push({
        product: String(product._id),
        title: product.title,
        qty,
        price: product.price,
      });
      total += product.price * qty;
    }

    const roundedTotal = Number(total.toFixed(2));
    const order = await Order.create({
      user: req.user.id,
      items: verifiedItems,
      total: roundedTotal,
      grossSale: roundedTotal,
      totalExpenses: 0,
      estimatedNetReturn: roundedTotal,
      payment,
      address: address.trim(),
      idempotencyKey,
    });

    return res.status(201).json({ order });
  } catch (err) {
    // Restore reserved stock cleanly whenever any later line item or order insert fails
    await Promise.all(
      decremented.map(({ id, qty }) =>
        Product.updateOne(
          { _id: id },
          { $inc: { stock: qty }, $set: { status: 'active' } }
        ).catch(() => null)
      )
    );
    return next(err);
  }
});

// GET /v1/orders  (authenticated user's own orders only)
router.get('/', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt').limit(100).lean();
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// PATCH /v1/orders/:id/cancel  (buyer cancels unshipped order and restores stock atomically)
router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id, status: 'placed' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found or cannot be cancelled at this stage' });
    }

    await Promise.all(
      order.items
        .filter((item) => mongoose.isValidObjectId(item.product))
        .map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.qty }, $set: { status: 'active' } }
          ).catch(() => null)
        )
    );

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
