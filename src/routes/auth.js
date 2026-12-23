const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  register,
  login,
  logout,
  logoutAll,
  sendOtp,
  verifyOtp,
  resetPassword,
  me,
  updateMe,
  exportData,
  deactivateAccount,
} = require('../controllers/authController');
const protect = require('../middleware/auth');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: 'draft-7', legacyHeaders: false });
const strictLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/register', authLimiter, register);
router.post('/login', strictLimiter, login);
router.post('/logout', logout);
router.post('/logout-all', protect, logoutAll);
router.post('/otp/send', strictLimiter, sendOtp);
router.post('/otp/verify', strictLimiter, verifyOtp);
router.post('/reset-password', strictLimiter, resetPassword);
router.get('/me', protect, me);
router.patch('/me', protect, updateMe);
router.get('/export', protect, exportData);
router.delete('/me', protect, deactivateAccount);

module.exports = router;
