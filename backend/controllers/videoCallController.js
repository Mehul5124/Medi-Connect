const VideoCall = require('../models/VideoCall');
const Appointment = require('../models/Appointment');
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

// Generate Agora token
const generateAgoraToken = (channelName, uid, role = RtcRole.PUBLISHER) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  const expirationTimeInSeconds = 3600; // 1 hour
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  return RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    role,
    privilegeExpiredTs
  );
};

// Create video call session
exports.createVideoCall = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const userId = req.user.id;

    // Find appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate('doctor patient');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Verify user is part of appointment
    if (appointment.doctor._id.toString() !== userId && 
        appointment.patient._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Check if appointment is accepted
    if (appointment.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Video call can only be started for accepted appointments'
      });
    }

    // Check if video call already exists
    let videoCall = await VideoCall.findOne({ 
      appointment: appointmentId,
      status: { $in: ['scheduled', 'ongoing'] }
    });

    const channelName = videoCall?.channelName || `call_${appointmentId}_${Date.now()}`;
    const uid = userId === appointment.doctor._id.toString() ? 1 : 2;
    const token = generateAgoraToken(channelName, uid);

    if (videoCall) {
      // Generate new token for existing call
      return res.status(200).json({
        success: true,
        message: 'Video call session exists',
        data: {
          videoCall,
          token,
          channelName: videoCall.channelName,
          appId: process.env.AGORA_APP_ID,
          uid,
          caller: userId === appointment.doctor._id.toString() ? appointment.doctor : appointment.patient,
          receiver: userId === appointment.doctor._id.toString() ? appointment.patient : appointment.doctor
        }
      });
    }

    // Create new video call
    videoCall = await VideoCall.create({
      appointment: appointmentId,
      doctor: appointment.doctor._id,
      patient: appointment.patient._id,
      channelName,
      token,
      status: 'scheduled'
    });

    res.status(201).json({
      success: true,
      message: 'Video call session created',
      data: {
        videoCall,
        token,
        channelName,
        appId: process.env.AGORA_APP_ID,
        uid,
        caller: userId === appointment.doctor._id.toString() ? appointment.doctor : appointment.patient,
        receiver: userId === appointment.doctor._id.toString() ? appointment.patient : appointment.doctor
      }
    });
  } catch (error) {
    console.error('Create video call error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating video call session',
      error: error.message
    });
  }
};

// Join video call
exports.joinVideoCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user.id;

    const videoCall = await VideoCall.findById(callId)
      .populate('doctor patient appointment');

    if (!videoCall) {
      return res.status(404).json({
        success: false,
        message: 'Video call not found'
      });
    }

    // Verify user is part of call
    if (videoCall.doctor._id.toString() !== userId && 
        videoCall.patient._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Update call status to ongoing if scheduled
    if (videoCall.status === 'scheduled') {
      videoCall.status = 'ongoing';
      videoCall.startTime = new Date();
    }

    // Add participant
    const existingParticipant = videoCall.participants.find(
      p => p.user.toString() === userId
    );

    if (!existingParticipant) {
      videoCall.participants.push({
        user: userId,
        joinedAt: new Date()
      });
    }

    await videoCall.save();

    // Generate token
    const uid = userId === videoCall.doctor._id.toString() ? 1 : 2;
    const token = generateAgoraToken(videoCall.channelName, uid);

    res.status(200).json({
      success: true,
      message: 'Joined video call',
      data: {
        videoCall,
        token,
        channelName: videoCall.channelName,
        appId: process.env.AGORA_APP_ID,
        uid
      }
    });
  } catch (error) {
    console.error('Join video call error:', error);
    res.status(500).json({
      success: false,
      message: 'Error joining video call',
      error: error.message
    });
  }
};

// End video call
exports.endVideoCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user.id;
    const { notes } = req.body;

    const videoCall = await VideoCall.findById(callId);

    if (!videoCall) {
      return res.status(404).json({
        success: false,
        message: 'Video call not found'
      });
    }

    // Verify user is part of call
    if (videoCall.doctor.toString() !== userId && 
        videoCall.patient.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Update participant left time
    const participant = videoCall.participants.find(
      p => p.user.toString() === userId && !p.leftAt
    );
    if (participant) {
      participant.leftAt = new Date();
    }

    // End call if both participants left or if call is being explicitly ended
    videoCall.status = 'completed';
    videoCall.endTime = new Date();
    if (notes) {
      videoCall.notes = notes;
    }

    await videoCall.save();

    res.status(200).json({
      success: true,
      message: 'Video call ended',
      data: videoCall
    });
  } catch (error) {
    console.error('End video call error:', error);
    res.status(500).json({
      success: false,
      message: 'Error ending video call',
      error: error.message
    });
  }
};

// Get call history
exports.getCallHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const query = userRole === 'doctor' 
      ? { doctor: userId }
      : { patient: userId };

    const calls = await VideoCall.find(query)
      .populate('doctor patient appointment')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: calls
    });
  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching call history',
      error: error.message
    });
  }
};

// Get call details
exports.getCallDetails = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.user.id;

    const videoCall = await VideoCall.findById(callId)
      .populate('doctor patient appointment');

    if (!videoCall) {
      return res.status(404).json({
        success: false,
        message: 'Video call not found'
      });
    }

    // Verify user is part of call
    if (videoCall.doctor._id.toString() !== userId && 
        videoCall.patient._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    res.status(200).json({
      success: true,
      data: videoCall
    });
  } catch (error) {
    console.error('Get call details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching call details',
      error: error.message
    });
  }
};

// Get token for appointment
exports.getTokenForAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.user.id;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Verify user is part of appointment
    if (appointment.doctor.toString() !== userId && 
        appointment.patient.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Find or create video call
    let videoCall = await VideoCall.findOne({ 
      appointment: appointmentId,
      status: { $in: ['scheduled', 'ongoing'] }
    });

    if (!videoCall) {
      const channelName = `call_${appointmentId}_${Date.now()}`;
      const uid = userId === appointment.doctor.toString() ? 1 : 2;
      const token = generateAgoraToken(channelName, uid);

      videoCall = await VideoCall.create({
        appointment: appointmentId,
        doctor: appointment.doctor,
        patient: appointment.patient,
        channelName,
        token,
        status: 'scheduled'
      });

      return res.status(201).json({
        success: true,
        data: {
          token,
          channelName,
          appId: process.env.AGORA_APP_ID,
          uid,
          videoCallId: videoCall._id
        }
      });
    }

    // Generate new token for existing call
    const uid = userId === appointment.doctor.toString() ? 1 : 2;
    const token = generateAgoraToken(videoCall.channelName, uid);

    res.status(200).json({
      success: true,
      data: {
        token,
        channelName: videoCall.channelName,
        appId: process.env.AGORA_APP_ID,
        uid,
        videoCallId: videoCall._id
      }
    });
  } catch (error) {
    console.error('Get token error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating token',
      error: error.message
    });
  }
};
