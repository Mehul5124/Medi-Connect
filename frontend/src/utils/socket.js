import io from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(userId) {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      this.socket.on('connect', () => {
        console.log('Socket connected');
        if (userId) {
          this.socket.emit('join', userId);
        }
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  off(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  // ============ CHAT-SPECIFIC METHODS ============

  // Join a chat room
  joinChatRoom(roomId) {
    this.emit('join-room', roomId);
  }

  // Leave a chat room
  leaveChatRoom(roomId) {
    this.emit('leave-room', roomId);
  }

  // Send a message
  sendMessage(roomId, message) {
    this.emit('send-message', { roomId, message });
  }

  // Typing indicators
  startTyping(roomId, userId, userName) {
    this.emit('typing-start', { roomId, userId, userName });
  }

  stopTyping(roomId, userId) {
    this.emit('typing-stop', { roomId, userId });
  }

  // Recording indicators
  startRecording(roomId, userId, userName) {
    this.emit('recording-start', { roomId, userId, userName });
  }

  stopRecording(roomId, userId) {
    this.emit('recording-stop', { roomId, userId });
  }

  // User status
  setOnline(userId) {
    this.emit('user-online', userId);
  }

  setAway(userId) {
    this.emit('user-away', userId);
  }

  // Read receipts
  markMessageRead(roomId, messageId, userId) {
    this.emit('message-read', { roomId, messageId, userId });
  }

  // Voice message played
  markVoicePlayed(roomId, messageId, userId) {
    this.emit('voice-message-played', { roomId, messageId, userId });
  }
}

export default new SocketService();
