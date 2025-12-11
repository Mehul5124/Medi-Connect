const express = require('express');
const router = express.Router();
const symptomController = require('../controllers/symptomController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);
router.use(restrictTo('patient'));

// Check symptoms
router.post('/check', symptomController.checkSymptoms);

// Get symptom history
router.get('/history', symptomController.getSymptomHistory);

module.exports = router;
