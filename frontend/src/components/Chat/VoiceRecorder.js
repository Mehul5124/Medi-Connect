import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import socketService from '../../utils/socketService';

const VoiceRecorder = ({ onClose }) => {
  const { activeRoom, sendVoiceMessage } = useChat();
  const { user } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [waveformData, setWaveformData] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [uploading, setUploading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const audioChunksRef = useRef([]);
  const intervalRef = useRef(null);
  const animationRef = useRef(null);

  // Capture waveform data
  const captureWaveform = useCallback(() => {
    if (!analyserRef.current || !isRecording) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Average the frequencies into fewer bars (e.g., 40 bars)
    const barCount = 40;
    const barsData = [];
    const samplesPerBar = Math.floor(bufferLength / barCount);

    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      for (let j = 0; j < samplesPerBar; j++) {
        sum += dataArray[i * samplesPerBar + j];
      }
      barsData.push(sum / samplesPerBar / 255); // Normalize to 0-1
    }

    setWaveformData(barsData);

    animationRef.current = requestAnimationFrame(captureWaveform);
  }, [isRecording]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(err => {
          console.log('AudioContext already closed:', err);
        });
      }

      // Notify others
      socketService.stopRecording(activeRoom, user._id);
    }
  }, [isRecording, activeRoom, user._id]);

  // Request microphone and start recording
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      // Check if stream has audio tracks
      const audioTracks = stream.getAudioTracks();
      console.log('Audio tracks:', audioTracks.length);
      if (audioTracks.length > 0) {
        console.log('Audio track settings:', audioTracks[0].getSettings());
        console.log('Audio track enabled:', audioTracks[0].enabled);
        console.log('Audio track muted:', audioTracks[0].muted);
      }
      
      // Setup MediaRecorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      console.log('MediaRecorder state:', mediaRecorderRef.current.state);
      console.log('MediaRecorder mimeType:', mediaRecorderRef.current.mimeType);

      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log('Recording stopped. Blob created:', {
          size: blob.size,
          type: blob.type,
          chunks: audioChunksRef.current.length
        });
        setAudioBlob(blob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      // Setup Audio Context for waveform
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 128;
      source.connect(analyserRef.current);

      // Start recording
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setDuration(0);

      // Notify others
      socketService.startRecording(activeRoom, user._id, user.name);

      // Start duration counter
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

      // Start waveform animation
      captureWaveform();
    } catch (error) {
      console.error('Failed to access microphone:', error);
      alert('Failed to access microphone. Please check permissions.');
      onClose();
    }
  }, [activeRoom, user._id, user.name, onClose, captureWaveform]);

  // Pause recording
  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearInterval(intervalRef.current);
    }
  };

  // Resume recording
  const resumeRecording = () => {
    if (mediaRecorderRef.current && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
  };

  // Send voice message
  const handleSend = async () => {
    if (!audioBlob) return;

    setUploading(true);
    try {
      await sendVoiceMessage(
        activeRoom, 
        audioBlob, 
        duration, 
        waveformData,
        (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log('Upload progress:', percentCompleted);
        }
      );
      onClose();
    } catch (error) {
      console.error('Failed to send voice message:', error);
      alert('Failed to send voice message. Please try again.');
      setUploading(false);
    }
  };

  // Cancel recording
  const handleCancel = () => {
    if (isRecording) {
      stopRecording();
    }
    onClose();
  };

  // Format duration as MM:SS
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Auto-start recording on mount
  useEffect(() => {
    startRecording();
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(err => {
          console.log('AudioContext cleanup - already closed:', err);
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Max duration (5 minutes)
  useEffect(() => {
    if (duration >= 300 && isRecording) {
      stopRecording();
    }
  }, [duration, isRecording, stopRecording]);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 rounded-3xl p-6 max-w-md w-full shadow-2xl">
        {/* Waveform visualization */}
        <div className="flex items-center justify-center gap-1 h-32 mb-6 bg-white/50 backdrop-blur-sm rounded-2xl p-4 shadow-inner">
          {waveformData.map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-full bg-gradient-to-t from-indigo-600 to-blue-500 transition-all duration-100"
              style={{
                height: `${Math.max(height * 100, 5)}%`,
                opacity: isRecording && !isPaused ? 1 : 0.5
              }}
            />
          ))}
        </div>

        {/* Duration */}
        <div className="flex items-center justify-center gap-3 mb-6 text-2xl font-bold text-gray-800">
          <span className={`text-red-500 ${isRecording && !isPaused ? 'animate-pulse' : ''}`}>●</span>
          <span>{formatDuration(duration)}</span>
          {duration >= 300 && <span className="text-sm text-red-500 font-normal">Max duration reached</span>}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {!audioBlob ? (
            <>
              <button 
                className="w-14 h-14 rounded-full bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white text-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center" 
                onClick={handleCancel}
                disabled={uploading}
              >
                ✕
              </button>

              {isRecording && !isPaused && (
                <button 
                  className="w-14 h-14 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white text-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center" 
                  onClick={pauseRecording}
                >
                  ⏸
                </button>
              )}

              {isPaused && (
                <button 
                  className="w-14 h-14 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center" 
                  onClick={resumeRecording}
                >
                  ▶
                </button>
              )}

              <button 
                className="w-14 h-14 rounded-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white text-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center" 
                onClick={stopRecording}
                disabled={!isRecording}
              >
                ⏹
              </button>
            </>
          ) : (
            <>
              <button 
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed" 
                onClick={handleCancel}
                disabled={uploading}
              >
                Cancel
              </button>

              <button 
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2" 
                onClick={handleSend}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    Send
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceRecorder;
