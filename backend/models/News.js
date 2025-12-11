const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  summary: {
    type: String
  },
  category: {
    type: String,
    enum: ['general', 'covid', 'research', 'technology', 'wellness', 'disease', 'vaccination'],
    default: 'general'
  },
  imageUrl: {
    type: String
  },
  sourceUrl: {
    type: String
  },
  sourceName: {
    type: String
  },
  author: {
    type: String
  },
  publishedDate: {
    type: Date,
    default: Date.now
  },
  tags: [String],
  isVerified: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
newsSchema.index({ category: 1, publishedDate: -1 });
newsSchema.index({ isActive: 1, isVerified: 1 });

module.exports = mongoose.model('News', newsSchema);
