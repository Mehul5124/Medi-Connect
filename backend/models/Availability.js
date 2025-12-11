const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  workingHours: {
    monday: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '17:00' }
    },
    tuesday: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '17:00' }
    },
    wednesday: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '17:00' }
    },
    thursday: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '17:00' }
    },
    friday: {
      enabled: { type: Boolean, default: true },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '17:00' }
    },
    saturday: {
      enabled: { type: Boolean, default: false },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '13:00' }
    },
    sunday: {
      enabled: { type: Boolean, default: false },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '13:00' }
    }
  },
  unavailableDates: [
    {
      startDate: {
        type: Date,
        required: true
      },
      endDate: {
        type: Date,
        required: true
      },
      reason: {
        type: String,
        default: ''
      }
    }
  ]
}, {
  timestamps: true
});

// Method to check if doctor is available on a specific date and time
availabilitySchema.methods.isAvailable = function(date, time) {
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
  
  // Check if day is enabled
  if (!this.workingHours[dayOfWeek].enabled) {
    return false;
  }
  
  // Check if time is within working hours
  const workingHours = this.workingHours[dayOfWeek];
  if (time < workingHours.startTime || time > workingHours.endTime) {
    return false;
  }
  
  // Check if date is in unavailable dates
  const isUnavailable = this.unavailableDates.some(unavailableDate => {
    return date >= unavailableDate.startDate && date <= unavailableDate.endDate;
  });
  
  return !isUnavailable;
};

module.exports = mongoose.model('Availability', availabilitySchema);
