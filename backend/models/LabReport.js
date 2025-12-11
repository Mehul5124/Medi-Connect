const mongoose = require('mongoose');

const labReportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  testName: {
    type: String,
    required: true,
    trim: true
  },
  testCategory: {
    type: String,
    enum: ['Blood Test', 'Urine Test', 'X-Ray', 'MRI', 'CT Scan', 'Ultrasound', 'ECG', 'Other'],
    default: 'Other'
  },
  testDate: {
    type: Date,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  
  // Multiple files support (up to 5)
  reportFiles: [{
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileSize: Number,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  
  // For tracking trends
  testValue: {
    type: Number
  },
  testUnit: {
    type: String,
    trim: true
  },
  normalRange: {
    type: String,
    trim: true
  },
  
  patientNotes: {
    type: String,
    trim: true
  },
  
  // Enhanced status tracking
  status: {
    type: String,
    enum: ['uploaded', 'under_review', 'reviewed_normal', 'needs_attention', 'follow_up_required'],
    default: 'uploaded'
  },
  
  // Doctor review
  doctorNotes: {
    type: String,
    trim: true
  },
  recommendations: {
    type: String,
    trim: true
  },
  reviewedAt: {
    type: Date
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Tracking views
  viewedBy: [{
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }],
  lastViewedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
labReportSchema.index({ patient: 1, createdAt: -1 });
labReportSchema.index({ doctor: 1, status: 1, createdAt: -1 });
labReportSchema.index({ testName: 1, patient: 1, testDate: -1 });

// Virtual for total file size
labReportSchema.virtual('totalFileSize').get(function() {
  return this.reportFiles.reduce((total, file) => total + (file.fileSize || 0), 0);
});

// Method to mark as viewed by doctor
labReportSchema.methods.markAsViewed = function(doctorId) {
  // Check if doctor already viewed
  const alreadyViewed = this.viewedBy.some(v => v.doctor.toString() === doctorId.toString());
  
  if (!alreadyViewed) {
    this.viewedBy.push({ doctor: doctorId, viewedAt: new Date() });
  }
  
  this.lastViewedAt = new Date();
  
  // Auto-update status to under_review if currently uploaded
  if (this.status === 'uploaded') {
    this.status = 'under_review';
  }
  
  return this.save();
};

// Method to add review
labReportSchema.methods.addReview = function(doctorId, notes, recommendations, status) {
  this.doctorNotes = notes;
  this.recommendations = recommendations;
  this.status = status;
  this.reviewedBy = doctorId;
  this.reviewedAt = new Date();
  
  return this.save();
};

// Static method to get trends for a specific test
labReportSchema.statics.getTrends = async function(patientId, testName) {
  return this.find({
    patient: patientId,
    testName: { $regex: new RegExp(testName, 'i') },
    testValue: { $exists: true, $ne: null }
  })
  .select('testName testValue testUnit testDate normalRange')
  .sort({ testDate: 1 })
  .limit(20);
};

module.exports = mongoose.model('LabReport', labReportSchema);
