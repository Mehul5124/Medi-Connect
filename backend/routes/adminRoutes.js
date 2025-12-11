const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require admin authentication
router.use(protect);
router.use(restrictTo('admin'));

// Dashboard stats
router.get('/dashboard-stats', adminController.getDashboardStats);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Doctor approval
router.get('/doctors/pending-approval', adminController.getPendingDoctors);
router.patch('/doctors/:id/approve', adminController.approveDoctor);
router.patch('/doctors/:id/reject', adminController.rejectDoctor);

// Appointment oversight
router.get('/appointments/overview', adminController.getAppointmentsOverview);

// System logs
router.get('/logs', adminController.getSystemLogs);

// Analytics
router.get('/analytics/revenue', adminController.getRevenueAnalytics);
router.get('/analytics/users', adminController.getUserAnalytics);

module.exports = router;
