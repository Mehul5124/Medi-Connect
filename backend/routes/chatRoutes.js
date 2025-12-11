const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const { uploadChatFile, uploadVoiceMessage } = require('../config/upload');

// All routes require authentication
router.use(protect);

// Chat Rooms
router.get('/rooms', chatController.getChatRooms);
router.get('/rooms/:roomId', chatController.getChatRoomById);
router.post('/rooms', chatController.getOrCreateChatRoom);

// Messages
router.get('/:roomId/messages', chatController.getMessages);
router.post('/:roomId/messages', chatController.sendMessage);
router.patch('/:roomId/read', chatController.markAsRead);

// File Upload
router.post('/:roomId/upload/file', uploadChatFile.single('file'), chatController.uploadFile);
router.post('/:roomId/upload/voice', uploadVoiceMessage.single('audio'), chatController.uploadVoiceMessage);

// Voice Message
router.patch('/messages/:messageId/played', chatController.markVoicePlayed);

// Message Actions
router.delete('/messages/:messageId', chatController.deleteMessage);
router.patch('/messages/:messageId/edit', chatController.editMessage);
router.get('/:roomId/search', chatController.searchMessages);
router.get('/messages/:messageId/download', chatController.downloadFile);

// Chat Room Actions
router.delete('/rooms/:roomId', chatController.deleteChatRoom);

// ============ ADMIN ROUTES ============
// Note: Add admin middleware protection later
router.get('/admin/rooms', chatController.getAllChatRoomsAdmin);
router.get('/admin/rooms/:roomId/messages', chatController.getChatMessagesAdmin);
router.get('/admin/deleted-stats', chatController.getDeletedChatsStats);

module.exports = router;
