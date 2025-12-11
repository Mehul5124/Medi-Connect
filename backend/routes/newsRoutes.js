const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes (accessible to all users)
router.get('/', newsController.getAllNews);
router.get('/categories', newsController.getNewsCategories);
router.get('/:id', newsController.getNewsById);

// Protected routes (require authentication)
router.use(protect);

// Admin routes only
router.post('/', restrictTo('admin'), upload.single('image'), newsController.createNews);
router.put('/:id', restrictTo('admin'), upload.single('image'), newsController.updateNews);
router.delete('/:id', restrictTo('admin'), newsController.deleteNews);
router.patch('/:id/verify', restrictTo('admin'), newsController.verifyNews);
router.post('/refresh', restrictTo('admin'), newsController.refreshNews);

module.exports = router;
