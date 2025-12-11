const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
const chatFilesDir = path.join(uploadDir, 'chat-files');
const voiceMessagesDir = path.join(uploadDir, 'voice-messages');

[uploadDir, chatFilesDir, voiceMessagesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration for chat files (images, PDFs, documents)
const chatFileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, chatFilesDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Storage configuration for voice messages
const voiceMessageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, voiceMessagesDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'voice-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for chat files (images, PDFs, documents)
const chatFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'), false);
  }
};

// File filter for voice messages
const voiceMessageFilter = (req, file, cb) => {
  const allowedTypes = [
    'audio/webm',
    'audio/ogg',
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-m4a',
    'audio/mp4'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid audio file type.'), false);
  }
};

// Multer upload configurations
const uploadChatFile = multer({
  storage: chatFileStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB for documents/images
  },
  fileFilter: chatFileFilter
});

const uploadVoiceMessage = multer({
  storage: voiceMessageStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB for voice messages
  },
  fileFilter: voiceMessageFilter
});

module.exports = {
  uploadChatFile,
  uploadVoiceMessage
};
