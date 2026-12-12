const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const protect = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const Product = require('../models/Product');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

router.use(protect);
const messageLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false });
const isParticipant = (conversation, userId) => conversation.participants.some((id) => String(id) === String(userId));

// Start or retrieve a private conversation. The other account must exist; users cannot message themselves.
router.post('/conversations', async (req, res, next) => {
  try {
    const { recipientId, productId } = req.body || {};
    if (!mongoose.isValidObjectId(recipientId) || String(recipientId) === String(req.user.id)) return res.status(400).json({ error: 'Choose a valid other user' });
    const recipient = await User.findById(recipientId).select('_id');
    if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
    let product = null;
    if (productId) {
      if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ error: 'Invalid product ID' });
      product = await Product.findById(productId).select('_id seller');
      if (!product) return res.status(404).json({ error: 'Product not found' });
      if (String(product.seller) !== String(recipientId) && String(product.seller) !== String(req.user.id)) return res.status(403).json({ error: 'Product is not associated with this conversation' });
    }
    const participants = [req.user.id, recipientId].sort();
    const filter = { participants: { $all: participants, $size: 2 }, product: product?._id || null };
    let conversation = await Conversation.findOne(filter);
    if (!conversation) conversation = await Conversation.create({ participants, product: product?._id || null });
    await conversation.populate('participants', 'name district role verified');
    res.status(200).json({ conversation });
  } catch (err) { next(err); }
});

router.get('/conversations', async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user.id })
      .populate('participants', 'name district role verified').populate('product', 'title price unit imageUrl')
      .sort({ lastMessageAt: -1 }).limit(100).lean();
    res.json({ conversations });
  } catch (err) { next(err); }
});

router.get('/conversations/:id/messages', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid conversation ID' });
    const conversation = await Conversation.findById(req.params.id).select('participants blockedBy');
    if (!conversation || !isParticipant(conversation, req.user.id)) return res.status(404).json({ error: 'Conversation not found' });
    const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).limit(200)
      .populate('sender', 'name').lean();
    await Message.updateMany({ conversation: conversation._id, sender: { $ne: req.user.id }, readBy: { $ne: req.user.id } }, { $addToSet: { readBy: req.user.id } });
    res.json({ messages });
  } catch (err) { next(err); }
});

router.post('/conversations/:id/messages', messageLimiter, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid conversation ID' });
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!body || body.length > 2000) return res.status(400).json({ error: 'Message must contain 1–2000 characters' });
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !isParticipant(conversation, req.user.id)) return res.status(404).json({ error: 'Conversation not found' });
    if (conversation.blockedBy.length) return res.status(403).json({ error: 'Messaging is disabled for this conversation' });
    const message = await Message.create({ conversation: conversation._id, sender: req.user.id, body, readBy: [req.user.id] });
    conversation.lastMessage = body;
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();
    await message.populate('sender', 'name');
    res.status(201).json({ message });
  } catch (err) { next(err); }
});

router.post('/conversations/:id/block', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid conversation ID' });
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !isParticipant(conversation, req.user.id)) return res.status(404).json({ error: 'Conversation not found' });
    await Conversation.updateOne({ _id: conversation._id }, { $addToSet: { blockedBy: req.user.id } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
