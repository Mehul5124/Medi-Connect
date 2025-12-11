import api from './api';

// ============ CHAT API FUNCTIONS ============

// Get all chat rooms for current user
export const getChatRooms = async () => {
  const response = await api.get('/chat/rooms');
  return response.data;
};

// Create or get existing chat room with another user
export const getOrCreateChatRoom = async (otherUserId) => {
  const response = await api.post('/chat/rooms', { otherUserId });
  return response.data;
};

// Get messages for a chat room (paginated)
export const getMessages = async (roomId, page = 1, limit = 30) => {
  const response = await api.get(`/chat/${roomId}/messages`, {
    params: { page, limit }
  });
  return response.data;
};

// Get a single chat room by ID
export const getChatRoom = async (roomId) => {
  const response = await api.get(`/chat/rooms/${roomId}`);
  return response.data;
};

// Send a text message
export const sendMessage = async (roomId, content) => {
  const response = await api.post(`/chat/${roomId}/messages`, { content });
  return response.data;
};

// Mark all messages in a room as read
export const markAsRead = async (roomId) => {
  const response = await api.patch(`/chat/${roomId}/read`);
  return response.data;
};

// Upload a file
export const uploadFile = async (roomId, file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post(`/chat/${roomId}/upload/file`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress
  });
  return response.data;
};

// Upload a voice message
export const uploadVoiceMessage = async (roomId, audioBlob, duration, waveformData, onUploadProgress) => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'voice-message.webm');
  formData.append('duration', duration.toString());
  formData.append('waveformData', JSON.stringify(waveformData));

  const response = await api.post(`/chat/${roomId}/upload/voice`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress
  });
  return response.data;
};

// Mark voice message as played
export const markVoicePlayed = async (messageId) => {
  const response = await api.patch(`/chat/messages/${messageId}/played`);
  return response.data;
};

// Delete a message
export const deleteMessage = async (messageId) => {
  const response = await api.delete(`/chat/messages/${messageId}`);
  return response.data;
};

// Edit a message
export const editMessage = async (messageId, content) => {
  const response = await api.patch(`/chat/messages/${messageId}/edit`, { content });
  return response.data;
};

// Delete entire chat room
export const deleteChatRoom = async (roomId) => {
  const response = await api.delete(`/chat/rooms/${roomId}`);
  return response.data;
};

// Search messages in a room
export const searchMessages = async (roomId, query) => {
  const response = await api.get(`/chat/${roomId}/search`, {
    params: { query }
  });
  return response.data;
};

// Download a file
export const downloadFile = async (messageId) => {
  const response = await api.get(`/chat/messages/${messageId}/download`, {
    responseType: 'blob'
  });
  return response.data;
};
