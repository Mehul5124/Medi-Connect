const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatRoom',
    required: true,
    index: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  senderRole: {
    type: String,
    enum: ['patient', 'doctor'],
    required: true
  },
  content: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['text', 'file', 'image', 'voice', 'system'],
    default: 'text',
    required: true
  },
  // For voice messages
  voiceMessage: {
    fileUrl: String,
    duration: Number, // in seconds
    waveformData: [Number], // Array of amplitude values for visualization
    format: String, // 'webm', 'ogg', 'mp3'
    fileSize: Number,
    isPlayed: {
      type: Boolean,
      default: false
    },
    playedBy: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      playedAt: Date
    }]
  },
  // For files and images
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileType: String, // MIME type
    fileSize: Number,
    thumbnailUrl: String, // For images
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Read receipts
  isRead: {
    type: Boolean,
    default: false
  },
  readBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: Date
  }],
  // Soft delete
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Edit tracking
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date
}, {
  timestamps: true
});

// Indexes for performance
messageSchema.index({ roomId: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ roomId: 1, isRead: 1 });

// Method to mark message as read
messageSchema.methods.markAsRead = async function(userId) {
  if (!this.readBy.find(r => r.userId.toString() === userId.toString())) {
    this.readBy.push({
      userId,
      readAt: new Date()
    });
    this.isRead = true;
    await this.save();
  }
};

// Method to mark voice message as played
messageSchema.methods.markAsPlayed = async function(userId) {
  if (this.type === 'voice' && this.voiceMessage) {
    if (!this.voiceMessage.playedBy.find(p => p.userId.toString() === userId.toString())) {
      this.voiceMessage.playedBy.push({
        userId,
        playedAt: new Date()
      });
      this.voiceMessage.isPlayed = true;
      await this.save();
    }
  }
};

module.exports = mongoose.model('Message', messageSchema);
