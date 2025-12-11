const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, restrictTo, checkDoctorApproval } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Patient routes
router.post('/', restrictTo('patient'), appointmentController.createAppointment);
router.get('/my-appointments', appointmentController.getMyAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.patch('/:id', restrictTo('patient'), appointmentController.updateAppointment);
router.patch('/:id/cancel', appointmentController.cancelAppointment);

// Doctor routes
router.patch('/:id/accept', restrictTo('doctor'), checkDoctorApproval, appointmentController.acceptAppointment);
router.patch('/:id/reject', restrictTo('doctor'), checkDoctorApproval, appointmentController.rejectAppointment);
router.patch('/:id/complete', restrictTo('doctor'), checkDoctorApproval, appointmentController.completeAppointment);
router.put('/:id/notes', restrictTo('doctor'), appointmentController.addDoctorNotes);

// Admin routes
router.get('/all/list', restrictTo('admin'), appointmentController.getAllAppointments);

module.exports = router;
