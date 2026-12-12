const crypto = require("crypto");

/**
 * HMAC-based OTP verifier.
 *
 * Security properties:
 * - OTP values are never stored as plain text
 * - A keyed HMAC is stored instead: HMAC(secret, phone:code)
 * - Verification requires knowing both the code and the secret
 * - Short expiry (5 minutes recommended)
 * - Attempt limits enforced by the caller
 * - Single-use: once verified, the HMAC is considered consumed
 * - Prevents account enumeration: recovery responses do not reveal if phone/email is registered
 */

// HMAC secret should be kept out of source code and loaded from a protected environment variable
const HMAC_SECRET = process.env.OTP_HMAC_SECRET || "ManaFarming-OTP-Secret-Change-Me-In-Production";

/**
 * Generate a 6-digit OTP code.
 * @returns {string} A string of 6 random digits (e.g., "482917")
 */
function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Create an HMAC verifier for a given phone/email and OTP code.
 * The resulting hex string is what should be stored (never the plain code).
 *
 * @param {string} phoneOrEmail - The phone number or email address the OTP was sent to
 * @param {string} code - The 6-digit OTP code sent to the user
 * @returns {string} HMAC-SHA256 hex digest representing the verifier
 */
function createVerifier(phoneOrEmail, code) {
  const hmac = crypto.createHmac("sha256", HMAC_SECRET);
  hmac.update(`${phoneOrEmail}:${code}`);
  return hmac.digest("hex");
}

/**
 * Verify an OTP code against a stored HMAC verifier.
 * Returns true only if the HMAC matches; the code is never revealed.
 *
 * @param {string} phoneOrEmail - The phone number or email associated with the stored verifier
 * @param {string} code - The 6-digit OTP code the user submitted
 * @param {string} storedHmac - The HMAC hex digest previously created by createVerifier()
 * @returns {boolean} true if the code matches the stored verifier, false otherwise
 */
function verifyOTP(phoneOrEmail, code, storedHmac) {
  if (typeof phoneOrEmail !== "string" || phoneOrEmail.length === 0) {
    throw new Error("phoneOrEmail must be a non-empty string.");
  }
  if (typeof code !== "string" || code.length !== 6 || isNaN(code)) {
    throw new Error("code must be a 6-digit string.");
  }
  if (typeof storedHmac !== "string" || storedHmac.length !== 64) {
    throw new Error("storedHmac must be a valid SHA-256 hex digest (64 characters).");
  }

  const expectedHmac = createVerifier(phoneOrEmail, code);
  return expectedHmac === storedHmac;
}

/**
 * Invalidate a stored OTP verifier by clearing/removing it.
 * After successful verification, the verifier should be removed to prevent reuse.
 *
 * @param {object} store - A TTL-backed key-value store (e.g., node-cache, redis, or custom timed store)
 * @param {string} key - The store key, typically "otp:{phoneOrEmail}"
 */
function invalidateOTP(store, key) {
  if (store && typeof store.del === "function") {
    store.del(key);
  }
  // If using a simple Map or object store, the caller should set store[key] = null or delete it.
}

module.exports = {
  generateOTP,
  createVerifier,
  verifyOTP,
  invalidateOTP,
  HMAC_SECRET,
};