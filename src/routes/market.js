const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Product = require('../models/Product');
const protect = require('../middleware/auth');

const cleanText = (value, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';

// Public, database-backed marketplace catalogue.
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Math.min(1000, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(120, Number.parseInt(req.query.limit, 10) || 24));
    const filter = { status: 'active', stock: { $gt: 0 } };
    if (req.query.category) filter.category = cleanText(req.query.category, 60);
    if (req.query.location) filter.location = { $regex: cleanText(req.query.location, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (req.query.q) filter.$text = { $search: cleanText(req.query.q, 80) };
    const [products, total] = await Promise.all([
      Product.find(filter).populate('seller', 'name district role verified').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    res.json({ products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ products });
  } catch (err) { next(err); }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const { title, description, category, price, unit, stock, minOrder, imageUrl, location, harvestDate } = req.body || {};
    const numericPrice = Number(price), numericStock = Number(stock), numericMin = Number(minOrder || 1);
    if (cleanText(title, 120).length < 2 || !cleanText(category, 60) || !cleanText(unit, 20)) return res.status(400).json({ error: 'Title, category and unit are required' });
    if (!Number.isFinite(numericPrice) || numericPrice <= 0 || numericPrice > 100000000) return res.status(400).json({ error: 'Enter a valid product price' });
    if (!Number.isInteger(numericStock) || numericStock < 0 || numericStock > 100000000) return res.status(400).json({ error: 'Enter a valid stock quantity' });
    if (!Number.isInteger(numericMin) || numericMin < 1 || numericMin > 1000000) return res.status(400).json({ error: 'Enter a valid minimum order quantity' });
    if (imageUrl && !/^https:\/\//i.test(imageUrl)) return res.status(400).json({ error: 'Product image must use HTTPS' });
    const product = await Product.create({
      title: cleanText(title, 120), description: cleanText(description, 2000), category: cleanText(category, 60),
      price: numericPrice, unit: cleanText(unit, 20), stock: numericStock, minOrder: numericMin,
      imageUrl: cleanText(imageUrl, 1000), location: cleanText(location, 120),
      harvestDate: harvestDate ? new Date(harvestDate) : null,
      status: numericStock === 0 ? 'sold_out' : 'active', seller: req.user.id,
    });
    res.status(201).json({ product });
  } catch (err) { next(err); }
});

router.patch('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid product ID' });
    const product = await Product.findOne({ _id: req.params.id, seller: req.user.id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const body = req.body || {};
    const allowed = ['title', 'description', 'category', 'unit', 'location', 'imageUrl'];
    for (const key of allowed) if (body[key] !== undefined) product[key] = cleanText(body[key], key === 'description' ? 2000 : key === 'imageUrl' ? 1000 : 120);
    if (body.imageUrl && !/^https:\/\//i.test(body.imageUrl)) return res.status(400).json({ error: 'Product image must use HTTPS' });
    if (body.price !== undefined) {
      const value = Number(body.price); if (!Number.isFinite(value) || value <= 0 || value > 100000000) return res.status(400).json({ error: 'Invalid price' }); product.price = value;
    }
    if (body.stock !== undefined) {
      const value = Number(body.stock); if (!Number.isInteger(value) || value < 0) return res.status(400).json({ error: 'Invalid stock' }); product.stock = value; product.status = value === 0 ? 'sold_out' : 'active';
    }
    if (body.status !== undefined && ['active', 'paused'].includes(body.status)) {
      product.status = body.status === 'active' && product.stock === 0 ? 'sold_out' : body.status;
    }
    await product.save();
    res.json({ product });
  } catch (err) { next(err); }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid product ID' });
    const deleted = await Product.findOneAndDelete({ _id: req.params.id, seller: req.user.id });
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
