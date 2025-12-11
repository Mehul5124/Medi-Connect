import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import * as chatApi from '../../utils/chatApi';

const ChatWindow = () => {
  const { 
    activeRoom, 
    messages, 
    chatRooms, 
    loadMessages, 
    onlineUsers,
    typingUsers,
    recordingUsers,
    setActiveRoom,
    loadChatRooms
  } = useChat();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentRoomData, setCurrentRoomData] = useState(null);

  // Get room data from chatRooms list or fetch it if not available
  useEffect(() => {
    if (activeRoom) {
      const roomInList = chatRooms.find(r => r._id === activeRoom);
      if (roomInList) {
        setCurrentRoomData(roomInList);
      } else {
        // Room not in list yet, reload chat rooms
        loadChatRooms();
      }
    }
  }, [activeRoom, chatRooms]);

  const activeRoomData = currentRoomData;
  // Use otherParticipant from backend response first, fallback to finding in participants array
  const otherParticipant = activeRoomData?.otherParticipant || 
    activeRoomData?.participants?.find(p => {
      const participantId = p.userId?._id || p.userId;
      const currentUserId = user._id || user.id;
      return String(participantId) !== String(currentUserId);
    });
  const roomMessages = messages[activeRoom] || [];
  const isOnline = otherParticipant?.userId ? onlineUsers.has(String(otherParticipant.userId)) : false;
  const typingUser = typingUsers[activeRoom];
  const recordingUser = recordingUsers[activeRoom];

  // Get the profile image URL
  const getProfileImageUrl = (avatar) => {
    if (!avatar) {
      // Return a default avatar with user's initials
      const initials = otherParticipant?.name
        ?.split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase() || '?';
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(otherParticipant?.name || 'User')}&background=4a90e2&color=fff&size=200`;
    }
    // If avatar is already a full URL, return it
    if (avatar.startsWith('http')) return avatar;
    // If it's a path, construct the full URL
    return `http://localhost:5000${avatar}`;
  };

  console.log('ChatWindow render:', {
    activeRoom,
    activeRoomData,
    otherParticipant,
    otherParticipantFromBackend: activeRoomData?.otherParticipant,
    participants: activeRoomData?.participants,
    userId: user._id || user.id,
    messagesCount: roomMessages.length
  });

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Delete entire chat
  const handleDeleteChat = async () => {
    setIsDeleting(true);
    try {
      await chatApi.deleteChatRoom(activeRoom);
      setActiveRoom(null);
      await loadChatRooms();
      setShowDeleteModal(false);
    } catch (error) {
      console.error('Failed to delete chat:', error);
      alert('Failed to delete chat. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (activeRoom && roomMessages.length > 0) {
      scrollToBottom();
    }
  }, [activeRoom, roomMessages.length]);

  // Load more messages on scroll to top
  const handleScroll = async () => {
    const container = messagesContainerRef.current;
    if (!container || loadingMore || !hasMore) return;

    if (container.scrollTop === 0) {
      setLoadingMore(true);
      const nextPage = page + 1;
      
      try {
        const pagination = await loadMessages(activeRoom, nextPage);
        setHasMore(pagination.hasMore);
        setPage(nextPage);
      } catch (err) {
        console.error('Failed to load more messages:', err);
      } finally {
        setLoadingMore(false);
      }
    }
  };

  if (!activeRoom) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="text-center p-8 rounded-3xl bg-white/70 backdrop-blur-lg shadow-2xl relative z-10 max-w-md">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center shadow-lg">
            <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Select a conversation</h3>
          <p className="text-sm text-gray-600">Choose from your existing conversations or start a new one to begin messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-blue-50/50 via-indigo-50/50 to-purple-50/50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 backdrop-blur-sm ring-2 ring-white/50 shadow-lg">
              <img 
                src={getProfileImageUrl(otherParticipant?.avatar)} 
                alt={otherParticipant?.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(otherParticipant?.name || 'User')}&background=random&color=fff&size=200`;
                }}
              />
            </div>
            {isOnline && <span className="absolute right-0 bottom-0 w-3.5 h-3.5 rounded-full ring-2 ring-white bg-green-400 shadow-md" />}
          </div>

          <div className="flex flex-col">
            <h3 className="text-lg font-bold">{otherParticipant?.name}</h3>
            <span className="text-sm opacity-90 flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-400' : 'bg-gray-300'}`}></span>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <button 
          className="bg-white/20 hover:bg-white/30 p-2.5 rounded-xl transition-all shadow-md hover:shadow-lg"
          onClick={() => setShowDeleteModal(true)}
          title="Delete entire conversation"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div 
        className="flex-1 overflow-auto p-6 space-y-3 bg-white/60 backdrop-blur-sm"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {loadingMore && (
          <div className="flex items-center justify-center gap-2 text-sm text-indigo-600 bg-white/80 rounded-xl p-3 shadow-sm">
            <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="font-medium">Loading more messages...</span>
          </div>
        )}

        {roomMessages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center shadow-lg">
              <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <p className="text-sm text-gray-600 font-medium mb-1">No messages yet</p>
            <p className="text-xs text-gray-500">Start the conversation by sending a message!</p>
          </div>
        ) : (
          roomMessages.map((message, index) => {
            const showAvatar = index === roomMessages.length - 1 || 
                             roomMessages[index + 1]?.sender !== message.sender;
            
            // Convert both to strings for comparison
            // Try both user._id and user.id
            const userId = user._id || user.id;
            const isOwn = String(message.sender) === String(userId);
            
            return (
              <MessageBubble 
                key={message._id} 
                message={message} 
                showAvatar={showAvatar}
                isOwn={isOwn}
              />
            );
          })
        )}

        {/* Typing/Recording Indicator */}
        {(typingUser || recordingUser) && (
          <TypingIndicator 
            userName={typingUser?.userName || recordingUser?.userName}
            isRecording={!!recordingUser}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white shadow-lg">
        <MessageInput />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowDeleteModal(false)}>
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-100 to-pink-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">Delete Conversation</h3>
            <p className="text-sm text-gray-600 mb-6 text-center">Are you sure you want to delete this entire conversation? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button 
                className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-700 font-semibold transition-all"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                onClick={handleDeleteChat}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWindow;
