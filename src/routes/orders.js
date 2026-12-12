const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const protect = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');

router.post('/', protect, async (req, res, next) => {
  const { items, payment, address } = req.body || {};
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) return res.status(400).json({ error: 'Provide between 1 and 30 order items' });
  if (!['upi', 'cod'].includes(payment)) return res.status(400).json({ error: 'Invalid payment method' });
  if (typeof address !== 'string' || address.trim().length < 5 || address.length > 300) return res.status(400).json({ error: 'A valid delivery address is required' });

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
      // Atomic stock decrement prevents two buyers from purchasing the same remaining units.
      const product = await Product.findOneAndUpdate(
        { _id: productId, status: 'active', stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) throw Object.assign(new Error('Product unavailable or insufficient stock'), { status: 409 });
      decremented.push({ id: product._id, qty });
      verifiedItems.push({ product: product.title, qty, price: product.price });
      total += product.price * qty;
    }
    const order = await Order.create({ user: req.user.id, items: verifiedItems, total, payment, address: address.trim() });
    res.status(201).json({ order });
  } catch (err) {
    // Restore stock if a later item or order write fails.
    await Promise.all(decremented.map(({ id, qty }) => Product.updateOne({ _id: id }, { $inc: { stock: qty } }).catch(() => null)));
    next(err);
  }
});

router.get('/', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt').limit(100).lean();
    res.json({ orders });
  } catch (err) { next(err); }
});

module.exports = router;
