import React, { useState, useRef, useEffect } from 'react';
import * as chatApi from '../../utils/chatApi';

const VoicePlayer = ({ voiceMessage, messageId }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [error, setError] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [actualDuration, setActualDuration] = useState(null);
  const audioRef = useRef(null);
  const progressRef = useRef(null);
  const blobUrlRef = useRef(null);

  // Load audio file as blob
  useEffect(() => {
    const loadAudio = async () => {
      try {
        console.log('Loading audio from:', `http://localhost:5000${voiceMessage.fileUrl}`);
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000${voiceMessage.fileUrl}`, {
          headers: token ? {
            'Authorization': `Bearer ${token}`
          } : {}
        });
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers.get('content-type'));
        
        if (!response.ok) {
          throw new Error('Failed to load audio file');
        }
        const blob = await response.blob();
        console.log('Blob created:', {
          size: blob.size,
          type: blob.type
        });
        
        const blobUrl = URL.createObjectURL(blob);
        console.log('Blob URL created:', blobUrl);
        blobUrlRef.current = blobUrl;
        setAudioUrl(blobUrl);
        
        // Set the audio src directly after the element is available
        if (audioRef.current) {
          audioRef.current.src = blobUrl;
          audioRef.current.load();
        }
      } catch (err) {
        console.error('Failed to load audio:', err);
        setError('Failed to load audio file');
      }
    };

    loadAudio();

    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [voiceMessage.fileUrl]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = async () => {
    if (!audioRef.current || !audioUrl) {
      console.error('Audio ref or URL not available');
      return;
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        // Ensure volume is set and not muted
        audioRef.current.volume = 1.0;
        audioRef.current.muted = false;
        
        console.log('Before play - Volume:', audioRef.current.volume, 'Muted:', audioRef.current.muted);
        console.log('Audio src:', audioRef.current.src);
        console.log('Audio readyState:', audioRef.current.readyState);
        
        await audioRef.current.play();
        setIsPlaying(true);
        
        // Mark as played on first play
        if (!voiceMessage.isPlayed && currentTime === 0) {
          chatApi.markVoicePlayed(messageId).catch(console.error);
        }
      } catch (err) {
        console.error('Failed to play audio:', err);
        setError('Failed to play audio. File may be corrupted or unsupported.');
        setIsPlaying(false);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleError = (e) => {
    console.error('Audio error:', e);
    console.error('Audio error target:', e.target.error);
    console.log('Voice message data:', voiceMessage);
    console.log('Audio src:', `http://localhost:5000${voiceMessage.fileUrl}`);
    console.log('File format:', voiceMessage.format);
    setError('Failed to load audio file');
    setIsPlaying(false);
  };

  const handleCanPlay = () => {
    console.log('Audio can play - loaded successfully');
    console.log('Audio duration:', audioRef.current?.duration);
    console.log('Audio readyState:', audioRef.current?.readyState);
    console.log('Audio networkState:', audioRef.current?.networkState);
    setError(null);
  };

  const handleLoadedMetadata = () => {
    console.log('Audio metadata loaded');
    const duration = audioRef.current?.duration;
    console.log('Duration from metadata:', duration);
    
    if (duration && !isNaN(duration) && isFinite(duration)) {
      setActualDuration(duration);
      console.log('Actual duration set to:', duration);
    } else {
      console.warn('Invalid duration detected, using voiceMessage duration:', voiceMessage.duration);
      setActualDuration(voiceMessage.duration);
    }
    
    // Check if audio has tracks
    if (audioRef.current) {
      const audio = audioRef.current;
      console.log('Audio channels:', {
        mozChannels: audio.mozChannels,
        webkitAudioDecodedByteCount: audio.webkitAudioDecodedByteCount
      });
      
      // Try to get audio context to verify audio data
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        console.log('AudioContext state:', ctx.state);
        console.log('AudioContext sample rate:', ctx.sampleRate);
      } catch (e) {
        console.log('Cannot create AudioContext:', e);
      }
    }
  };

  const handlePlay = () => {
    console.log('Audio started playing');
    console.log('Current time:', audioRef.current?.currentTime);
    console.log('Volume:', audioRef.current?.volume);
    console.log('Muted:', audioRef.current?.muted);
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !progressRef.current) return;

    const rect = progressRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const duration = actualDuration || audioRef.current.duration || voiceMessage.duration;
    const newTime = percentage * duration;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.5, 2];
    const currentIndex = rates.indexOf(playbackRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl]);

  // Use actual duration from audio file, fallback to database duration
  const duration = actualDuration || voiceMessage.duration;
  const progress = duration ? (currentTime / duration) * 100 : 0;

  // Determine MIME type from format
  const getMimeType = (format) => {
    const mimeTypes = {
      'webm': 'audio/webm',
      'ogg': 'audio/ogg',
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'm4a': 'audio/mp4'
    };
    return mimeTypes[format?.toLowerCase()] || 'audio/webm';
  };

  const mimeType = getMimeType(voiceMessage.format);
  const originalUrl = `http://localhost:5000${voiceMessage.fileUrl}`;

  console.log('VoicePlayer render:', {
    audioUrl,
    originalUrl,
    mimeType,
    format: voiceMessage.format,
    duration: voiceMessage.duration
  });

  if (error) {
    return (
      <div className="flex flex-col gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
        <span className="text-sm font-medium">⚠️ {error}</span>
        <small className="text-xs text-red-500 break-all">
          URL: {originalUrl}
        </small>
      </div>
    );
  }

  if (!audioUrl) {
    return (
      <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-600">
        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm">Loading audio...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-2 min-w-[280px] relative">
      <audio
        ref={audioRef}
        preload="metadata"
        src={audioUrl}
      />

      <button 
        className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white flex items-center justify-center shadow-md hover:shadow-lg transition-all" 
        onClick={togglePlay}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      <div className="flex-1 flex flex-col gap-2">
        {/* Waveform with progress */}
        <div className="relative h-8 cursor-pointer" ref={progressRef} onClick={handleSeek}>
          <div className="flex items-center justify-center gap-0.5 h-full">
            {voiceMessage.waveformData?.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-full bg-current transition-all"
                style={{
                  height: `${Math.max(height * 100, 10)}%`,
                  opacity: (index / voiceMessage.waveformData.length * 100) <= progress ? 1 : 0.3,
                  color: (index / voiceMessage.waveformData.length * 100) <= progress 
                    ? 'rgb(79, 70, 229)' // indigo-600
                    : 'rgb(209, 213, 219)' // gray-300
                }}
              />
            ))}
          </div>
        </div>

        {/* Time and controls */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600 font-medium">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button 
            className="px-2 py-1 rounded-lg bg-gradient-to-r from-indigo-50 to-blue-50 hover:from-indigo-100 hover:to-blue-100 text-indigo-700 font-semibold transition-colors shadow-sm" 
            onClick={cyclePlaybackRate}
          >
            {playbackRate}x
          </button>
        </div>
      </div>

      {voiceMessage.isPlayed && (
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 text-white text-xs flex items-center justify-center shadow-md" title="Played">✓</span>
      )}
    </div>
  );
};

export default VoicePlayer;
