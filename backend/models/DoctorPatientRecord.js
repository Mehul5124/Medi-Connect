const mongoose = require('mongoose');

const doctorPatientRecordSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // First visit date
  firstVisitDate: {
    type: Date,
    default: Date.now
  },
  
  // Last visit date
  lastVisitDate: {
    type: Date,
    default: Date.now
  },
  
  // Total number of visits
  totalVisits: {
    type: Number,
    default: 0
  },
  
  // All appointments with this doctor
  appointments: [{
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment'
    },
    date: Date,
    reason: String,
    status: String,
    notes: String
  }],
  
  // All prescriptions given
  prescriptions: [{
    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prescription'
    },
    date: Date,
    diagnosis: String,
    medicines: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String
    }],
    notes: String
  }],
  
  // All lab tests ordered
  labTests: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LabReport'
    },
    testName: String,
    orderedDate: Date,
    reportDate: Date,
    status: String,
    results: String,
    fileUrl: String
  }],
  
  // Doctor's notes about this patient
  doctorNotes: [{
    note: String,
    category: {
      type: String,
      enum: ['observation', 'treatment-plan', 'follow-up', 'alert', 'general']
    },
    date: {
      type: Date,
      default: Date.now
    },
    important: {
      type: Boolean,
      default: false
    }
  }],
  
  // Diagnosis history by this doctor
  diagnosisHistory: [{
    diagnosis: String,
    date: Date,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe', 'critical']
    },
    status: {
      type: String,
      enum: ['active', 'resolved', 'ongoing', 'monitoring']
    },
    treatment: String,
    notes: String
  }],
  
  // Allergies noted by doctor
  allergiesNoted: [{
    allergen: String,
    reaction: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe']
    },
    notedDate: Date
  }],
  
  // Vital signs history
  vitalSigns: [{
    date: Date,
    bloodPressure: String, // e.g., "120/80"
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    bmi: Number,
    oxygenSaturation: Number,
    notes: String
  }],
  
  // Treatment plans
  treatmentPlans: [{
    planName: String,
    startDate: Date,
    endDate: Date,
    status: {
      type: String,
      enum: ['active', 'completed', 'discontinued']
    },
    description: String,
    medications: [String],
    followUpSchedule: String,
    notes: String
  }],
  
  // Follow-up reminders
  followUps: [{
    date: Date,
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled', 'rescheduled']
    },
    notes: String,
    completed: {
      type: Boolean,
      default: false
    }
  }],
  
  // Patient's medical history as seen by this doctor
  patientMedicalSummary: {
    chronicConditions: [String],
    pastSurgeries: [String],
    familyHistory: [String],
    currentMedications: [String],
    lastUpdated: Date
  },
  
  // Important alerts for this patient
  alerts: [{
    type: {
      type: String,
      enum: ['allergy', 'drug-interaction', 'critical-condition', 'follow-up-required', 'other']
    },
    message: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    date: Date,
    acknowledged: {
      type: Boolean,
      default: false
    }
  }],
  
  // Tags for easy filtering
  tags: [{
    type: String
  }],
  
  // Last updated by
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Compound index for faster queries
doctorPatientRecordSchema.index({ doctor: 1, patient: 1 }, { unique: true });
doctorPatientRecordSchema.index({ doctor: 1, lastVisitDate: -1 });

module.exports = mongoose.model('DoctorPatientRecord', doctorPatientRecordSchema);
