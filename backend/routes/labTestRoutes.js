const express = require('express');
const router = express.Router();
const labTestController = require('../controllers/labTestController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(protect);

// Patient routes
router.post('/', restrictTo('patient'), labTestController.bookLabTest);
router.post('/:id/upload-report', restrictTo('patient'), upload.single('reportFile'), labTestController.uploadLabReport);
router.get('/my-tests', restrictTo('patient'), labTestController.getMyLabTests);

// Doctor routes
router.get('/pending-review', restrictTo('doctor'), labTestController.getPendingReviews);
router.put('/:id/review', restrictTo('doctor'), labTestController.reviewLabTest);

// Common routes
router.get('/:id', labTestController.getLabTestById);

// Admin routes
router.get('/all/list', restrictTo('admin'), labTestController.getAllLabTests);

module.exports = router;
