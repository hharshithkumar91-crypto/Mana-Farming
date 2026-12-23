const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

/** Parse a single cookie value without extra middleware dependencies. */
function readCookie(req, cookieName) {
  const raw = req.headers.cookie;
  if (!raw || typeof raw !== 'string') return '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

/** Extract JWT from Authorization Bearer header first, falling back to HttpOnly `mf_session` cookie. */
function extractToken(req) {
  const header = req.headers.authorization || '';
  const bearer = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (bearer) return bearer[1];
  const cookieToken = readCookie(req, 'mf_session');
  return /^[A-Za-z0-9._~-]+$/.test(cookieToken) ? cookieToken : '';
}

module.exports = async function protect(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }

  if (!payload?.id || !payload?.role) {
    return res.status(401).json({ error: 'Invalid authentication token' });
  }

  // When MongoDB is connected, reject suspended/deactivated users and revoked token versions.
  if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(payload.id)) {
    try {
      const user = await User.findById(payload.id).select('role status tokenVersion').lean();
      if (!user || user.status !== 'active') {
        return res.status(401).json({ error: 'Account is inactive or no longer available' });
      }
      const tokenVer = Number.isInteger(payload.tv) ? payload.tv : 0;
      if ((user.tokenVersion || 0) !== tokenVer) {
        return res.status(401).json({ error: 'Session expired. Please sign in again.' });
      }
      req.user = { id: String(user._id), role: user.role, tv: user.tokenVersion || 0 };
      return next();
    } catch (err) {
      console.error('[auth-protect]', err.message);
      return res.status(500).json({ error: 'Unable to verify session right now' });
    }
  }

  req.user = payload;
  return next();
};

module.exports.readCookie = readCookie;
module.exports.extractToken = extractToken;
