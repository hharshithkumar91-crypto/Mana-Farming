const crypto = require('node:crypto');

/**
 * HMAC-SHA256 OTP helper without any hardcoded fallback secret.
 * Throws explicitly when OTP_SECRET / OTP_HMAC_SECRET is not configured.
 */
function resolveOtpSecret(explicitSecret) {
  const secret = String(explicitSecret || process.env.OTP_SECRET || process.env.OTP_HMAC_SECRET || '');
  if (secret.length < 16) {
    throw new Error('OTP_SECRET (minimum 16 characters) must be configured in environment variables.');
  }
  return secret;
}

/** Generate a cryptographically random 6-digit numeric OTP code. */
function generateOTP() {
  return String(crypto.randomInt(100000, 1000000));
}

/** Create a keyed HMAC-SHA256 hex digest so plain OTP codes are never persisted. */
function createVerifier(phoneOrEmail, code, explicitSecret) {
  if (typeof phoneOrEmail !== 'string' || !phoneOrEmail.trim()) {
    throw new Error('phoneOrEmail must be a non-empty string.');
  }
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new Error('code must be a 6-digit string.');
  }
  const secret = resolveOtpSecret(explicitSecret);
  return crypto
    .createHmac('sha256', secret)
    .update(`${phoneOrEmail.trim()}:${code}`)
    .digest('hex');
}

/** Verify an OTP code using constant-time digest comparison to resist timing attacks. */
function verifyOTP(phoneOrEmail, code, storedHmac, explicitSecret) {
  if (typeof storedHmac !== 'string' || !/^[a-f0-9]{64}$/i.test(storedHmac)) {
    return false;
  }
  const expectedHmac = createVerifier(phoneOrEmail, code, explicitSecret);
  const a = Buffer.from(expectedHmac, 'hex');
  const b = Buffer.from(storedHmac, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Remove a consumed OTP verifier from a TTL cache or Map-compatible store. */
function invalidateOTP(store, key) {
  if (!store || !key) return;
  if (typeof store.del === 'function') store.del(key);
  else if (typeof store.delete === 'function') store.delete(key);
}

module.exports = {
  generateOTP,
  createVerifier,
  verifyOTP,
  invalidateOTP,
};
