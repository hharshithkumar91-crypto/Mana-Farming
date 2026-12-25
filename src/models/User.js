const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true, maxlength: 80 },
  phone:        { type: String, required: true, unique: true, match: /^[0-9]{10}$/ },
  email:        { type: String, trim: true, lowercase: true, maxlength: 120, default: '', select: false },
  password:     { type: String, required: true, minlength: 8, select: false },
  district:     { type: String, trim: true, maxlength: 80, default: '' },
  role:         { type: String, enum: ['farmer', 'buyer', 'seller', 'student', 'expert', 'moderator', 'admin'], default: 'farmer' },
  language:     { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
  modulePrefs: {
    layoutStyle: { type: String, enum: ['simple', 'advanced'], default: 'simple' },
    enabledWorlds: {
      discovery: { type: Boolean, default: true },
      intelligence: { type: Boolean, default: true },
      smartFarm: { type: Boolean, default: true },
      marketplace: { type: Boolean, default: true },
      researchAcademy: { type: Boolean, default: true },
    },
    worldOrder: {
      type: [String],
      default: ['discovery', 'intelligence', 'smartFarm', 'marketplace', 'researchAcademy'],
    },
  },
  verified:     { type: Boolean, default: false },
  status:       { type: String, enum: ['active', 'suspended', 'deactivated'], default: 'active', index: true },
  tokenVersion: { type: Number, default: 0, min: 0 },
  createdAt:    { type: Date, default: Date.now },
});

// Hash password whenever created or changed
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Verify plaintext password against stored bcrypt hash
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Always strip sensitive internals when serialized to JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.tokenVersion;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
