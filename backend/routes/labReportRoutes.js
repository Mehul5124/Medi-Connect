const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  uploadLabReport,
  getMyLabReports,
  getDoctorLabReports,
  getLabReportById,
  reviewLabReport,
  getTestTrends,
  deleteLabReport,
  downloadReportFile
} = require('../controllers/labReportController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/lab-reports';
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'lab-report-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter - only accept PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 5 // Maximum 5 files
  }
});

// Patient routes
router.post(
  '/',
  protect,
  restrictTo('patient'),
  upload.array('reportFiles', 5),
  uploadLabReport
);

router.get(
  '/my-reports',
  protect,
  restrictTo('patient'),
  getMyLabReports
);

// Doctor routes
router.get(
  '/doctor/reports',
  protect,
  restrictTo('doctor'),
  getDoctorLabReports
);

router.put(
  '/:id/review',
  protect,
  restrictTo('doctor'),
  reviewLabReport
);

// Shared routes (Patient/Doctor)
router.get(
  '/trends',
  protect,
  restrictTo('patient', 'doctor'),
  getTestTrends
);

router.get(
  '/:id',
  protect,
  restrictTo('patient', 'doctor', 'admin'),
  getLabReportById
);

router.get(
  '/:id/download/:fileIndex',
  protect,
  restrictTo('patient', 'doctor', 'admin'),
  downloadReportFile
);

router.delete(
  '/:id',
  protect,
  restrictTo('patient'),
  deleteLabReport
);

module.exports = router;
