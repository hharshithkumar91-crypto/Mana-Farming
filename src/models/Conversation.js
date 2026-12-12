const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  lastMessage: { type: String, maxlength: 2000, default: '' },
  lastMessageAt: { type: Date, default: Date.now },
  blockedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true, versionKey: false });

conversationSchema.index({ participants: 1, lastMessageAt: -1 });
conversationSchema.index({ participants: 1, product: 1 });
module.exports = mongoose.model('Conversation', conversationSchema);
