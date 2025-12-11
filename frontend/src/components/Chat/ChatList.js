import React, { useState, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

const ChatList = ({ onSelectRoom }) => {
  const { chatRooms, loadChatRooms, activeRoom, setActiveRoom, onlineUsers } = useChat();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' or 'unread'

  useEffect(() => {
    loadChatRooms();
  }, [loadChatRooms]);

  const handleSelectRoom = (roomId) => {
    setActiveRoom(roomId);
    if (onSelectRoom) {
      onSelectRoom(roomId);
    }
  };

  const getOtherParticipant = (room) => {
    // Use otherParticipant from backend response first, fallback to finding in participants array
    if (room.otherParticipant) {
      return room.otherParticipant;
    }
    return room.participants?.find(p => {
      const participantId = p.userId?._id || p.userId;
      const currentUserId = user._id || user.id;
      return String(participantId) !== String(currentUserId);
    });
  };

  const getProfileImageUrl = (avatar, userName) => {
    if (!avatar) {
      // Return a default avatar with user's initials
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName || 'User')}&background=4a90e2&color=fff&size=200`;
    }
    // If avatar is already a full URL, return it
    if (avatar.startsWith('http')) return avatar;
    // If it's a path, construct the full URL
    return `http://localhost:5000${avatar}`;
  };

  const formatTime = (date) => {
    const messageDate = new Date(date);
    const now = new Date();
    const diffInHours = (now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffInHours < 168) { // 7 days
      return messageDate.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return messageDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const getLastMessagePreview = (lastMessage) => {
    if (!lastMessage) return 'No messages yet';
    
    if (lastMessage.type === 'voice') return '🎤 Voice message';
    if (lastMessage.type === 'image') return '📷 Photo';
    if (lastMessage.type === 'file') return `📎 ${lastMessage.attachments?.[0]?.fileName || 'File'}`;
    
    return lastMessage.content?.substring(0, 40) + (lastMessage.content?.length > 40 ? '...' : '');
  };

  // Filter and search rooms
  const rooms = Array.isArray(chatRooms) ? chatRooms : [];
  const filteredRooms = rooms
    .filter(r => {
      if (filter === 'unread') return r.unreadCount && r.unreadCount > 0;
      return true;
    })
    .filter(r => {
      if (!searchQuery) return true;
      const other = getOtherParticipant(r);
      const name = (other?.name || '').toLowerCase();
      return name.includes(searchQuery.toLowerCase());
    });

  return (
    <div className="w-80 h-full bg-white shadow-xl flex flex-col relative overflow-hidden">
      {/* Gradient Header */}
      <div className="relative bg-gradient-to-r from-indigo-600 to-blue-500 text-white p-6 shadow-lg">
        <h2 className="text-xl font-bold mb-4">Messages</h2>

        <div className="mb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border-0 bg-white/20 backdrop-blur-sm px-4 py-2.5 text-sm text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            />
            <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-white text-indigo-600 shadow-md' : 'bg-white/20 text-white hover:bg-white/30'}`} 
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'unread' ? 'bg-white text-indigo-600 shadow-md' : 'bg-white/20 text-white hover:bg-white/30'}`} 
            onClick={() => setFilter('unread')}
          >
            Unread
          </button>
        </div>
      </div>

      <div className="overflow-auto p-4 flex-1 space-y-2 bg-gradient-to-br from-blue-50/30 via-indigo-50/30 to-purple-50/30">
        {filteredRooms.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-sm text-gray-500 font-medium">No conversations yet</p>
            <p className="text-xs text-gray-400 mt-1">Start chatting with doctors or patients</p>
          </div>
        ) : (
          filteredRooms.map(room => {
            const otherUser = getOtherParticipant(room);
            const isActive = activeRoom === room._id;
            const isOnline = otherUser?.userId ? onlineUsers.has(String(otherUser.userId)) : false;

            return (
              <div
                key={room._id}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all transform hover:scale-[1.02] ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-50 to-blue-50 shadow-md ring-2 ring-indigo-200' 
                    : 'bg-white hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50/30 shadow-sm hover:shadow-md'
                }`}
                onClick={() => handleSelectRoom(room._id)}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-indigo-200 to-blue-200 ring-2 ring-white shadow-md">
                    <img 
                      src={getProfileImageUrl(otherUser?.avatar, otherUser?.name)} 
                      alt={otherUser?.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.name || 'User')}&background=random&color=fff&size=200`;
                      }}
                    />
                  </div>
                  {isOnline && <span className="absolute right-0 bottom-0 w-3.5 h-3.5 rounded-full ring-2 ring-white bg-green-400 shadow-sm" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-semibold truncate text-gray-800">{otherUser?.name}</h3>
                    <span className="text-xs text-gray-500 font-medium">{room.lastMessage && formatTime(room.updatedAt)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-600 truncate">{getLastMessagePreview(room.lastMessage)}</p>
                    {room.unreadCount > 0 && (
                      <span className="ml-2 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-md">{room.unreadCount}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatList;
