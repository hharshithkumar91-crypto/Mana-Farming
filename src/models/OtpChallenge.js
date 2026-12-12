const mongoose = require('mongoose');

const otpChallengeSchema = new mongoose.Schema({
  phone: { type: String, required: true, match: /^[0-9]{10}$/, index: true },
  otpHash: { type: String, required: true, select: false },
  attempts: { type: Number, default: 0, min: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
  createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

module.exports = mongoose.model('OtpChallenge', otpChallengeSchema);
