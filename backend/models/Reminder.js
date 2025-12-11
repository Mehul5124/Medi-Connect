const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription'
  },
  reminderType: {
    type: String,
    enum: ['medicine', 'appointment', 'lab-test', 'custom'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  medicineName: {
    type: String
  },
  dosage: {
    type: String
  },
  reminderTimes: [{
    type: String // e.g., "08:00", "14:00", "20:00"
  }],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'custom'],
    default: 'daily'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isSnoozed: {
    type: Boolean,
    default: false
  },
  notificationEnabled: {
    type: Boolean,
    default: true
  },
  completedDates: [{
    type: Date
  }],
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
reminderSchema.index({ patient: 1, isActive: 1 });
reminderSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
