const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Allergies
  allergies: [{
    allergen: {
      type: String,
      required: true
    },
    reaction: {
      type: String
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'moderate'
    },
    diagnosedDate: {
      type: Date
    }
  }],
  
  // Current Medications
  currentMedications: [{
    medicationName: {
      type: String,
      required: true
    },
    dosage: {
      type: String
    },
    frequency: {
      type: String
    },
    startDate: {
      type: Date
    },
    prescribedBy: {
      type: String
    },
    notes: {
      type: String
    }
  }],
  
  // Past Medical Conditions
  pastConditions: [{
    condition: {
      type: String,
      required: true
    },
    diagnosedDate: {
      type: Date
    },
    treatmentDetails: {
      type: String
    },
    status: {
      type: String,
      enum: ['resolved', 'ongoing', 'managed'],
      default: 'resolved'
    },
    notes: {
      type: String
    }
  }],
  
  // Chronic Conditions
  chronicConditions: [{
    condition: {
      type: String,
      required: true
    },
    diagnosedDate: {
      type: Date
    },
    currentTreatment: {
      type: String
    },
    notes: {
      type: String
    }
  }],
  
  // Surgeries
  surgeries: [{
    surgeryName: {
      type: String,
      required: true
    },
    surgeryDate: {
      type: Date
    },
    hospital: {
      type: String
    },
    surgeon: {
      type: String
    },
    complications: {
      type: String
    },
    notes: {
      type: String
    }
  }],
  
  // Family History
  familyHistory: [{
    relation: {
      type: String,
      required: true,
      enum: ['father', 'mother', 'sibling', 'grandparent', 'child', 'other']
    },
    condition: {
      type: String,
      required: true
    },
    ageOfOnset: {
      type: Number
    },
    notes: {
      type: String
    }
  }],
  
  // Immunizations
  immunizations: [{
    vaccineName: {
      type: String,
      required: true
    },
    dateAdministered: {
      type: Date
    },
    nextDueDate: {
      type: Date
    },
    administeredBy: {
      type: String
    },
    notes: {
      type: String
    }
  }],
  
  // Lifestyle Information
  lifestyle: {
    smokingStatus: {
      type: String,
      enum: ['never', 'former', 'current', 'not-specified'],
      default: 'not-specified'
    },
    alcoholConsumption: {
      type: String,
      enum: ['never', 'occasional', 'moderate', 'heavy', 'not-specified'],
      default: 'not-specified'
    },
    exerciseFrequency: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very-active', 'not-specified'],
      default: 'not-specified'
    },
    dietType: {
      type: String,
      enum: ['vegetarian', 'vegan', 'non-vegetarian', 'other', 'not-specified'],
      default: 'not-specified'
    },
    sleepHours: {
      type: Number
    }
  },
  
  // Medical Documents
  documents: [{
    documentName: {
      type: String,
      required: true
    },
    documentType: {
      type: String,
      enum: ['lab-report', 'prescription', 'imaging', 'discharge-summary', 'insurance', 'other'],
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number
    },
    uploadDate: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    description: {
      type: String
    },
    relatedDate: {
      type: Date
    }
  }],
  
  // Emergency Contact (separate from profile)
  emergencyContacts: [{
    name: {
      type: String,
      required: true
    },
    relationship: {
      type: String
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  
  // Additional Notes
  notes: {
    type: String
  },
  
  // Last Updated By
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
medicalHistorySchema.index({ patient: 1 });

module.exports = mongoose.model('MedicalHistory', medicalHistorySchema);
