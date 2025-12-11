const express = require('express');
const router = express.Router();
const {
  getDoctorPatients,
  getPatientRecord,
  syncAppointmentToRecord,
  syncPrescriptionToRecord,
  syncLabTestToRecord,
  addDoctorNote,
  addVitalSigns,
  addDiagnosis,
  addAlert,
  syncAllPatientData,
  searchPatients
} = require('../controllers/doctorPatientRecordController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication and doctor role
router.use(protect);
router.use(restrictTo('doctor'));

// Get all patients treated by this doctor
router.get('/patients', getDoctorPatients);

// Search patients
router.get('/patients/search', searchPatients);

// Get complete record of a specific patient
router.get('/patients/:patientId', getPatientRecord);

// Auto-sync data
router.post('/sync/appointment', syncAppointmentToRecord);
router.post('/sync/prescription', syncPrescriptionToRecord);
router.post('/sync/lab-test', syncLabTestToRecord);
router.post('/sync/all/:patientId', syncAllPatientData);

// Add data to patient record
router.post('/patients/:patientId/notes', addDoctorNote);
router.post('/patients/:patientId/vital-signs', addVitalSigns);
router.post('/patients/:patientId/diagnosis', addDiagnosis);
router.post('/patients/:patientId/alerts', addAlert);

module.exports = router;
