import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import socketService from '../utils/socket';
import * as chatApi from '../utils/chatApi';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [chatRooms, setChatRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState({});
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState({});
  const [recordingUsers, setRecordingUsers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load chat rooms
  const loadChatRooms = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Loading chat rooms...');
      const data = await chatApi.getChatRooms();
      console.log('Chat rooms loaded:', data);
      setChatRooms(data.chatRooms || []);
      setError(null);
    } catch (err) {
      console.error('Failed to load chat rooms:', err);
      setError('Failed to load chats');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load messages for a room
  const loadMessages = useCallback(async (roomId, page = 1) => {
    try {
      console.log('Loading messages for room:', roomId, 'page:', page);
      const data = await chatApi.getMessages(roomId, page);
      console.log('Messages loaded:', data.messages?.length, 'messages');
      setMessages(prev => ({
        ...prev,
        [roomId]: page === 1 ? data.messages : [...(prev[roomId] || []), ...data.messages]
      }));
      return data.pagination;
    } catch (err) {
      console.error('Failed to load messages:', err);
      throw err;
    }
  }, []);

  // Send a text message
  const sendTextMessage = useCallback(async (roomId, content) => {
    try {
      const data = await chatApi.sendMessage(roomId, content);
      
      // Add message to local state
      setMessages(prev => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), data.message]
      }));

      // Emit via socket for real-time delivery
      socketService.sendMessage(roomId, data.message);

      // Update chat room's last message
      setChatRooms(prev => prev.map(room => 
        room._id === roomId 
          ? { ...room, lastMessage: data.message, updatedAt: new Date() }
          : room
      ));

      return data.message;
    } catch (err) {
      console.error('Failed to send message:', err);
      throw err;
    }
  }, []);

  // Upload file
  const sendFileMessage = useCallback(async (roomId, file, onProgress) => {
    try {
      const data = await chatApi.uploadFile(roomId, file, onProgress);
      
      setMessages(prev => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), data.message]
      }));

      socketService.sendMessage(roomId, data.message);

      setChatRooms(prev => prev.map(room => 
        room._id === roomId 
          ? { ...room, lastMessage: data.message, updatedAt: new Date() }
          : room
      ));

      return data.message;
    } catch (err) {
      console.error('Failed to send file:', err);
      throw err;
    }
  }, []);

  // Upload voice message
  const sendVoiceMessage = useCallback(async (roomId, audioBlob, duration, waveformData, onProgress) => {
    try {
      const data = await chatApi.uploadVoiceMessage(roomId, audioBlob, duration, waveformData, onProgress);
      
      setMessages(prev => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), data.message]
      }));

      socketService.sendMessage(roomId, data.message);

      setChatRooms(prev => prev.map(room => 
        room._id === roomId 
          ? { ...room, lastMessage: data.message, updatedAt: new Date() }
          : room
      ));

      return data.message;
    } catch (err) {
      console.error('Failed to send voice message:', err);
      throw err;
    }
  }, []);

  // Mark messages as read
  const markRoomAsRead = useCallback(async (roomId) => {
    try {
      await chatApi.markAsRead(roomId);
      
      // Update local state
      setChatRooms(prev => prev.map(room => 
        room._id === roomId 
          ? { ...room, unreadCount: 0 }
          : room
      ));

      // Emit socket event
      const unreadMessages = messages[roomId]?.filter(m => !m.isRead && m.sender !== user._id) || [];
      unreadMessages.forEach(msg => {
        socketService.markMessageRead(roomId, msg._id, user._id);
      });
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  }, [messages, user]);

  // Get or create chat room
  const getOrCreateRoom = useCallback(async (otherUserId) => {
    try {
      const data = await chatApi.getOrCreateChatRoom(otherUserId);
      
      // Add to chat rooms if new
      setChatRooms(prev => {
        const exists = prev.find(r => r._id === data.chatRoom._id);
        if (exists) return prev;
        return [data.chatRoom, ...prev];
      });

      return data.chatRoom;
    } catch (err) {
      console.error('Failed to get/create chat room:', err);
      throw err;
    }
  }, []);

  // Socket event handlers
  useEffect(() => {
    if (!user) return;

    const socket = socketService.connect(user._id);

    // Set user online
    socketService.setOnline(user._id);

    // New message received
    socket.on('new-message', (message) => {
      setMessages(prev => ({
        ...prev,
        [message.roomId]: [...(prev[message.roomId] || []), message]
      }));

      // Update chat room
      setChatRooms(prev => prev.map(room => 
        room._id === message.roomId 
          ? { 
              ...room, 
              lastMessage: message, 
              updatedAt: new Date(),
              unreadCount: room._id === activeRoom ? 0 : (room.unreadCount || 0) + 1
            }
          : room
      ));

      // Auto-mark as read if room is active
      if (message.roomId === activeRoom && message.sender !== user._id) {
        setTimeout(() => {
          chatApi.markAsRead(message.roomId);
          socketService.markMessageRead(message.roomId, message._id, user._id);
        }, 1000);
      }
    });

    // User typing
    socket.on('user-typing', ({ userId, userName, roomId }) => {
      setTypingUsers(prev => ({ ...prev, [roomId]: { userId, userName } }));
    });

    socket.on('user-stopped-typing', ({ roomId }) => {
      setTypingUsers(prev => {
        const newState = { ...prev };
        delete newState[roomId];
        return newState;
      });
    });

    // User recording
    socket.on('user-recording', ({ userId, userName, roomId }) => {
      setRecordingUsers(prev => ({ ...prev, [roomId]: { userId, userName } }));
    });

    socket.on('user-stopped-recording', ({ roomId }) => {
      setRecordingUsers(prev => {
        const newState = { ...prev };
        delete newState[roomId];
        return newState;
      });
    });

    // User status changes
    socket.on('user-status-change', ({ userId, status }) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        if (status === 'online') {
          newSet.add(userId);
        } else {
          newSet.delete(userId);
        }
        return newSet;
      });
    });

    // Message read
    socket.on('message-read-update', ({ messageId, userId }) => {
      setMessages(prev => {
        const newMessages = { ...prev };
        Object.keys(newMessages).forEach(roomId => {
          newMessages[roomId] = newMessages[roomId].map(msg => 
            msg._id === messageId 
              ? { ...msg, isRead: true, readBy: [...(msg.readBy || []), { userId, readAt: new Date() }] }
              : msg
          );
        });
        return newMessages;
      });
    });

    // Voice message played
    socket.on('voice-message-played-update', ({ messageId, userId }) => {
      setMessages(prev => {
        const newMessages = { ...prev };
        Object.keys(newMessages).forEach(roomId => {
          newMessages[roomId] = newMessages[roomId].map(msg => 
            msg._id === messageId && msg.voiceMessage
              ? { 
                  ...msg, 
                  voiceMessage: { 
                    ...msg.voiceMessage, 
                    isPlayed: true,
                    playedBy: [...(msg.voiceMessage.playedBy || []), { userId, playedAt: new Date() }]
                  }
                }
              : msg
          );
        });
        return newMessages;
      });
    });

    // Cleanup
    return () => {
      socket.off('new-message');
      socket.off('user-typing');
      socket.off('user-stopped-typing');
      socket.off('user-recording');
      socket.off('user-stopped-recording');
      socket.off('user-status-change');
      socket.off('message-read-update');
      socket.off('voice-message-played-update');
    };
  }, [user, activeRoom]);

  // Join active room
  useEffect(() => {
    if (activeRoom) {
      console.log('Active room changed:', activeRoom);
      socketService.joinChatRoom(activeRoom);
      
      // Load messages if not loaded
      if (!messages[activeRoom] || messages[activeRoom].length === 0) {
        console.log('Loading messages for room:', activeRoom);
        loadMessages(activeRoom).catch(err => {
          console.error('Failed to load messages:', err);
        });
      }

      // Mark as read
      markRoomAsRead(activeRoom).catch(err => {
        console.error('Failed to mark as read:', err);
      });

      return () => {
        socketService.leaveChatRoom(activeRoom);
      };
    }
  }, [activeRoom]);

  const value = {
    chatRooms,
    activeRoom,
    setActiveRoom,
    messages,
    onlineUsers,
    typingUsers,
    recordingUsers,
    loading,
    error,
    loadChatRooms,
    loadMessages,
    sendTextMessage,
    sendFileMessage,
    sendVoiceMessage,
    markRoomAsRead,
    getOrCreateRoom
    ,
    // Allows adding a single room into local state (used when navigating directly to a room)
    addChatRoom: (room) => {
      setChatRooms(prev => {
        const exists = prev.find(r => r._id === room._id);
        if (exists) return prev;
        return [room, ...prev];
      });
    }
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
