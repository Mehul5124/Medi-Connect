const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Protected routes (all require authentication)
router.use(protect);

// Get current user profile
router.get('/profile', userController.getProfile);

// Update current user profile
router.put('/profile', userController.updateProfile);

// Upload profile image
router.post('/upload-profile-image', upload.single('profileImage'), userController.uploadProfileImage);

// Get all doctors (for patients to search)
router.get('/doctors', userController.getAllDoctors);

// Get doctor by ID
router.get('/doctors/:id', userController.getDoctorById);

// Get all patients (for doctors to create prescriptions)
router.get('/patients', restrictTo('doctor', 'admin'), userController.getAllPatients);

// Doctor-specific routes
router.put('/doctor/availability', restrictTo('doctor'), userController.updateAvailability);

module.exports = router;
