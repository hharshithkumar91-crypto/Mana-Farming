const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OtpChallenge = require('../models/OtpChallenge');
const { isSmsConfigured, hashOtp, generateSixDigitOtp, sendOtpSms } = require('../integrations/smsProvider');

const ALLOWED_SIGNUP_ROLES = ['farmer', 'buyer', 'seller'];

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /v1/auth/register
exports.register = async (req, res) => {
  try {
    const { name, phone, password, district, role } = req.body || {};
    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'name, phone and password are required' });
    }
    if (!/^[0-9]{10}$/.test(String(phone)) || String(password).length < 8 || String(password).length > 128 || String(name).trim().length > 80) {
      return res.status(400).json({ error: 'Enter a valid 10-digit phone, name and password (8–128 characters)' });
    }
    const existing = await User.findOne({ phone });
    if (existing) return res.status(409).json({ error: 'Phone number already registered' });

    // Never allow client to self-assign 'admin' role
    const safeRole = ALLOWED_SIGNUP_ROLES.includes(role) ? role : 'farmer';
    const user = await User.create({ name: String(name).trim(), phone, password, district: typeof district === 'string' ? district.trim().slice(0, 80) : '', role: safeRole });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Phone number already registered' });
    console.error('[auth-register]', err.message);
    res.status(500).json({ error: 'Unable to create account' });
  }
};

// POST /v1/auth/login
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body || {};
    if (typeof phone !== 'string' || !/^[0-9]{10}$/.test(phone) || typeof password !== 'string' || password.length < 8 || password.length > 128) return res.status(400).json({ error: 'Valid phone and password are required' });

    const user = await User.findOne({ phone }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error('[auth-login]', err.message);
    res.status(500).json({ error: 'Unable to sign in' });
  }
};

// POST /v1/auth/otp/send  (requires SMS_PROVIDER env credentials)
exports.sendOtp = async (req, res) => {
  const { phone } = req.body || {};
  if (!/^[0-9]{10}$/.test(String(phone || ''))) {
    return res.status(400).json({ error: 'Valid 10-digit Indian mobile number required' });
  }
  // Fail closed unless a real SMS delivery adapter is configured.
  if (!isSmsConfigured()) {
    return res.status(503).json({
      error: 'SMS verification is temporarily unavailable. Use password login until an SMS provider is configured.',
      code: 'SMS_PROVIDER_NOT_CONFIGURED',
    });
  }

  try {
    const cleanPhone = String(phone);
    const recent = await OtpChallenge.findOne({ phone: cleanPhone }).sort({ createdAt: -1 });
    if (recent && Date.now() - recent.createdAt.getTime() < 60 * 1000) {
      return res.status(429).json({ error: 'Wait 60 seconds before requesting another verification code' });
    }

    const otp = generateSixDigitOtp();
    const otpSecret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    await OtpChallenge.deleteMany({ phone: cleanPhone });
    await OtpChallenge.create({
      phone: cleanPhone,
      otpHash: hashOtp(cleanPhone, otp, otpSecret),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendOtpSms(cleanPhone, otp);
    return res.json({ ok: true, expiresInSeconds: 300 });
  } catch (err) {
    console.error('[otp-send]', err.message);
    return res.status(502).json({ error: 'Unable to deliver verification code right now' });
  }
};

// POST /v1/auth/otp/verify
exports.verifyOtp = async (req, res) => {
  if (!isSmsConfigured()) {
    return res.status(503).json({
      error: 'SMS verification is not configured. Use password login until a real provider is connected.',
      code: 'SMS_PROVIDER_NOT_CONFIGURED',
    });
  }

  const { phone, otp, name, district, role } = req.body || {};
  const cleanPhone = String(phone || '');
  const cleanOtp = String(otp || '');
  if (!/^[0-9]{10}$/.test(cleanPhone) || !/^[0-9]{6}$/.test(cleanOtp)) {
    return res.status(400).json({ error: 'Enter a valid 10-digit phone and 6-digit verification code' });
  }

  try {
    const challenge = await OtpChallenge.findOne({ phone: cleanPhone }).select('+otpHash').sort({ createdAt: -1 });
    if (!challenge || challenge.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'Verification code expired or not found' });
    }
    if (challenge.attempts >= 5) {
      await OtpChallenge.deleteMany({ phone: cleanPhone });
      return res.status(429).json({ error: 'Too many invalid attempts. Request a new code.' });
    }

    const otpSecret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    const expectedHash = hashOtp(cleanPhone, cleanOtp, otpSecret);
    const match = crypto.timingSafeEqual(Buffer.from(challenge.otpHash), Buffer.from(expectedHash));
    if (!match) {
      challenge.attempts += 1;
      await challenge.save();
      return res.status(401).json({ error: 'Invalid verification code' });
    }

    await OtpChallenge.deleteMany({ phone: cleanPhone });
    let user = await User.findOne({ phone: cleanPhone });
    if (!user) {
      const safeRole = ALLOWED_SIGNUP_ROLES.includes(role) ? role : 'farmer';
      user = await User.create({
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : `Farmer ${cleanPhone.slice(-4)}`,
        phone: cleanPhone,
        password: crypto.randomBytes(24).toString('hex'),
        district: typeof district === 'string' ? district.trim().slice(0, 80) : '',
        role: safeRole,
        verified: true,
      });
    } else if (!user.verified) {
      user.verified = true;
      await user.save();
    }

    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('[otp-verify]', err.message);
    return res.status(500).json({ error: 'Unable to verify code' });
  }
};

// GET /v1/auth/me  (requires auth middleware)
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error('[auth-me]', err.message);
    res.status(500).json({ error: 'Unable to load account' });
  }
};

// PATCH /v1/auth/me  (updates safe profile preferences; never modifies role or verified flags)
exports.updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { name, district, language } = req.body || {};
    if (typeof name === 'string') {
      const cleanName = name.trim().slice(0, 80);
      if (!cleanName) return res.status(400).json({ error: 'Name cannot be empty' });
      user.name = cleanName;
    }
    if (typeof district === 'string') {
      user.district = district.trim().slice(0, 80);
    }
    if (typeof language === 'string' && ['en', 'te', 'hi'].includes(language)) {
      user.language = language;
    }

    await user.save();
    return res.json({ user });
  } catch (err) {
    console.error('[auth-update-me]', err.message);
    return res.status(500).json({ error: 'Unable to update account' });
  }
};
