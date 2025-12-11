import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { io } from 'socket.io-client';

const VideoCallContext = createContext();

export const useVideoCall = () => {
  const context = useContext(VideoCallContext);
  if (!context) {
    throw new Error('useVideoCall must be used within VideoCallProvider');
  }
  return context;
};

export const VideoCallProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callStatus, setCallStatus] = useState(null); // 'ringing', 'ongoing', 'ended'

  useEffect(() => {
    console.log('🔍 VideoCallContext useEffect triggered', { 
      isAuthenticated, 
      hasUser: !!user, 
      userId: user?._id,
      userObject: user 
    });

    if (isAuthenticated && user && user._id) {
      console.log('🔌 Connecting video call socket for user:', user.name, 'ID:', user._id);
      
      // Connect to socket
      const newSocket = io('http://localhost:5000');
      
      newSocket.on('connect', () => {
        console.log('✅ Video call socket connected! Socket ID:', newSocket.id);
        // Join user's personal room with user ID
        console.log('👤 Joining room with user ID:', user._id);
        newSocket.emit('join', user._id);
        console.log('✓ Join event emitted for user:', user._id);
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Socket connection error:', error);
      });

      // Listen for incoming calls
      newSocket.on('incoming-video-call', (data) => {
        console.log('📞 Incoming video call received:', data);
        setIncomingCall(data);
        setCallStatus('ringing');
      });

      // Listen for call accepted
      newSocket.on('call-accepted', (data) => {
        console.log('✓ Call accepted:', data);
        setCallStatus('ongoing');
      });

      // Listen for call rejected
      newSocket.on('call-rejected', (data) => {
        console.log('✗ Call rejected:', data);
        setCallStatus('ended');
        setIncomingCall(null);
        alert(`Call declined: ${data.reason}`);
      });

      // Listen for call ended
      newSocket.on('call-ended', (data) => {
        console.log('📵 Call ended:', data);
        setCallStatus('ended');
        setIncomingCall(null);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  const initiateCall = (callData) => {
    if (socket) {
      console.log('📞 Initiating video call with data:', callData);
      console.log('📡 Socket connected:', socket.connected);
      socket.emit('initiate-video-call', callData);
      setCallStatus('ringing');
    } else {
      console.error('❌ Socket not connected! Cannot initiate call.');
    }
  };

  const acceptCall = (callData) => {
    if (socket) {
      console.log('✓ Accepting video call');
      socket.emit('accept-video-call', {
        callerId: callData.callerId,
        receiverId: user._id,
        receiverName: user.name,
        appointmentId: callData.appointmentId
      });
      setCallStatus('ongoing');
      setIncomingCall(null);
    }
  };

  const rejectCall = (callData, reason) => {
    if (socket) {
      console.log('✗ Rejecting video call');
      socket.emit('reject-video-call', {
        callerId: callData.callerId,
        receiverId: user._id,
        receiverName: user.name,
        reason
      });
      setCallStatus('ended');
      setIncomingCall(null);
    }
  };

  const endCall = (callerId, receiverId, appointmentId) => {
    if (socket) {
      console.log('📵 Ending video call');
      socket.emit('end-video-call', {
        callerId,
        receiverId,
        appointmentId
      });
      setCallStatus('ended');
      setIncomingCall(null);
    }
  };

  const value = {
    socket,
    incomingCall,
    callStatus,
    initiateCall,
    acceptCall,
    rejectCall,
    endCall
  };

  return (
    <VideoCallContext.Provider value={value}>
      {children}
    </VideoCallContext.Provider>
  );
};
