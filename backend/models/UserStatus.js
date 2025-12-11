const mongoose = require('mongoose');

const userStatusSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'away'],
    default: 'offline'
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  socketId: String, // Current socket connection ID
  lastHeartbeat: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
userStatusSchema.index({ status: 1 });
userStatusSchema.index({ lastSeen: -1 });

// Method to update status
userStatusSchema.statics.updateStatus = async function(userId, status, socketId = null) {
  const update = {
    status,
    lastSeen: new Date(),
    lastHeartbeat: new Date()
  };
  
  if (socketId) {
    update.socketId = socketId;
  }
  
  return await this.findOneAndUpdate(
    { userId },
    update,
    { upsert: true, new: true }
  );
};

// Method to set user offline
userStatusSchema.statics.setOffline = async function(userId) {
  return await this.findOneAndUpdate(
    { userId },
    {
      status: 'offline',
      lastSeen: new Date(),
      socketId: null
    },
    { new: true }
  );
};

// Method to check if user is online
userStatusSchema.statics.isUserOnline = async function(userId) {
  const userStatus = await this.findOne({ userId });
  return userStatus && userStatus.status === 'online';
};

// Method to get online users list
userStatusSchema.statics.getOnlineUsers = async function() {
  return await this.find({ status: 'online' }).populate('userId', 'firstName lastName role');
};

module.exports = mongoose.model('UserStatus', userStatusSchema);
