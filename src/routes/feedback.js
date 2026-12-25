const express = require('express');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const router = express.Router();
const FeedbackReport = require('../modules/feedback/feedback.model');
const protect = require('../middleware/auth');
const { extractToken } = require('../middleware/auth');

const ALLOWED_CATEGORIES = ['incorrect_crop_info', 'scanner_issue', 'marketplace_issue', 'bug_report', 'other'];
const cleanText = (v, max = 150) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many feedback submissions. Please try again later.' },
});

function resolveOptionalUserId(req) {
  try {
    const token = extractToken(req);
    if (!token || !process.env.JWT_SECRET) return null;
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    return mongoose.isValidObjectId(payload?.id) ? payload.id : null;
  } catch {
    return null;
  }
}

// Submit an issue report, scanner accuracy concern, or crop data correction.
router.post('/', feedbackLimiter, async (req, res, next) => {
  try {
    const { category, pagePath, summary, details } = req.body || {};
    const cleanSummary = cleanText(summary, 150);
    const cleanDetails = cleanText(details, 2000);

    if (cleanSummary.length < 5 || cleanDetails.length < 10) {
      return res.status(400).json({ error: 'Provide a short summary (5+ chars) and details (10+ chars)' });
    }

    const report = await FeedbackReport.create({
      user: resolveOptionalUserId(req),
      category: ALLOWED_CATEGORIES.includes(category) ? category : 'other',
      pagePath: cleanText(pagePath, 120) || '/',
      summary: cleanSummary,
      details: cleanDetails,
      status: 'open',
    });

    return res.status(201).json({ report });
  } catch (err) {
    return next(err);
  }
});

// View reports submitted by the currently signed-in user.
router.get('/mine', protect, async (req, res, next) => {
  try {
    const reports = await FeedbackReport.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.json({ reports });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
