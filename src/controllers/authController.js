const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Farm = require('../modules/farms/farm.model');
const Harvest = require('../modules/harvests/harvest.model');
const OtpChallenge = require('../models/OtpChallenge');
const { isSmsConfigured, hashOtp, generateSixDigitOtp, sendOtpSms } = require('../integrations/smsProvider');

// Public signup never permits elevated roles (expert, moderator, admin)
const ALLOWED_SIGNUP_ROLES = ['farmer', 'buyer', 'seller', 'student'];
const SESSION_COOKIE = 'mf_session';

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, tv: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d', algorithm: 'HS256' }
  );
}

/** Attach an HttpOnly session cookie so browsers keep tokens out of page JavaScript when cookies are enabled. */
function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });
}

function resolveOtpSecret() {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  if (!secret || String(secret).length < 16) {
    throw new Error('OTP_SECRET is not configured');
  }
  return secret;
}

// POST /v1/auth/register
exports.register = async (req, res) => {
  try {
    const { name, phone, email, password, district, role } = req.body || {};
    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'Name, 10-digit mobile number, and password are required' });
    }
    const cleanPhone = String(phone).trim();
    const cleanName = String(name).trim();
    const cleanPassword = String(password);
    if (!/^[0-9]{10}$/.test(cleanPhone) || cleanPassword.length < 8 || cleanPassword.length > 128 || cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({ error: 'Enter a valid name (2–80 chars), 10-digit phone, and password (8–128 chars)' });
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 120) : '';
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Enter a valid email address or leave it blank' });
    }

    const existing = await User.findOne({ phone: cleanPhone }).select('_id');
    if (existing) return res.status(409).json({ error: 'Phone number already registered' });

    const safeRole = ALLOWED_SIGNUP_ROLES.includes(role) ? role : 'farmer';
    const user = await User.create({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      password: cleanPassword,
      district: typeof district === 'string' ? district.trim().slice(0, 80) : '',
      role: safeRole,
      verified: false,
      status: 'active',
    });

    const token = signToken(user);
    setSessionCookie(res, token);
    return res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Phone number already registered' });
    console.error('[auth-register]', err.message);
    return res.status(500).json({ error: 'Unable to create account' });
  }
};

// POST /v1/auth/login
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body || {};
    if (typeof phone !== 'string' || !/^[0-9]{10}$/.test(phone) || typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Valid 10-digit phone and password (8–128 chars) are required' });
    }

    const user = await User.findOne({ phone }).select('+password +email');
    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken(user);
    setSessionCookie(res, token);
    return res.json({ token, user });
  } catch (err) {
    console.error('[auth-login]', err.message);
    return res.status(500).json({ error: 'Unable to sign in' });
  }
};

// POST /v1/auth/logout  (clears HttpOnly browser session cookie)
exports.logout = (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
};

// POST /v1/auth/logout-all  (revokes every existing JWT by bumping tokenVersion)
exports.logoutAll = async (req, res) => {
  try {
    await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
    clearSessionCookie(res);
    return res.json({ ok: true, message: 'All active sessions have been signed out.' });
  } catch (err) {
    console.error('[auth-logout-all]', err.message);
    return res.status(500).json({ error: 'Unable to revoke active sessions' });
  }
};

// POST /v1/auth/otp/send  (requires SMS_PROVIDER env credentials)
exports.sendOtp = async (req, res) => {
  const { phone } = req.body || {};
  if (!/^[0-9]{10}$/.test(String(phone || ''))) {
    return res.status(400).json({ error: 'Valid 10-digit Indian mobile number required' });
  }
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
    await OtpChallenge.deleteMany({ phone: cleanPhone });
    await OtpChallenge.create({
      phone: cleanPhone,
      otpHash: hashOtp(cleanPhone, otp, resolveOtpSecret()),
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

    const expectedHash = hashOtp(cleanPhone, cleanOtp, resolveOtpSecret());
    const match = crypto.timingSafeEqual(Buffer.from(challenge.otpHash), Buffer.from(expectedHash));
    if (!match) {
      challenge.attempts += 1;
      await challenge.save();
      return res.status(401).json({ error: 'Invalid verification code' });
    }

    await OtpChallenge.deleteMany({ phone: cleanPhone });
    let user = await User.findOne({ phone: cleanPhone }).select('+email');
    if (!user) {
      const safeRole = ALLOWED_SIGNUP_ROLES.includes(role) ? role : 'farmer';
      user = await User.create({
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : `Farmer ${cleanPhone.slice(-4)}`,
        phone: cleanPhone,
        password: crypto.randomBytes(24).toString('hex'),
        district: typeof district === 'string' ? district.trim().slice(0, 80) : '',
        role: safeRole,
        verified: true,
        status: 'active',
      });
    } else if (user.status !== 'active') {
      return res.status(403).json({ error: 'This account is suspended or deactivated.' });
    } else if (!user.verified) {
      user.verified = true;
      await user.save();
    }

    const token = signToken(user);
    setSessionCookie(res, token);
    return res.json({ token, user });
  } catch (err) {
    console.error('[otp-verify]', err.message);
    return res.status(500).json({ error: 'Unable to verify code' });
  }
};

// POST /v1/auth/reset-password  (requires real OTP verification — fails closed when SMS provider is absent)
exports.resetPassword = async (req, res) => {
  if (!isSmsConfigured()) {
    return res.status(503).json({
      error: 'Password reset via OTP requires an active SMS provider.',
      code: 'SMS_PROVIDER_NOT_CONFIGURED',
    });
  }

  const { phone, otp, newPassword } = req.body || {};
  const cleanPhone = String(phone || '');
  const cleanOtp = String(otp || '');
  const cleanPwd = String(newPassword || '');
  if (!/^[0-9]{10}$/.test(cleanPhone) || !/^[0-9]{6}$/.test(cleanOtp) || cleanPwd.length < 8 || cleanPwd.length > 128) {
    return res.status(400).json({ error: 'Provide a valid 10-digit phone, 6-digit OTP, and 8–128 char new password' });
  }

  try {
    const challenge = await OtpChallenge.findOne({ phone: cleanPhone }).select('+otpHash').sort({ createdAt: -1 });
    if (!challenge || challenge.expiresAt.getTime() < Date.now() || challenge.attempts >= 5) {
      return res.status(400).json({ error: 'Verification code expired or invalid' });
    }

    const expectedHash = hashOtp(cleanPhone, cleanOtp, resolveOtpSecret());
    const match = crypto.timingSafeEqual(Buffer.from(challenge.otpHash), Buffer.from(expectedHash));
    if (!match) {
      challenge.attempts += 1;
      await challenge.save();
      return res.status(401).json({ error: 'Invalid verification code' });
    }

    await OtpChallenge.deleteMany({ phone: cleanPhone });
    const user = await User.findOne({ phone: cleanPhone });
    if (!user || user.status !== 'active') {
      // Avoid disclosing whether the phone exists during password recovery
      return res.json({ ok: true, message: 'If an active account matches, the password has been updated.' });
    }

    user.password = cleanPwd;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // Invalidate older sessions after password reset
    await user.save();
    clearSessionCookie(res);
    return res.json({ ok: true, message: 'Password updated. Please sign in with your new password.' });
  } catch (err) {
    console.error('[auth-reset-password]', err.message);
    return res.status(500).json({ error: 'Unable to reset password right now' });
  }
};

// GET /v1/auth/me  (owner sees own private profile)
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+email');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  } catch (err) {
    console.error('[auth-me]', err.message);
    return res.status(500).json({ error: 'Unable to load account' });
  }
};

// PATCH /v1/auth/me  (updates safe profile preferences; never modifies role, verified, or status flags)
exports.updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+email');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { name, district, language, email, modulePrefs } = req.body || {};
    if (typeof name === 'string') {
      const cleanName = name.trim().slice(0, 80);
      if (cleanName.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters' });
      user.name = cleanName;
    }
    if (typeof district === 'string') user.district = district.trim().slice(0, 80);
    if (typeof language === 'string' && ['en', 'te', 'hi'].includes(language)) user.language = language;
    if (typeof email === 'string') {
      const cleanEmail = email.trim().toLowerCase().slice(0, 120);
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Enter a valid email address' });
      }
      user.email = cleanEmail;
    }
    if (modulePrefs && typeof modulePrefs === 'object') {
      const validWorlds = ['discovery', 'intelligence', 'smartFarm', 'marketplace', 'researchAcademy'];
      const rawOrder = Array.isArray(modulePrefs.worldOrder)
        ? modulePrefs.worldOrder.filter((id) => validWorlds.includes(id))
        : validWorlds;
      const uniqueOrder = [...new Set([...rawOrder, ...validWorlds])];
      user.modulePrefs = {
        layoutStyle: modulePrefs.layoutStyle === 'advanced' ? 'advanced' : 'simple',
        enabledWorlds: {
          discovery: true,
          intelligence: modulePrefs.enabledWorlds?.intelligence !== false,
          smartFarm: modulePrefs.enabledWorlds?.smartFarm !== false,
          marketplace: modulePrefs.enabledWorlds?.marketplace !== false,
          researchAcademy: modulePrefs.enabledWorlds?.researchAcademy !== false,
        },
        worldOrder: uniqueOrder,
      };
    }

    await user.save();
    return res.json({ user });
  } catch (err) {
    console.error('[auth-update-me]', err.message);
    return res.status(500).json({ error: 'Unable to update account' });
  }
};

// GET /v1/auth/export  (owner-only personal data export aligned with DPDP data-access rights)
exports.exportData = async (req, res) => {
  try {
    const [user, farms, harvests, products, orders] = await Promise.all([
      User.findById(req.user.id).select('+email'),
      Farm.find({ farmer: req.user.id }).lean(),
      Harvest.find({ farmer: req.user.id }).lean(),
      Product.find({ seller: req.user.id }).lean(),
      Order.find({ user: req.user.id }).lean(),
    ]);
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({
      exportedAt: new Date().toISOString(),
      account: user.toJSON(),
      farms,
      harvests,
      listings: products,
      orders,
    });
  } catch (err) {
    console.error('[auth-export]', err.message);
    return res.status(500).json({ error: 'Unable to export account data' });
  }
};

// DELETE /v1/auth/me  (deactivates account and revokes active sessions)
exports.deactivateAccount = async (req, res) => {
  try {
    await User.updateOne(
      { _id: req.user.id },
      { $set: { status: 'deactivated' }, $inc: { tokenVersion: 1 } }
    );
    clearSessionCookie(res);
    return res.json({ ok: true, message: 'Your account has been deactivated and signed out.' });
  } catch (err) {
    console.error('[auth-deactivate]', err.message);
    return res.status(500).json({ error: 'Unable to deactivate account' });
  }
};
