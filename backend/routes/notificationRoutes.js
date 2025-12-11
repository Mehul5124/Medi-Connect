const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Get all notifications for current user
router.get('/', notificationController.getMyNotifications);

// Get unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Get VAPID public key
router.get('/vapid-public-key', notificationController.getVapidPublicKey);

// Subscribe to push notifications
router.post('/subscribe', notificationController.subscribe);

// Unsubscribe from push notifications
router.post('/unsubscribe', notificationController.unsubscribe);

// Mark notification as read
router.patch('/:id/read', notificationController.markAsRead);

// Mark all as read
router.patch('/mark-all-read', notificationController.markAllAsRead);

// Delete notification
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
