const express = require('express');
const router = express.Router();
const ResearchNote = require('../modules/research/researchNote.model');
const protect = require('../middleware/auth');
const { verifyResourceOwnership } = require('../middleware/authorize');

const ALLOWED_TOPICS = ['agronomy', 'soil_water', 'ipm_pest', 'post_harvest', 'agri_iot', 'economics'];
const cleanText = (v, max = 140) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// List shared student, researcher, and farmer field observations.
router.get('/notes', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.crop) {
      filter.crop = { $regex: cleanText(req.query.crop, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }
    if (req.query.topic && ALLOWED_TOPICS.includes(req.query.topic)) {
      filter.topic = req.query.topic;
    }
    const notes = await ResearchNote.find(filter)
      .populate('author', 'name role district verified')
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();
    return res.json({ notes });
  } catch (err) {
    return next(err);
  }
});

// Publish a collaborative field trial or research observation.
router.post('/notes', protect, async (req, res, next) => {
  try {
    const { title, crop, region, institution, topic, observation, referenceUrl } = req.body || {};
    const cleanTitle = cleanText(title, 140);
    const cleanCrop = cleanText(crop, 60);
    const cleanObs = cleanText(observation, 2000);
    const safeRef = cleanText(referenceUrl, 500);

    if (cleanTitle.length < 4 || !cleanCrop || cleanObs.length < 10) {
      return res.status(400).json({ error: 'Title (4+ chars), crop, and observation (10+ chars) are required' });
    }
    if (safeRef && !/^https:\/\//i.test(safeRef)) {
      return res.status(400).json({ error: 'Reference URL must use HTTPS' });
    }

    const reviewStatus = ['expert', 'admin'].includes(req.user.role)
      ? 'peer_reviewed'
      : 'community_field_note';

    const note = await ResearchNote.create({
      author: req.user.id,
      title: cleanTitle,
      crop: cleanCrop,
      region: cleanText(region, 80) || 'India',
      institution: cleanText(institution, 120) || 'Independent Field Observation',
      topic: ALLOWED_TOPICS.includes(topic) ? topic : 'agronomy',
      observation: cleanObs,
      referenceUrl: safeRef,
      reviewStatus,
    });

    return res.status(201).json({ note });
  } catch (err) {
    return next(err);
  }
});

// Delete a collaborative note (author or admin only).
router.delete('/notes/:id', protect, verifyResourceOwnership('ResearchNote', 'author'), async (req, res, next) => {
  try {
    await req.resource.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
