import React, { useState } from 'react';
import VoicePlayer from './VoicePlayer';
import * as chatApi from '../../utils/chatApi';

const MessageBubble = ({ message, showAvatar, isOwn }) => {
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content || '');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleted, setIsDeleted] = useState(message.isDeleted || false);
  const [deletedContent, setDeletedContent] = useState(message.content);
  const messageBubbleRef = React.useRef(null);

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getAvatarUrl = (avatar, name) => {
    if (!avatar) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=4a90e2&color=fff&size=200`;
    }
    if (avatar.startsWith('http')) return avatar;
    return `http://localhost:5000${avatar}`;
  };

  // Handle right-click context menu
  const handleContextMenu = (e) => {
    // Show context menu for all messages you sent (text, voice, file, image)
    if (isOwn && !isDeleted && !message.isDeleted) {
      e.preventDefault();
      
      if (!messageBubbleRef.current) return;
      
      // Get message bubble position
      const bubbleRect = messageBubbleRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const menuWidth = 160;
      const menuHeight = message.type === 'text' ? 80 : 50;
      
      let x, y;
      
      // For own messages (right side), show menu to the left of the bubble
      if (isOwn) {
        x = bubbleRect.left - menuWidth - 10; // 10px gap
        y = bubbleRect.top;
        
        // If menu would go off left edge, show it to the right instead
        if (x < 10) {
          x = bubbleRect.right + 10;
        }
        
        // If still off-screen on right, align with right edge of viewport
        if (x + menuWidth > viewportWidth - 10) {
          x = viewportWidth - menuWidth - 10;
        }
      } else {
        // For other messages (left side), show menu to the right
        x = bubbleRect.right + 10;
        y = bubbleRect.top;
        
        // If menu would go off right edge, show it to the left instead
        if (x + menuWidth > viewportWidth - 10) {
          x = bubbleRect.left - menuWidth - 10;
        }
      }
      
      // Adjust Y if menu would go off bottom edge
      if (y + menuHeight > viewportHeight - 10) {
        y = bubbleRect.bottom - menuHeight;
        // If still off-screen, align with bottom of viewport
        if (y < 10) {
          y = viewportHeight - menuHeight - 10;
        }
      }
      
      // Final safety checks
      x = Math.max(10, Math.min(x, viewportWidth - menuWidth - 10));
      y = Math.max(10, y);
      
      setContextMenuPosition({ x, y });
      setShowContextMenu(true);
    }
  };

  // Close context menu when clicking anywhere
  React.useEffect(() => {
    const handleClick = () => setShowContextMenu(false);
    if (showContextMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [showContextMenu]);

  // Handle edit message
  const handleEdit = async () => {
    if (editedContent.trim() === message.content) {
      setIsEditing(false);
      return;
    }

    try {
      await chatApi.editMessage(message._id, editedContent.trim());
      // Update the message content locally
      message.content = editedContent.trim();
      message.isEdited = true;
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to edit message:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        window.location.href = '/login';
      } else {
        alert('Failed to edit message. Please try again.');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditedContent(message.content || '');
    setIsEditing(false);
  };

  // Handle delete message
  const handleDelete = async () => {
    setShowContextMenu(false);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await chatApi.deleteMessage(message._id);
      // Mark message as deleted locally using state
      setIsDeleted(true);
      setDeletedContent('This message has been deleted');
      setShowDeleteModal(false);
    } catch (error) {
      console.error('Failed to delete message:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        window.location.href = '/login';
      } else {
        alert('Failed to delete message. Please try again.');
      }
    }
  };

  const handleDownload = async (messageId, fileName) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/chat/messages/${messageId}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file');
    }
  };

  const renderContent = () => {
    // Show deleted message text
    if (isDeleted) {
      return (
        <p className="text-sm italic opacity-60">{deletedContent}</p>
      );
    }

    switch (message.type) {
      case 'text':
        if (isEditing) {
          return (
            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleEdit();
                  if (e.key === 'Escape') handleCancelEdit();
                }}
                autoFocus
                className="flex-1 px-3 py-2 rounded-lg border-2 border-blue-400 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1">
                <button onClick={handleEdit} className="w-8 h-8 rounded-full bg-green-500 hover:bg-green-600 text-white font-bold flex items-center justify-center transition-colors">✓</button>
                <button onClick={handleCancelEdit} className="w-8 h-8 rounded-full bg-gray-400 hover:bg-gray-500 text-white font-bold flex items-center justify-center transition-colors">✕</button>
              </div>
            </div>
          );
        }
        return (
          <>
            <p className="text-sm md:text-base leading-relaxed">{message.content}</p>
            {message.isEdited && <span className="text-xs text-gray-500 italic ml-2">(edited)</span>}
          </>
        );

      case 'voice':
        return (
          <VoicePlayer 
            voiceMessage={message.voiceMessage}
            messageId={message._id}
          />
        );

      case 'image':
        return (
          <div className="max-w-xs md:max-w-sm rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
            <img 
              src={`http://localhost:5000${message.attachments[0].fileUrl}`} 
              alt="Shared" 
              onClick={() => window.open(`http://localhost:5000${message.attachments[0].fileUrl}`, '_blank')}
              className="w-full h-auto"
            />
          </div>
        );

      case 'file':
        const file = message.attachments[0];
        return (
          <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg min-w-[250px]">
            <div className="text-3xl">
              {file.fileType?.includes('pdf') ? '📄' : '📎'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{file.fileName}</p>
              <p className="text-xs text-gray-500">{(file.fileSize / 1024).toFixed(1)} KB</p>
            </div>
            <button 
              onClick={() => handleDownload(message._id, file.fileName)}
              className="w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors"
              title="Download file"
            >
              ⬇️
            </button>
          </div>
        );

      default:
        return <p className="text-sm md:text-base leading-relaxed">{message.content}</p>;
    }
  };

  // Debug logging
  console.log('MessageBubble render:', {
    messageId: message._id,
    sender: message.sender,
    senderName: message.senderName,
    isOwn,
    content: message.content?.substring(0, 30)
  });

  return (
    <div className={`flex gap-2 mb-4 px-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && showAvatar && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-blue-400 to-purple-500">
            <img 
              src={getAvatarUrl(message.senderAvatar, message.senderName)} 
              alt={message.senderName}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(message.senderName || 'User')}&background=random&color=fff&size=200`;
              }}
            />
          </div>
        </div>
      )}
      
      <div className={`flex flex-col max-w-[70%] sm:max-w-[60%] md:max-w-[50%] ${!showAvatar && !isOwn ? 'ml-10' : ''}`}>
        {!isOwn && (
          <span className="text-xs text-gray-600 mb-1 ml-2">{message.senderName}</span>
        )}
        
        <div 
          ref={messageBubbleRef}
          className={`rounded-2xl px-4 py-2 shadow-md ${
            isOwn 
              ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white' 
              : 'bg-white text-gray-800 border border-gray-100'
          } ${message.type === 'voice' || message.type === 'file' ? 'p-2' : ''}`}
          onContextMenu={handleContextMenu}
        >
          {renderContent()}
        </div>

        <div className="flex items-center gap-2 mt-1 mx-2 text-xs text-gray-500">
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && message.isRead && (
            <span className="text-indigo-400 font-bold">✓✓</span>
          )}
        </div>
      </div>

      {/* Context Menu for editing/deleting */}
      {showContextMenu && (
        <div 
          className="fixed bg-white rounded-lg shadow-2xl border border-gray-200 py-1 z-50 min-w-[160px]"
          style={{ 
            top: contextMenuPosition.y, 
            left: contextMenuPosition.x 
          }}
        >
          {/* Only show Edit option for text messages */}
          {message.type === 'text' && (
            <button 
              onClick={() => {
                setIsEditing(true);
                setShowContextMenu(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-indigo-50 flex items-center gap-2 transition-colors"
            >
              ✏️ Edit Message
            </button>
          )}
          {/* Show Delete option for all message types */}
          <button 
            onClick={handleDelete}
            className={`w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors ${message.type === 'text' ? 'border-t border-gray-100' : ''}`}
          >
            🗑️ Delete Message
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowDeleteModal(false)}
        >
          <div 
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Delete Message
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this message? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-6 py-2.5 rounded-xl border-2 border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
