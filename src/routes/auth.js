const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { register, login, sendOtp, verifyOtp, me } = require('../controllers/authController');
const protect = require('../middleware/auth');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/otp/send', authLimiter, sendOtp);
router.post('/otp/verify', authLimiter, verifyOtp);
router.get('/me', protect, me);

module.exports = router;
