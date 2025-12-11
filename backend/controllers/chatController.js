const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { sendNotification } = require('../utils/notificationHelper');
const path = require('path');
const fs = require('fs');

// Get all chat rooms for current user
exports.getChatRooms = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const chatRooms = await ChatRoom.find({
      'participants.userId': userId,
      isActive: true,
      isDeleted: false  // Exclude soft-deleted chats for regular users
    })
    .sort({ updatedAt: -1 })
    .lean();

    // Format response with other participant info
    const formattedRooms = chatRooms.map(room => {
      const currentUser = room.participants.find(p => p.userId.toString() === userId.toString());
      const otherParticipant = room.participants.find(p => p.userId.toString() !== userId.toString());
      
      return {
        ...room,
        unreadCount: currentUser?.unreadCount || 0,
        otherParticipant: otherParticipant || null
      };
    });

    res.json({
      success: true,
      chatRooms: formattedRooms
    });
  } catch (error) {
    console.error('Get chat rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat rooms'
    });
  }
};

// Get or create chat room
exports.getOrCreateChatRoom = async (req, res) => {
  try {
    const { otherUserId } = req.body;
    const currentUserId = req.user._id;

    // Validate the other user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check access permissions (patient-doctor chat rules)
    if (req.user.role === 'patient' && otherUser.role === 'doctor') {
      // Patient can only chat with doctors they have appointments with
      const hasAppointment = await Appointment.findOne({
        patient: currentUserId,
        doctor: otherUserId,
        status: { $in: ['pending', 'accepted', 'completed'] }
      });

      if (!hasAppointment) {
        return res.status(403).json({
          success: false,
          message: 'You can only chat with doctors you have appointments with'
        });
      }
    }

    // Check if an active chat room already exists (ignore soft-deleted rooms)
    let chatRoom = await ChatRoom.findOne({
      type: { $in: ['patient-doctor', 'doctor-doctor'] },
      'participants.userId': { $all: [currentUserId, otherUserId] },
      isDeleted: false
    });

    // If a soft-deleted room exists, intentionally create a new one
    // so the user sees a fresh conversation after deletion.
    if (!chatRoom) {
      const softDeleted = await ChatRoom.findOne({
        type: { $in: ['patient-doctor', 'doctor-doctor'] },
        'participants.userId': { $all: [currentUserId, otherUserId] },
        isDeleted: true
      });

      if (softDeleted) {
        console.log('Found soft-deleted chat room between users - creating a new room instead of reusing deleted one.');
      }
    }

    // Create new chat room if doesn't exist
    if (!chatRoom) {
      const chatType = (req.user.role === 'doctor' && otherUser.role === 'doctor') 
        ? 'doctor-doctor' 
        : 'patient-doctor';

      chatRoom = await ChatRoom.create({
        type: chatType,
        participants: [
          {
            userId: currentUserId,
            role: req.user.role,
            name: `${req.user.firstName} ${req.user.lastName}`,
            avatar: req.user.profileImage || null
          },
          {
            userId: otherUserId,
            role: otherUser.role,
            name: `${otherUser.firstName} ${otherUser.lastName}`,
            avatar: otherUser.profileImage || null
          }
        ]
      });
    }

    // Format the response to include otherParticipant
    const chatRoomObj = chatRoom.toObject ? chatRoom.toObject() : chatRoom;
    const currentUser = chatRoomObj.participants.find(p => p.userId.toString() === currentUserId.toString());
    const otherParticipant = chatRoomObj.participants.find(p => p.userId.toString() !== currentUserId.toString());
    
    res.json({
      success: true,
      chatRoom: {
        ...chatRoomObj,
        unreadCount: currentUser?.unreadCount || 0,
        otherParticipant: otherParticipant || null
      }
    });
  } catch (error) {
    console.error('Get or create chat room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get or create chat room'
    });
  }
};

// Get messages for a chat room
exports.getMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 30 } = req.query;
    const userId = req.user._id;

    // Verify user is participant in this room
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get messages with pagination (newest first, then reverse)
    const messages = await Message.find({
      roomId,
      isDeleted: false
    })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .lean();

    // Reverse to show oldest first
    messages.reverse();

    const total = await Message.countDocuments({ roomId, isDeleted: false });

    res.json({
      success: true,
      messages,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalMessages: total,
        hasMore: page * limit < total
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages'
    });
  }
};

// Get a single chat room by ID
exports.getChatRoomById = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;

    const chatRoom = await ChatRoom.findById(roomId).lean();
    if (!chatRoom) {
      return res.status(404).json({ success: false, message: 'Chat room not found' });
    }

    // Ensure the requesting user is a participant
    const isParticipant = chatRoom.participants.some(p => p.userId.toString() === userId.toString());
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Attach unreadCount for current user if available
    const currentUser = chatRoom.participants.find(p => p.userId.toString() === userId.toString());
    const otherParticipant = chatRoom.participants.find(p => p.userId.toString() !== userId.toString()) || null;

    const formatted = {
      ...chatRoom,
      unreadCount: currentUser?.unreadCount || 0,
      otherParticipant
    };

    res.json({ success: true, chatRoom: formatted });
  } catch (error) {
    console.error('Get chat room by id error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch chat room' });
  }
};

// Send text message
exports.sendMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    // Verify chat room and access
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Create message
    const message = await Message.create({
      roomId,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      senderRole: req.user.role,
      content,
      type: 'text'
    });

    // Update chat room last message
    chatRoom.lastMessage = {
      content,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      type: 'text',
      timestamp: message.createdAt
    };

    // Increment unread count for other participants
    chatRoom.participants.forEach(participant => {
      if (participant.userId.toString() !== userId.toString()) {
        participant.unreadCount += 1;
      }
    });

    await chatRoom.save();

    // Send notification to other participants
    const otherParticipants = chatRoom.participants.filter(
      p => p.userId.toString() !== userId.toString()
    );

    otherParticipants.forEach(participant => {
      sendNotification(
        participant.userId,
        'message_received',
        {
          senderName: `${req.user.firstName} ${req.user.lastName}`,
          preview: content.substring(0, 50)
        },
        userId,
        message._id
      );
    });

    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
};

// Upload file
exports.uploadFile = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Verify chat room and access
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Determine message type based on file
    let messageType = 'file';
    if (file.mimetype.startsWith('image/')) {
      messageType = 'image';
    }

    // Create message with attachment
    const message = await Message.create({
      roomId,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      senderRole: req.user.role,
      type: messageType,
      content: file.originalname,
      attachments: [{
        fileName: file.originalname,
        fileUrl: `/uploads/chat-files/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size
      }]
    });

    // Update chat room last message
    const contentPreview = messageType === 'image' ? '📷 Photo' : `📎 ${file.originalname}`;
    chatRoom.lastMessage = {
      content: contentPreview,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      type: messageType,
      timestamp: message.createdAt
    };

    // Increment unread count for other participants
    chatRoom.participants.forEach(participant => {
      if (participant.userId.toString() !== userId.toString()) {
        participant.unreadCount += 1;
      }
    });

    await chatRoom.save();

    // Send notification
    const otherParticipants = chatRoom.participants.filter(
      p => p.userId.toString() !== userId.toString()
    );

    otherParticipants.forEach(participant => {
      sendNotification(
        participant.userId,
        'message_received',
        {
          senderName: `${req.user.firstName} ${req.user.lastName}`,
          preview: contentPreview
        },
        userId,
        message._id
      );
    });

    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file'
    });
  }
};

// Upload voice message
exports.uploadVoiceMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    const file = req.file;
    const { duration, waveformData } = req.body;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No audio file uploaded'
      });
    }

    // Verify chat room and access
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Parse waveform data if provided
    let parsedWaveform = [];
    if (waveformData) {
      try {
        parsedWaveform = JSON.parse(waveformData);
      } catch (e) {
        console.log('Failed to parse waveform data');
      }
    }

    // Create voice message
    const message = await Message.create({
      roomId,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      senderRole: req.user.role,
      type: 'voice',
      voiceMessage: {
        fileUrl: `/uploads/voice-messages/${file.filename}`,
        duration: parseFloat(duration) || 0,
        waveformData: parsedWaveform,
        format: path.extname(file.originalname).substring(1),
        fileSize: file.size
      }
    });

    // Update chat room last message
    const durationText = duration ? `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, '0')}` : '0:00';
    chatRoom.lastMessage = {
      content: `🎤 Voice message (${durationText})`,
      sender: userId,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      type: 'voice',
      timestamp: message.createdAt
    };

    // Increment unread count for other participants
    chatRoom.participants.forEach(participant => {
      if (participant.userId.toString() !== userId.toString()) {
        participant.unreadCount += 1;
      }
    });

    await chatRoom.save();

    // Send notification
    const otherParticipants = chatRoom.participants.filter(
      p => p.userId.toString() !== userId.toString()
    );

    otherParticipants.forEach(participant => {
      sendNotification(
        participant.userId,
        'message_received',
        {
          senderName: `${req.user.firstName} ${req.user.lastName}`,
          preview: `🎤 Voice message (${durationText})`
        },
        userId,
        message._id
      );
    });

    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Upload voice message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload voice message'
    });
  }
};

// Mark messages as read
exports.markAsRead = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;

    // Verify chat room and access
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Mark all unread messages as read
    await Message.updateMany(
      {
        roomId,
        sender: { $ne: userId },
        'readBy.userId': { $ne: userId }
      },
      {
        $push: {
          readBy: {
            userId,
            readAt: new Date()
          }
        },
        $set: { isRead: true }
      }
    );

    // Reset unread count for current user
    await chatRoom.resetUnreadCount(userId);

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read'
    });
  }
};

// Mark voice message as played
exports.markVoicePlayed = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    if (message.type !== 'voice') {
      return res.status(400).json({
        success: false,
        message: 'Not a voice message'
      });
    }

    await message.markAsPlayed(userId);

    res.json({
      success: true,
      message: 'Voice message marked as played'
    });
  } catch (error) {
    console.error('Mark voice played error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark voice message as played'
    });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Only sender can delete their message
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }

    // Soft delete
    message.isDeleted = true;
    message.deletedAt = new Date();
    message.deletedBy = userId;
    await message.save();

    res.json({
      success: true,
      message: 'Message deleted'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete message'
    });
  }
};

// Search messages
exports.searchMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { query } = req.query;
    const userId = req.user._id;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    // Verify access
    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Search messages
    const messages = await Message.find({
      roomId,
      isDeleted: false,
      content: { $regex: query, $options: 'i' }
    })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('Search messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search messages'
    });
  }
};

// Download file (with authentication)
exports.downloadFile = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Verify user is participant
    const chatRoom = await ChatRoom.findById(message.roomId);
    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get file path
    let filePath;
    if (message.type === 'voice' && message.voiceMessage) {
      filePath = path.join(__dirname, '..', message.voiceMessage.fileUrl);
    } else if (message.attachments && message.attachments.length > 0) {
      filePath = path.join(__dirname, '..', message.attachments[0].fileUrl);
    } else {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Send file
    res.download(filePath);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file'
    });
  }
};

// Delete entire chat room
exports.deleteChatRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;

    const chatRoom = await ChatRoom.findById(roomId);
    if (!chatRoom) {
      return res.status(404).json({
        success: false,
        message: 'Chat room not found'
      });
    }

    // Verify user is a participant
    const isParticipant = chatRoom.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // SOFT DELETE: Mark as deleted instead of actually deleting
    // This preserves chat history for admin/security purposes
    chatRoom.isDeleted = true;
    chatRoom.deletedBy = userId;
    chatRoom.deletedAt = new Date();
    chatRoom.deletionReason = 'User requested deletion';
    await chatRoom.save();

    // Also soft delete all messages (don't actually remove from database)
    await Message.updateMany(
      { roomId: roomId },
      { 
        $set: { 
          isDeleted: true,
          deletedBy: userId,
          deletedAt: new Date()
        }
      }
    );

    res.json({
      success: true,
      message: 'Chat room deleted successfully'
    });
  } catch (error) {
    console.error('Delete chat room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete chat room'
    });
  }
};

// Edit message
exports.editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Verify user is the sender
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages'
      });
    }

    // Only allow editing text messages
    if (message.type !== 'text') {
      return res.status(400).json({
        success: false,
        message: 'Only text messages can be edited'
      });
    }

    // Update message
    message.content = content;
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    // Update last message in chat room if this was the last message
    const chatRoom = await ChatRoom.findById(message.chatRoom);
    if (chatRoom && chatRoom.lastMessage && 
        chatRoom.lastMessage.sender.toString() === message.sender.toString() &&
        chatRoom.lastMessage.timestamp.getTime() === message.createdAt.getTime()) {
      chatRoom.lastMessage.content = content;
      await chatRoom.save();
    }

    res.json({
      success: true,
      message: message
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to edit message'
    });
  }
};

// ============ ADMIN FUNCTIONS ============

// Get all chat rooms for admin (including deleted)
exports.getAllChatRoomsAdmin = async (req, res) => {
  try {
    const { includeDeleted, search, page = 1, limit = 20 } = req.query;
    
    // Build query
    const query = {};
    if (includeDeleted !== 'true') {
      query.isDeleted = false;
    }

    // Search by participant name
    if (search) {
      query['participants.name'] = { $regex: search, $options: 'i' };
    }

    const chatRooms = await ChatRoom.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await ChatRoom.countDocuments(query);

    res.json({
      success: true,
      chatRooms,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all chat rooms admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat rooms'
    });
  }
};

// Get all messages for a specific chat room (admin)
exports.getChatMessagesAdmin = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const messages = await Message.find({ roomId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments({ roomId });

    res.json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get chat messages admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages'
    });
  }
};

// Get deleted chats statistics
exports.getDeletedChatsStats = async (req, res) => {
  try {
    const totalDeleted = await ChatRoom.countDocuments({ isDeleted: true });
    const deletedToday = await ChatRoom.countDocuments({
      isDeleted: true,
      deletedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
    });

    const recentlyDeleted = await ChatRoom.find({ isDeleted: true })
      .sort({ deletedAt: -1 })
      .limit(10)
      .populate('deletedBy', 'firstName lastName email role')
      .lean();

    res.json({
      success: true,
      stats: {
        totalDeleted,
        deletedToday,
        recentlyDeleted
      }
    });
  } catch (error) {
    console.error('Get deleted chats stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
};
