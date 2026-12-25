const mongoose = require('mongoose');

const researchNoteSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 4,
    maxlength: 140,
  },
  crop: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60,
  },
  region: {
    type: String,
    trim: true,
    maxlength: 80,
    default: 'India',
  },
  institution: {
    type: String,
    trim: true,
    maxlength: 120,
    default: 'Independent Field Observation',
  },
  topic: {
    type: String,
    enum: ['agronomy', 'soil_water', 'ipm_pest', 'post_harvest', 'agri_iot', 'economics'],
    default: 'agronomy',
  },
  observation: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 2000,
  },
  referenceUrl: {
    type: String,
    trim: true,
    maxlength: 500,
    default: '',
  },
  reviewStatus: {
    type: String,
    enum: ['community_field_note', 'peer_reviewed'],
    default: 'community_field_note',
  },
}, {
  timestamps: true,
  versionKey: false,
});

researchNoteSchema.index({ crop: 1, topic: 1, createdAt: -1 });

module.exports = mongoose.model('ResearchNote', researchNoteSchema);
