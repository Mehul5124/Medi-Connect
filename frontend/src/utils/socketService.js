import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(userId) {
    if (!this.socket) {
      this.socket = io('http://localhost:5000', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      });

      this.socket.on('connect', () => {
        console.log('✅ Socket connected:', this.socket.id);
        if (userId) {
          this.socket.emit('join', userId);
        }
      });

      this.socket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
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

  // Join a chat room
  joinChatRoom(roomId) {
    if (this.socket) {
      console.log('Joining chat room:', roomId);
      this.socket.emit('join-room', roomId);
    }
  }

  // Leave a chat room
  leaveChatRoom(roomId) {
    if (this.socket) {
      console.log('Leaving chat room:', roomId);
      this.socket.emit('leave-room', roomId);
    }
  }

  // Send a message
  sendMessage(roomId, message) {
    if (this.socket) {
      console.log('Sending message via socket:', { roomId, message });
      this.socket.emit('send-message', { roomId, message });
    }
  }

  // Typing indicators
  startTyping(roomId, userId, userName) {
    if (this.socket) {
      this.socket.emit('typing-start', { roomId, userId, userName });
    }
  }

  stopTyping(roomId, userId) {
    if (this.socket) {
      this.socket.emit('typing-stop', { roomId, userId });
    }
  }

  // Recording indicators
  startRecording(roomId, userId, userName) {
    if (this.socket) {
      this.socket.emit('recording-start', { roomId, userId, userName });
    }
  }

  stopRecording(roomId, userId) {
    if (this.socket) {
      this.socket.emit('recording-stop', { roomId, userId });
    }
  }

  // User status
  setOnline(userId) {
    if (this.socket) {
      this.socket.emit('user-online', userId);
    }
  }

  setOffline(userId) {
    if (this.socket) {
      this.socket.emit('user-offline', userId);
    }
  }

  setAway(userId) {
    if (this.socket) {
      this.socket.emit('user-away', userId);
    }
  }

  // Message read status
  markMessageRead(roomId, messageId, userId) {
    if (this.socket) {
      this.socket.emit('message-read', { roomId, messageId, userId });
    }
  }

  // Voice message played status
  markVoicePlayed(roomId, messageId, userId) {
    if (this.socket) {
      this.socket.emit('voice-message-played', { roomId, messageId, userId });
    }
  }

  // Event listener helper
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

const socketService = new SocketService();
export default socketService;
