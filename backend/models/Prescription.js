const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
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
  prescriptionDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  diagnosis: {
    type: String,
    required: true
  },
  medicines: [{
    name: {
      type: String,
      required: true
    },
    dosage: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      required: true
    },
    duration: {
      type: String,
      required: true
    },
    instructions: {
      type: String
    }
  }],
  tests: [{
    testName: String,
    instructions: String
  }],
  instructions: {
    type: String
  },
  followUpDate: {
    type: Date
  },
  prescriptionFile: {
    type: String // URL to uploaded prescription file
  },
  digitalSignature: {
    type: String, // Doctor's digital signature
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'deleted'],
    default: 'active'
  },
  // Soft delete information
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
prescriptionSchema.index({ patient: 1, prescriptionDate: -1 });
prescriptionSchema.index({ doctor: 1, createdAt: -1 });
prescriptionSchema.index({ status: 1 });

// Virtual for checking if prescription is deleted
prescriptionSchema.virtual('isDeleted').get(function() {
  return this.status === 'deleted';
});

// Method to soft delete a prescription
prescriptionSchema.methods.softDelete = function(userId) {
  this.status = 'deleted';
  this.deletedAt = new Date();
  this.deletedBy = userId;
  return this.save();
};

// Prevent modification of prescription after creation (except soft delete)
prescriptionSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  const allowedFields = ['status', 'deletedAt', 'deletedBy', '$set'];
  
  // Check if trying to update fields other than deletion-related
  const updateKeys = Object.keys(update.$set || update);
  const hasDisallowedUpdate = updateKeys.some(key => 
    !['status', 'deletedAt', 'deletedBy'].includes(key)
  );
  
  if (hasDisallowedUpdate) {
    return next(new Error('Prescriptions cannot be modified after creation. Create a new prescription instead.'));
  }
  
  next();
});

prescriptionSchema.pre('updateOne', function(next) {
  const update = this.getUpdate();
  const updateKeys = Object.keys(update.$set || update);
  const hasDisallowedUpdate = updateKeys.some(key => 
    !['status', 'deletedAt', 'deletedBy'].includes(key)
  );
  
  if (hasDisallowedUpdate) {
    return next(new Error('Prescriptions cannot be modified after creation. Create a new prescription instead.'));
  }
  
  next();
});

// Ensure JSON output includes virtuals
prescriptionSchema.set('toJSON', { virtuals: true });
prescriptionSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);
