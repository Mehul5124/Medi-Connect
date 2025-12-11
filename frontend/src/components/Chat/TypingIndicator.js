import React from 'react';

const TypingIndicator = ({ userName, isRecording }) => {
  return (
    <div className="flex items-start gap-3 px-4 py-2">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-blue-400 flex items-center justify-center text-white text-sm font-semibold shadow-md ring-2 ring-white">
        {userName?.charAt(0) || 'U'}
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-md">
        {isRecording ? (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span className="text-red-500 animate-pulse">🎤</span>
            <span className="font-medium">{userName} is recording...</span>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TypingIndicator;
