const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);
router.use(restrictTo('patient'));

// CRUD operations
router.post('/', reminderController.createReminder);
router.get('/', reminderController.getMyReminders);
router.get('/:id', reminderController.getReminderById);
router.put('/:id', reminderController.updateReminder);
router.delete('/:id', reminderController.deleteReminder);

// Mark reminder as completed
router.patch('/:id/complete', reminderController.markAsCompleted);

// Snooze reminder
router.patch('/:id/snooze', reminderController.snoozeReminder);

module.exports = router;
