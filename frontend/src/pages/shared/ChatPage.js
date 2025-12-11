import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChatProvider, useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import ChatList from '../../components/Chat/ChatList';
import ChatWindow from '../../components/Chat/ChatWindow';
import './ChatPage.css';

const ChatPageContent = () => {
  const [showChatList, setShowChatList] = useState(true);
  const { roomId } = useParams();
  const { setActiveRoom, loadChatRooms, chatRooms, addChatRoom } = useChat();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load chat rooms and select the specified room if roomId is in URL
  useEffect(() => {
    const loadAndSelectRoom = async () => {
      await loadChatRooms();

      if (roomId) {
        // If the room isn't present in loaded chatRooms, fetch it directly and add it
        const exists = chatRooms.find(r => r._id === roomId);
        if (!exists) {
          try {
            const res = await (await import('../../utils/chatApi')).getChatRoom(roomId);
            if (res?.chatRoom) {
              addChatRoom(res.chatRoom);
            }
          } catch (err) {
            console.error('Failed to fetch single chat room:', err);
          }
        }

        // Set the room as active and show chat window
        setActiveRoom(roomId);
        setShowChatList(false);
      }
    };
    
    loadAndSelectRoom();
  }, [roomId]);

  const handleBackToDashboard = () => {
    if (user?.role === 'doctor') {
      navigate('/doctor/dashboard');
    } else if (user?.role === 'patient') {
      navigate('/patient/dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="chat-page">
      {/* Back to Dashboard Button */}
      <button
        onClick={handleBackToDashboard}
        className="group fixed top-4 right-4 z-50 flex items-center text-indigo-600 hover:text-indigo-700 transition-all duration-300"
      >
        <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className={`chat-sidebar ${showChatList ? 'show' : 'hide'}`}>
        <ChatList onSelectRoom={() => setShowChatList(false)} />
      </div>

      <div className={`chat-main ${!showChatList ? 'show' : 'hide'}`}>
        <button 
          className="mobile-back-btn" 
          onClick={() => setShowChatList(true)}
        >
          ← Back
        </button>
        <ChatWindow />
      </div>
    </div>
  );
};

const ChatPage = () => {
  return (
    <ChatProvider>
      <ChatPageContent />
    </ChatProvider>
  );
};

export default ChatPage;
