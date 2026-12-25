const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  category: {
    type: String,
    enum: ['incorrect_crop_info', 'scanner_issue', 'marketplace_issue', 'bug_report', 'other'],
    default: 'bug_report',
  },
  pagePath: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '/',
  },
  summary: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 150,
  },
  details: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 2000,
  },
  status: {
    type: String,
    enum: ['open', 'reviewed', 'resolved'],
    default: 'open',
  },
}, {
  timestamps: true,
  versionKey: false,
});

feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('FeedbackReport', feedbackSchema);
