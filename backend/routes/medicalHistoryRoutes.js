const express = require('express');
const router = express.Router();
const {
  getMedicalHistory,
  updateMedicalHistory,
  addAllergy,
  removeAllergy,
  addMedication,
  removeMedication,
  addPastCondition,
  addChronicCondition,
  addSurgery,
  addFamilyHistory,
  uploadDocument,
  deleteDocument,
  updateLifestyle,
  deleteItem,
  syncPrescriptionsToHistory,
  importFromProfile
} = require('../controllers/medicalHistoryController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Get medical history (patient or doctor)
router.get('/', getMedicalHistory);
router.get('/:patientId', getMedicalHistory);

// Update medical history (full update)
router.put('/', updateMedicalHistory);
router.put('/:patientId', updateMedicalHistory);

// Allergies
router.post('/allergies', addAllergy);
router.delete('/allergies/:allergyId', removeAllergy);

// Medications
router.post('/medications', addMedication);
router.delete('/medications/:medicationId', removeMedication);

// Past Conditions
router.post('/past-conditions', addPastCondition);

// Chronic Conditions
router.post('/chronic-conditions', addChronicCondition);

// Surgeries
router.post('/surgeries', addSurgery);

// Family History
router.post('/family-history', addFamilyHistory);

// Documents
router.post('/documents', uploadDocument);
router.delete('/documents/:documentId', deleteDocument);

// Lifestyle
router.put('/lifestyle', updateLifestyle);

// Generic delete
router.delete('/item/:itemId', deleteItem);

// Auto-sync and import features
router.post('/sync-prescriptions', syncPrescriptionsToHistory);
router.post('/sync-prescriptions/:patientId', syncPrescriptionsToHistory);
router.post('/import-profile', importFromProfile);
router.post('/import-profile/:patientId', importFromProfile);

module.exports = router;

