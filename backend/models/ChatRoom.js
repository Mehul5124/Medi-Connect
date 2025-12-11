const mongoose = require('mongoose');

const chatRoomSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['patient-doctor', 'doctor-doctor', 'group'],
    required: true
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['patient', 'doctor'],
      required: true
    },
    name: String,
    avatar: String,
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastSeen: Date,
    unreadCount: {
      type: Number,
      default: 0
    }
  }],
  lastMessage: {
    content: String,
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    senderName: String,
    type: {
      type: String,
      enum: ['text', 'file', 'image', 'voice', 'system']
    },
    timestamp: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Soft delete tracking
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deletedAt: Date,
  deletionReason: String
}, {
  timestamps: true
});

// Index for faster queries
chatRoomSchema.index({ 'participants.userId': 1 });
chatRoomSchema.index({ updatedAt: -1 });
chatRoomSchema.index({ type: 1, 'participants.userId': 1 });

// Method to get other participant's info (for 1-on-1 chats)
chatRoomSchema.methods.getOtherParticipant = function(userId) {
  return this.participants.find(p => p.userId.toString() !== userId.toString());
};

// Method to increment unread count for a user
chatRoomSchema.methods.incrementUnreadCount = async function(userId) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  if (participant) {
    participant.unreadCount += 1;
    await this.save();
  }
};

// Method to reset unread count for a user
chatRoomSchema.methods.resetUnreadCount = async function(userId) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  if (participant) {
    participant.unreadCount = 0;
    await this.save();
  }
};

module.exports = mongoose.model('ChatRoom', chatRoomSchema);
