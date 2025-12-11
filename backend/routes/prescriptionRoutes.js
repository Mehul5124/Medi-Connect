const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescriptionController');
const { protect, restrictTo, checkDoctorApproval } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(protect);

// Doctor routes
router.post('/', restrictTo('doctor'), checkDoctorApproval, prescriptionController.createPrescription);
router.post('/upload', restrictTo('doctor'), upload.single('prescriptionFile'), prescriptionController.uploadPrescriptionFile);
router.put('/:id', restrictTo('doctor'), prescriptionController.updatePrescription); // Returns error - immutable
router.get('/doctor/my-prescriptions', restrictTo('doctor'), prescriptionController.getDoctorPrescriptions);

// Patient routes
router.get('/my-prescriptions', restrictTo('patient'), prescriptionController.getMyPrescriptions);

// Admin routes
router.get('/all/list', restrictTo('admin'), prescriptionController.getAllPrescriptions);

// Shared routes (must be last to avoid route conflicts)
router.get('/:id', prescriptionController.getPrescriptionById);
router.get('/:id/download', prescriptionController.downloadPrescription);
router.delete('/:id', prescriptionController.deletePrescription);

module.exports = router;
