const express = require('express');
const multer = require('multer');
const router = express.Router();
const protect = require('../middleware/auth');
const { isCropVisionConfigured, diagnoseLeafBuffer } = require('../integrations/cropVisionProvider');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) return cb(Object.assign(new Error('Only JPEG, PNG or WebP images are accepted'), { status: 400 }));
    cb(null, true);
  },
});

// Fail closed: never fabricate a crop disease result unless CROP_HEALTH_API_KEY is configured.
router.post('/', protect, upload.single('leaf'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Upload a JPEG, PNG or WebP leaf image (maximum 5 MB).' });
  if (!isCropVisionConfigured()) {
    return res.status(503).json({
      error: 'Crop image analysis is not configured yet. No diagnosis has been generated.',
      code: 'CROP_MODEL_NOT_CONFIGURED',
      nextStep: 'Please consult your local KVK or Agriculture Extension Officer for diagnosis.',
    });
  }
  try {
    const diagnosis = await diagnoseLeafBuffer(req.file.buffer, req.file.mimetype);
    return res.json(diagnosis);
  } catch (err) {
    console.error('[crop-scan]', err.message);
    return res.status(502).json({ error: 'Unable to complete leaf analysis with external model provider right now' });
  }
});

module.exports = router;
