const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const labTestRoutes = require('./routes/labTestRoutes');
const labReportRoutes = require('./routes/labReportRoutes');
const chatRoutes = require('./routes/chatRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const newsRoutes = require('./routes/newsRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const medicineReminderRoutes = require('./routes/medicineReminderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const availabilityRoutes = require('./routes/availability');
const medicalHistoryRoutes = require('./routes/medicalHistoryRoutes');
const videoCallRoutes = require('./routes/videoCallRoutes');
const doctorPatientRecordRoutes = require('./routes/doctorPatientRecordRoutes');
const adminMedicalRoutes = require('./routes/adminMedicalRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io for real-time features
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Serve static files (uploads) with proper MIME types
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.webm')) {
      res.setHeader('Content-Type', 'audio/webm');
    } else if (filePath.endsWith('.ogg')) {
      res.setHeader('Content-Type', 'audio/ogg');
    } else if (filePath.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    } else if (filePath.endsWith('.wav')) {
      res.setHeader('Content-Type', 'audio/wav');
    }
  }
}));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);

  // Join room based on user role/id
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their room (Socket: ${socket.id})`);
    console.log(`📋 Socket ${socket.id} is now in rooms:`, Array.from(socket.rooms));
  });

  // ============ CHAT SOCKET EVENTS ============
  
  // Join a specific chat room
  socket.on('join-room', (roomId) => {
    socket.join(`chat-${roomId}`);
    console.log(`Socket ${socket.id} joined chat room: ${roomId}`);
  });

  // Leave a chat room
  socket.on('leave-room', (roomId) => {
    socket.leave(`chat-${roomId}`);
    console.log(`Socket ${socket.id} left chat room: ${roomId}`);
  });

  // Send message (real-time broadcast)
  socket.on('send-message', (data) => {
    const { roomId, message } = data;
    // Broadcast to all users in the room except sender
    socket.to(`chat-${roomId}`).emit('new-message', message);
    console.log(`Message sent to room ${roomId}`);
  });

  // Typing indicator - start
  socket.on('typing-start', (data) => {
    const { roomId, userId, userName } = data;
    socket.to(`chat-${roomId}`).emit('user-typing', {
      userId,
      userName,
      roomId
    });
  });

  // Typing indicator - stop
  socket.on('typing-stop', (data) => {
    const { roomId, userId } = data;
    socket.to(`chat-${roomId}`).emit('user-stopped-typing', {
      userId,
      roomId
    });
  });

  // Voice recording indicator - start
  socket.on('recording-start', (data) => {
    const { roomId, userId, userName } = data;
    socket.to(`chat-${roomId}`).emit('user-recording', {
      userId,
      userName,
      roomId
    });
  });

  // Voice recording indicator - stop
  socket.on('recording-stop', (data) => {
    const { roomId, userId } = data;
    socket.to(`chat-${roomId}`).emit('user-stopped-recording', {
      userId,
      roomId
    });
  });

  // Message read receipt
  socket.on('message-read', (data) => {
    const { roomId, messageId, userId } = data;
    socket.to(`chat-${roomId}`).emit('message-read-update', {
      messageId,
      userId,
      readAt: new Date()
    });
  });

  // Voice message played
  socket.on('voice-message-played', (data) => {
    const { roomId, messageId, userId } = data;
    socket.to(`chat-${roomId}`).emit('voice-message-played-update', {
      messageId,
      userId,
      playedAt: new Date()
    });
  });

  // User online status
  socket.on('user-online', async (userId) => {
    const UserStatus = require('./models/UserStatus');
    try {
      await UserStatus.updateStatus(userId, 'online', socket.id);
      // Broadcast to all connected clients
      io.emit('user-status-change', {
        userId,
        status: 'online',
        lastSeen: new Date()
      });
      console.log(`User ${userId} is now online`);
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  });

  // User away status
  socket.on('user-away', async (userId) => {
    const UserStatus = require('./models/UserStatus');
    try {
      await UserStatus.updateStatus(userId, 'away', socket.id);
      io.emit('user-status-change', {
        userId,
        status: 'away',
        lastSeen: new Date()
      });
      console.log(`User ${userId} is now away`);
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  });

  // ============ VIDEO CALL SOCKET EVENTS ============
  
  // Initiate video call
  socket.on('initiate-video-call', (data) => {
    const { callerId, callerName, callerRole, receiverId, appointmentId, channelName } = data;
    console.log(`📞 Video call initiated by ${callerName} (${callerId}) to user ${receiverId}`);
    console.log(`📡 Emitting to room: ${receiverId}`);
    
    // Send incoming call notification to receiver's room
    io.to(receiverId).emit('incoming-video-call', {
      callerId,
      callerName,
      callerRole,
      appointmentId,
      channelName,
      timestamp: new Date()
    });
    
    // Also broadcast to all sockets (for debugging)
    console.log(`📢 Broadcasting incoming call event`);
  });

  // Accept video call
  socket.on('accept-video-call', (data) => {
    const { callerId, receiverId, receiverName, appointmentId } = data;
    console.log(`✓ Video call accepted by ${receiverName}`);
    
    // Notify caller that call was accepted
    io.to(callerId).emit('call-accepted', {
      receiverId,
      receiverName,
      appointmentId,
      timestamp: new Date()
    });
  });

  // Reject video call
  socket.on('reject-video-call', (data) => {
    const { callerId, receiverId, receiverName, reason } = data;
    console.log(`✗ Video call rejected by ${receiverName}`);
    
    // Notify caller that call was rejected
    io.to(callerId).emit('call-rejected', {
      receiverId,
      receiverName,
      reason: reason || 'Call declined',
      timestamp: new Date()
    });
  });

  // End video call
  socket.on('end-video-call', (data) => {
    const { callerId, receiverId, appointmentId } = data;
    console.log(`📵 Video call ended for appointment ${appointmentId}`);
    
    // Notify both parties
    io.to(callerId).emit('call-ended', { appointmentId });
    io.to(receiverId).emit('call-ended', { appointmentId });
  });

  // User offline (on disconnect)
  socket.on('disconnect', async () => {
    console.log('🔌 Client disconnected:', socket.id);
    
    // Find user by socket ID and set offline
    const UserStatus = require('./models/UserStatus');
    try {
      const userStatus = await UserStatus.findOne({ socketId: socket.id });
      if (userStatus) {
        await UserStatus.setOffline(userStatus.userId);
        io.emit('user-status-change', {
          userId: userStatus.userId,
          status: 'offline',
          lastSeen: new Date()
        });
        console.log(`User ${userStatus.userId} went offline`);
      }
    } catch (error) {
      console.error('Error handling disconnect:', error);
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab-tests', labTestRoutes);
app.use('/api/lab-reports', labReportRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/reminders', medicineReminderRoutes); // Medicine reminder routes with push notifications
app.use('/api/admin', adminRoutes);
app.use('/api/doctor', availabilityRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);
app.use('/api/doctor-records', doctorPatientRecordRoutes);
app.use('/api/admin/medical', adminMedicalRoutes);
app.use('/api/video-calls', videoCallRoutes);


// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'success',
    message: 'MediConnect API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Error handling middleware
app.use(errorHandler);

// Import schedulers
const { startAllSchedulers } = require('./services/reminderScheduler');
const { scheduleNewsRefresh } = require('./services/newsScheduler');

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  
  // Start medicine reminder schedulers
  startAllSchedulers();
  
  // Start news refresh scheduler
  scheduleNewsRefresh();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  server.close(() => process.exit(1));
});

// Export io instance for use in controllers
module.exports = { io };
