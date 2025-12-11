const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Patient routes
router.post('/', restrictTo('patient'), feedbackController.createFeedback);
router.get('/my-feedback', restrictTo('patient'), feedbackController.getMyFeedback);

// Doctor routes
router.get('/doctor/my-reviews', restrictTo('doctor'), feedbackController.getDoctorReviews);
router.post('/:id/respond', restrictTo('doctor'), feedbackController.respondToFeedback);

// Public routes (authenticated users)
router.get('/doctor/:doctorId', feedbackController.getDoctorFeedback);

// Admin routes
router.get('/all/list', restrictTo('admin'), feedbackController.getAllFeedback);
router.delete('/:id', restrictTo('admin'), feedbackController.deleteFeedback);

module.exports = router;
