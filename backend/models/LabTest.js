const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  testName: {
    type: String,
    required: true
  },
  testType: {
    type: String,
    required: true
  },
  labName: {
    type: String
  },
  testDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'sample-collected', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  },
  reportFile: {
    type: String // URL to uploaded report
  },
  results: {
    type: String // Text description of results
  },
  doctorNotes: {
    type: String
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  price: {
    type: Number
  },
  isPaid: {
    type: Boolean,
    default: false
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
labTestSchema.index({ patient: 1, testDate: -1 });
labTestSchema.index({ status: 1 });

module.exports = mongoose.model('LabTest', labTestSchema);
