import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const IncomingCallNotification = ({ callData, onAccept, onReject }) => {
  const navigate = useNavigate();
  const [ringing, setRinging] = useState(true);
  const [audio] = useState(() => {
    const audioElement = new Audio('/ringtone.mp3'); // You can add a ringtone file
    audioElement.loop = true;
    return audioElement;
  });

  useEffect(() => {
    // Play ringtone (optional - comment out if no ringtone file)
    // audio.play().catch(err => console.log('Audio play failed:', err));

    // Auto-reject after 30 seconds
    const timeout = setTimeout(() => {
      handleReject('No answer');
    }, 30000);

    return () => {
      clearTimeout(timeout);
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  const handleAccept = () => {
    audio.pause();
    audio.currentTime = 0;
    setRinging(false);
    onAccept(callData);
    // Navigate to video call page
    navigate(`/video-call/${callData.appointmentId}`);
  };

  const handleReject = (reason = 'Call declined') => {
    audio.pause();
    audio.currentTime = 0;
    setRinging(false);
    onReject(callData, reason);
  };

  if (!ringing || !callData) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl shadow-2xl max-w-md w-full p-8 text-white animate-scale-in border-4 border-white/20">
        {/* Caller Avatar */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm animate-pulse">
              <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
            {/* Ripple effect */}
            <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping"></div>
            <div className="absolute inset-0 rounded-full border-4 border-white/20 animate-pulse"></div>
          </div>
        </div>

        {/* Caller Info */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">{callData.callerName}</h2>
          <p className="text-white/80 text-lg mb-1">
            {callData.callerRole === 'doctor' ? '👨‍⚕️ Doctor' : '👤 Patient'}
          </p>
          <p className="text-white/90 font-semibold">Incoming Video Call</p>
        </div>

        {/* Video Call Icon */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm animate-bounce">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          {/* Reject Button */}
          <button
            onClick={() => handleReject()}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
            Decline
          </button>

          {/* Accept Button */}
          <button
            onClick={handleAccept}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 animate-pulse"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            Accept
          </button>
        </div>

        {/* Auto-reject info */}
        <p className="text-center text-white/60 text-sm mt-4">
          Call will automatically end in 30 seconds
        </p>
      </div>
    </div>
  );
};

export default IncomingCallNotification;
