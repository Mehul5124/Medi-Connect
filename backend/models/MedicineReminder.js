const mongoose = require('mongoose');

const medicineReminderSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  medicineName: {
    type: String,
    required: true,
    trim: true
  },
  dosage: {
    type: String,
    required: true,
    trim: true
  },
  frequency: {
    type: String,
    enum: ['once-daily', 'twice-daily', 'thrice-daily', 'four-times-daily', 'custom'],
    required: true
  },
  // Array of time slots when medicine should be taken
  timeSlots: [{
    time: {
      type: String, // Format: "HH:MM" (24-hour)
      required: true
    },
    label: {
      type: String, // e.g., "Morning", "Afternoon", "Evening", "Night"
      default: ''
    }
  }],
  // Days of week for weekly reminders (0=Sunday, 6=Saturday)
  daysOfWeek: [{
    type: Number,
    min: 0,
    max: 6
  }],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  // Refill reminder
  refillDate: {
    type: Date
  },
  refillQuantity: {
    type: Number,
    default: 0
  },
  refillReminderDays: {
    type: Number,
    default: 3 // Remind 3 days before refill date
  },
  // Additional instructions
  instructions: {
    type: String,
    trim: true,
    default: ''
  },
  // Meal timing
  mealTiming: {
    type: String,
    enum: ['before-meals', 'with-meals', 'after-meals', 'empty-stomach', 'bedtime', ''],
    default: ''
  },
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  // History of taken doses
  takenHistory: [{
    scheduledTime: {
      type: Date,
      required: true
    },
    takenAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['taken', 'missed', 'skipped'],
      default: 'taken'
    },
    notes: String
  }],
  // Track notifications sent
  notificationsSent: [{
    sentAt: Date,
    scheduledTime: String,
    status: String // 'sent', 'failed'
  }]
}, {
  timestamps: true
});

// Index for efficient queries
medicineReminderSchema.index({ patient: 1, isActive: 1 });
medicineReminderSchema.index({ startDate: 1, endDate: 1 });

// Virtual for checking if refill is needed
medicineReminderSchema.virtual('needsRefill').get(function() {
  if (!this.refillDate) return false;
  const daysUntilRefill = Math.ceil((this.refillDate - new Date()) / (1000 * 60 * 60 * 24));
  return daysUntilRefill <= this.refillReminderDays && daysUntilRefill >= 0;
});

// Method to check if reminder is active for today
medicineReminderSchema.methods.isActiveToday = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const start = new Date(this.startDate);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(this.endDate);
  end.setHours(23, 59, 59, 999);
  
  return today >= start && today <= end && this.isActive;
};

// Method to get today's scheduled times
medicineReminderSchema.methods.getTodaySchedule = function() {
  if (!this.isActiveToday()) return [];
  
  const today = new Date();
  const dayOfWeek = today.getDay();
  
  // If specific days are set, check if today is included
  if (this.daysOfWeek && this.daysOfWeek.length > 0) {
    if (!this.daysOfWeek.includes(dayOfWeek)) return [];
  }
  
  return this.timeSlots.map(slot => ({
    time: slot.time,
    label: slot.label,
    scheduledDateTime: this.getScheduledDateTime(slot.time)
  }));
};

// Helper to get full scheduled date-time
medicineReminderSchema.methods.getScheduledDateTime = function(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);
  return scheduledTime;
};

// Method to mark a dose as taken
medicineReminderSchema.methods.markAsTaken = function(scheduledTime, status = 'taken', notes = '') {
  this.takenHistory.push({
    scheduledTime: scheduledTime,
    takenAt: new Date(),
    status: status,
    notes: notes
  });
  return this.save();
};

// Method to check if dose was already taken
medicineReminderSchema.methods.wasTakenAt = function(scheduledTime) {
  const targetTime = new Date(scheduledTime);
  return this.takenHistory.some(entry => {
    const entryTime = new Date(entry.scheduledTime);
    return entryTime.getTime() === targetTime.getTime() && entry.status === 'taken';
  });
};

module.exports = mongoose.model('MedicineReminder', medicineReminderSchema);
