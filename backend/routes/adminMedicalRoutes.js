const express = require('express');
const router = express.Router();
const adminMedicalController = require('../controllers/adminMedicalController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication and admin role
router.use(protect);
// Uncomment when admin middleware is ready: router.use(restrictTo('admin'));

// ============ PATIENT RECORDS ============
router.get('/patient-records', adminMedicalController.getAllPatientRecords);
router.get('/patient-records/:patientId', adminMedicalController.getPatientMedicalHistory);
router.get('/patient-records/:patientId/export', adminMedicalController.exportPatientRecords);

// ============ DOCTOR-PATIENT RECORDS ============
router.get('/doctor-patient-records', adminMedicalController.getAllDoctorPatientRecords);
router.get('/doctor-patient-records/:recordId', adminMedicalController.getDoctorPatientRecord);

// ============ PRESCRIPTIONS ============
router.get('/prescriptions', adminMedicalController.getAllPrescriptions);
router.get('/prescriptions/:prescriptionId', adminMedicalController.getPrescription);

// ============ LAB REPORTS ============
router.get('/lab-reports', adminMedicalController.getAllLabReports);
router.get('/lab-reports/:reportId', adminMedicalController.getLabReport);

// ============ STATISTICS ============
router.get('/stats', adminMedicalController.getMedicalRecordsStats);

// ============ SEARCH ============
router.get('/search', adminMedicalController.searchMedicalRecords);

module.exports = router;
