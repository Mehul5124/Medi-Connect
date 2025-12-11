import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import socketService from '../../utils/socketService';
import VoiceRecorder from './VoiceRecorder';

const MessageInput = () => {
  const { activeRoom, sendTextMessage, sendFileMessage } = useChat();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Handle typing indicator
  const handleTypingStart = useCallback(() => {
    socketService.startTyping(activeRoom, user._id, user.name);
  }, [activeRoom, user._id, user.name]);

  const handleTypingStop = useCallback(() => {
    socketService.stopTyping(activeRoom, user._id);
  }, [activeRoom, user._id]);

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    
    // Start typing indicator
    if (e.target.value && !typingTimeoutRef.current) {
      handleTypingStart();
      typingTimeoutRef.current = setTimeout(() => {
        handleTypingStop();
        typingTimeoutRef.current = null;
      }, 3000);
    }

    // Clear typing timeout
    if (!e.target.value && typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
      handleTypingStop();
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!message.trim() || uploadingFile) return;

    try {
      await sendTextMessage(activeRoom, message.trim());
      setMessage('');
      
      // Stop typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      handleTypingStop();
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    setUploadingFile(true);
    try {
      await sendFileMessage(activeRoom, file, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log('Upload progress:', percentCompleted);
      });
    } catch (error) {
      console.error('Failed to upload file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  if (isRecording) {
    return (
      <VoiceRecorder 
        onClose={() => setIsRecording(false)}
      />
    );
  }

  return (
    <div className="p-4 bg-white">
      <form onSubmit={handleSendMessage} className="flex items-center gap-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          accept="image/*,.pdf,.doc,.docx"
        />

        <button
          type="button"
          className="p-2.5 rounded-xl text-gray-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 hover:text-indigo-600 transition-all shadow-sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingFile}
          title="Attach file"
        >
          {uploadingFile ? (
            <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          )}
        </button>

        <input
          type="text"
          value={message}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          disabled={uploadingFile}
          className="flex-1 rounded-2xl border-2 border-gray-200 focus:border-indigo-400 px-5 py-2.5 text-sm focus:outline-none transition-all shadow-sm"
        />

        <button
          type="button"
          className="p-2.5 rounded-xl text-gray-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 hover:text-indigo-600 transition-all shadow-sm"
          onClick={() => setIsRecording(true)}
          disabled={uploadingFile}
          title="Record voice message"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </button>

        <button
          type="submit"
          className="p-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          disabled={!message.trim() || uploadingFile}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
