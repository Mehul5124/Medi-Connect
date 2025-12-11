const MedicalHistory = require('../models/MedicalHistory');
const User = require('../models/User');
const Prescription = require('../models/Prescription');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/medical-documents';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'doc-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, PNG, DOC, and DOCX files are allowed'));
    }
  }
}).single('document');

// Get patient's medical history
exports.getMedicalHistory = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.params.patientId;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId })
      .populate('patient', 'firstName lastName email phone')
      .populate('lastUpdatedBy', 'firstName lastName role');
    
    // If no medical history exists, create a new empty one
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({
        patient: userId,
        allergies: [],
        currentMedications: [],
        pastConditions: [],
        chronicConditions: [],
        surgeries: [],
        familyHistory: [],
        immunizations: [],
        documents: [],
        emergencyContacts: []
      });
      await medicalHistory.save();
    }
    
    res.status(200).json({
      success: true,
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error fetching medical history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch medical history',
      error: error.message
    });
  }
};

// Update medical history (general update)
exports.updateMedicalHistory = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.params.patientId;
    const updateData = { ...req.body, lastUpdatedBy: req.user.id };
    
    let medicalHistory = await MedicalHistory.findOneAndUpdate(
      { patient: userId },
      updateData,
      { new: true, runValidators: true, upsert: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Medical history updated successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error updating medical history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update medical history',
      error: error.message
    });
  }
};

// Add allergy
exports.addAllergy = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { allergen, reaction, severity, diagnosedDate } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.allergies.push({
      allergen,
      reaction,
      severity,
      diagnosedDate
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Allergy added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding allergy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add allergy',
      error: error.message
    });
  }
};

// Remove allergy
exports.removeAllergy = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { allergyId } = req.params;
    
    const medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      return res.status(404).json({
        success: false,
        message: 'Medical history not found'
      });
    }
    
    medicalHistory.allergies = medicalHistory.allergies.filter(
      allergy => allergy._id.toString() !== allergyId
    );
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Allergy removed successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error removing allergy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove allergy',
      error: error.message
    });
  }
};

// Add current medication
exports.addMedication = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { medicationName, dosage, frequency, startDate, prescribedBy, notes } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.currentMedications.push({
      medicationName,
      dosage,
      frequency,
      startDate,
      prescribedBy,
      notes
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Medication added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding medication:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add medication',
      error: error.message
    });
  }
};

// Remove medication
exports.removeMedication = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { medicationId } = req.params;
    
    const medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      return res.status(404).json({
        success: false,
        message: 'Medical history not found'
      });
    }
    
    medicalHistory.currentMedications = medicalHistory.currentMedications.filter(
      med => med._id.toString() !== medicationId
    );
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Medication removed successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error removing medication:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove medication',
      error: error.message
    });
  }
};

// Add past condition
exports.addPastCondition = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { condition, diagnosedDate, treatmentDetails, status, notes } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.pastConditions.push({
      condition,
      diagnosedDate,
      treatmentDetails,
      status,
      notes
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Past condition added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding past condition:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add past condition',
      error: error.message
    });
  }
};

// Add chronic condition
exports.addChronicCondition = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { condition, diagnosedDate, currentTreatment, notes } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.chronicConditions.push({
      condition,
      diagnosedDate,
      currentTreatment,
      notes
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Chronic condition added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding chronic condition:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add chronic condition',
      error: error.message
    });
  }
};

// Add surgery
exports.addSurgery = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { surgeryName, surgeryDate, hospital, surgeon, complications, notes } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.surgeries.push({
      surgeryName,
      surgeryDate,
      hospital,
      surgeon,
      complications,
      notes
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Surgery added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding surgery:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add surgery',
      error: error.message
    });
  }
};

// Add family history
exports.addFamilyHistory = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { relation, condition, ageOfOnset, notes } = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.familyHistory.push({
      relation,
      condition,
      ageOfOnset,
      notes
    });
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(201).json({
      success: true,
      message: 'Family history added successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error adding family history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add family history',
      error: error.message
    });
  }
};

// Upload medical document
exports.uploadDocument = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    
    try {
      const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
      const { documentName, documentType, description, relatedDate } = req.body;
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      let medicalHistory = await MedicalHistory.findOne({ patient: userId });
      
      if (!medicalHistory) {
        medicalHistory = new MedicalHistory({ patient: userId });
      }
      
      const document = {
        documentName: documentName || req.file.originalname,
        documentType,
        fileUrl: `/uploads/medical-documents/${req.file.filename}`,
        fileSize: req.file.size,
        uploadedBy: req.user.id,
        description,
        relatedDate
      };
      
      medicalHistory.documents.push(document);
      medicalHistory.lastUpdatedBy = req.user.id;
      await medicalHistory.save();
      
      res.status(201).json({
        success: true,
        message: 'Document uploaded successfully',
        data: medicalHistory
      });
    } catch (error) {
      console.error('Error uploading document:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload document',
        error: error.message
      });
    }
  });
};

// Delete document
exports.deleteDocument = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { documentId } = req.params;
    
    const medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      return res.status(404).json({
        success: false,
        message: 'Medical history not found'
      });
    }
    
    const document = medicalHistory.documents.id(documentId);
    
    if (document) {
      // Delete file from filesystem
      const filePath = path.join(__dirname, '..', document.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      medicalHistory.documents = medicalHistory.documents.filter(
        doc => doc._id.toString() !== documentId
      );
    }
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete document',
      error: error.message
    });
  }
};

// Update lifestyle information
exports.updateLifestyle = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const lifestyleData = req.body;
    
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({ patient: userId });
    }
    
    medicalHistory.lifestyle = { ...medicalHistory.lifestyle, ...lifestyleData };
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Lifestyle information updated successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error updating lifestyle:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update lifestyle information',
      error: error.message
    });
  }
};

// Generic delete function for any array field
exports.deleteItem = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    const { itemId } = req.params;
    const { fieldName } = req.body; // e.g., 'pastConditions', 'surgeries', etc.
    
    const medicalHistory = await MedicalHistory.findOne({ patient: userId });
    
    if (!medicalHistory) {
      return res.status(404).json({
        success: false,
        message: 'Medical history not found'
      });
    }
    
    if (medicalHistory[fieldName]) {
      medicalHistory[fieldName] = medicalHistory[fieldName].filter(
        item => item._id.toString() !== itemId
      );
    }
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Item deleted successfully',
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete item',
      error: error.message
    });
  }
};

// Auto-sync prescriptions to medical history
exports.syncPrescriptionsToHistory = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.params.patientId;
    
    // Get all prescriptions for the patient
    const prescriptions = await Prescription.find({ patient: userId })
      .populate('doctor', 'firstName lastName')
      .sort('-prescriptionDate');
    
    if (!prescriptions || prescriptions.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No prescriptions found to sync',
        medicationsAdded: 0
      });
    }
    
    // Get or create medical history
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({
        patient: userId,
        allergies: [],
        currentMedications: [],
        pastConditions: [],
        chronicConditions: [],
        surgeries: [],
        familyHistory: [],
        immunizations: [],
        documents: [],
        emergencyContacts: []
      });
    }
    
    let medicationsAdded = 0;
    let conditionsAdded = 0;
    
    // Process each prescription
    for (const prescription of prescriptions) {
      // Add diagnosis as a past condition if not already present
      if (prescription.diagnosis) {
        const diagnosisExists = medicalHistory.pastConditions.some(
          condition => condition.condition.toLowerCase() === prescription.diagnosis.toLowerCase()
        );
        
        if (!diagnosisExists) {
          medicalHistory.pastConditions.push({
            condition: prescription.diagnosis,
            diagnosedDate: prescription.prescriptionDate,
            treatmentDetails: `Diagnosed by Dr. ${prescription.doctor.firstName} ${prescription.doctor.lastName}`,
            status: 'managed'
          });
          conditionsAdded++;
        }
      }
      
      // Add medicines as current medications if not already present
      if (prescription.medicines && prescription.medicines.length > 0) {
        for (const medicine of prescription.medicines) {
          const medicationExists = medicalHistory.currentMedications.some(
            med => med.medicationName.toLowerCase() === medicine.name.toLowerCase()
          );
          
          if (!medicationExists) {
            medicalHistory.currentMedications.push({
              medicationName: medicine.name,
              dosage: medicine.dosage,
              frequency: medicine.frequency,
              startDate: prescription.prescriptionDate,
              prescribedBy: `Dr. ${prescription.doctor.firstName} ${prescription.doctor.lastName}`,
              notes: medicine.instructions || `Duration: ${medicine.duration}`
            });
            medicationsAdded++;
          }
        }
      }
    }
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Medical history synced successfully',
      medicationsAdded,
      conditionsAdded,
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error syncing prescriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync prescriptions',
      error: error.message
    });
  }
};

// Import medical history from profile data
exports.importFromProfile = async (req, res) => {
  try {
    const userId = req.user.role === 'patient' ? req.user.id : req.params.patientId;
    
    // Get user profile
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get or create medical history
    let medicalHistory = await MedicalHistory.findOne({ patient: userId });
    if (!medicalHistory) {
      medicalHistory = new MedicalHistory({
        patient: userId,
        allergies: [],
        currentMedications: [],
        pastConditions: [],
        chronicConditions: [],
        surgeries: [],
        familyHistory: [],
        immunizations: [],
        documents: [],
        emergencyContacts: []
      });
    }
    
    let itemsImported = 0;
    
    // Import blood group as a note if available
    if (user.bloodGroup && !medicalHistory.notes) {
      medicalHistory.notes = `Blood Group: ${user.bloodGroup}`;
      itemsImported++;
    }
    
    // Import emergency contact if available
    if (user.emergencyContact && user.emergencyContact.name) {
      const contactExists = medicalHistory.emergencyContacts.some(
        contact => contact.phone === user.emergencyContact.phone
      );
      
      if (!contactExists) {
        medicalHistory.emergencyContacts.push({
          name: user.emergencyContact.name,
          relationship: user.emergencyContact.relationship || 'Emergency Contact',
          phone: user.emergencyContact.phone || '',
          email: user.emergencyContact.email || '',
          isPrimary: true
        });
        itemsImported++;
      }
    }
    
    medicalHistory.lastUpdatedBy = req.user.id;
    await medicalHistory.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile data imported successfully',
      itemsImported,
      data: medicalHistory
    });
  } catch (error) {
    console.error('Error importing profile data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import profile data',
      error: error.message
    });
  }
};
