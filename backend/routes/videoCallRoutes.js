const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createVideoCall,
  joinVideoCall,
  endVideoCall,
  getCallHistory,
  getCallDetails,
  getTokenForAppointment
} = require('../controllers/videoCallController');

// All routes require authentication
router.use(protect);

// Create video call session
router.post('/create', createVideoCall);

// Get token for appointment
router.get('/token/:appointmentId', getTokenForAppointment);

// Join video call
router.post('/join/:callId', joinVideoCall);

// End video call
router.post('/end/:callId', endVideoCall);

// Get call history
router.get('/history', getCallHistory);

// Get call details
router.get('/:callId', getCallDetails);

module.exports = router;
