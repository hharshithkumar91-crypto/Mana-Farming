const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const protect = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Farm = require('../modules/farms/farm.model');

// All admin operations require a verified session with role === 'admin'
router.use(protect, requireRole('admin'));

// GET /v1/admin/overview  — aggregate platform health metrics without exposing secrets
router.get('/overview', async (_req, res, next) => {
  try {
    const [users, products, orders, farms] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Farm.countDocuments(),
    ]);
    return res.json({ users, products, orders, farms, checkedAt: new Date().toISOString() });
  } catch (err) {
    return next(err);
  }
});

// GET /v1/admin/users  — paginated directory excluding passwords and tokens
router.get('/users', async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 25));
    const users = await User.find()
      .select('name phone district role verified status createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

// PATCH /v1/admin/users/:id/status  — suspend or reactivate accounts and revoke tokens
router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const status = String(req.body?.status || '');
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ error: 'Status must be active or suspended' });
    }
    const update = status === 'suspended'
      ? { $set: { status }, $inc: { tokenVersion: 1 } }
      : { $set: { status } };
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true })
      .select('name district role verified status');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

// PATCH /v1/admin/products/:id/status  — moderate flagged marketplace listings
router.patch('/products/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    const status = String(req.body?.status || '');
    if (!['active', 'paused'].includes(status)) {
      return res.status(400).json({ error: 'Status must be active or paused' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
