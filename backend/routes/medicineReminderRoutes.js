const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/medicineReminderController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Reminder CRUD
router.post('/', reminderController.createReminder);
router.get('/', reminderController.getReminders);
router.get('/:id', reminderController.getReminder);
router.put('/:id', reminderController.updateReminder);
router.delete('/:id', reminderController.deleteReminder);

// Mark as taken
router.post('/:id/taken', reminderController.markAsTaken);

// History
router.get('/:id/history', reminderController.getHistory);

// Refill alerts
router.get('/alerts/refill', reminderController.getRefillAlerts);

// Push notifications
router.post('/push/subscribe', reminderController.subscribePush);
router.post('/push/unsubscribe', reminderController.unsubscribePush);

module.exports = router;
