const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  phone:     { type: String, required: true, unique: true, match: /^[0-9]{10}$/ },
  password:  { type: String, required: true, minlength: 8, select: false },
  district:  { type: String, default: '' },
  role:      { type: String, enum: ['farmer', 'buyer', 'seller', 'expert', 'moderator', 'admin'], default: 'farmer' },
  language:  { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
  verified:  { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare passwords
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send password in JSON responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
