const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

/**
 * Hash a plaintext password with bcryptjs (matching User.js and package.json).
 * Replaces the previous unused Argon2 import whose package was not installed.
 */
async function hashPassword(plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.length < 8 || plainPassword.length > 128) {
    throw new Error('Password must be a string between 8 and 128 characters.');
  }
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/** Verify a plaintext password against a stored bcrypt hash. */
async function verifyPassword(plainPassword, storedHash) {
  if (typeof plainPassword !== 'string' || typeof storedHash !== 'string' || !storedHash) {
    return false;
  }
  return bcrypt.compare(plainPassword, storedHash);
}

module.exports = { hashPassword, verifyPassword, SALT_ROUNDS };
