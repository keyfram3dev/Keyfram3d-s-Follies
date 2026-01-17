import React, { useState, useRef, useEffect } from 'react';
import { Recording } from '../types';
import { saveRecording, getAllRecordings, deleteRecordingFromDB, getPendingUploads, updateRecordingStatus } from '../services/dbService';

type RecordMode = 'video' | 'audio';
type QualityLevel = 'low' | 'medium' | 'high';
type VideoResolution = '480p' | '720p' | '1080p';

const VIDEO_BITRATES: Record<QualityLevel, { value: number, label: string }> = {
  low: { value: 1200000, label: '1.2 Mbps' },
  medium: { value: 3500000, label: '3.5 Mbps' },
  high: { value: 8000000, label: '8.0 Mbps' }
};

const AUDIO_BITRATES: Record<QualityLevel, { value: number, label: string }> = {
  low: { value: 64000, label: '64 kbps' },
  medium: { value: 128000, label: '128 kbps' },
  high: { value: 320000, label: '320 kbps' }
};

const VIDEO_RESOLUTIONS: Record<VideoResolution, { width: number, height: number, label: string }> = {
  '480p': { width: 854, height: 480, label: 'SD 480p' },
  '720p': { width: 1280, height: 720, label: 'HD 720p' },
  '1080p': { width: 1920, height: 1080, label: 'FHD 1080p' }
};

const formatTime = (time: number) => {
  if (isNaN(time)) return "0:00";
  const mins = Math.floor(time / 60);
  const secs = Math.floor(time % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Reusable Mini Player for vault items and the main review section
 */
const CustomPlayer: React.FC<{ 
  url: string, 
  id: string,
  location?: string,
  timestamp?: string,
  mimeType: string,
  onClose?: () => void,
  onDelete?: () => void,
  onCopy?: () => void,
  copied?: boolean,
  confirmDelete?: boolean,
  isMain?: boolean
}> = ({ url, id, location, timestamp, mimeType, onClose, onDelete, onCopy, copied, confirmDelete, isMain = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const isAudioOnly = mimeType.startsWith('audio/');

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(console.error);
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleToggleMute = () => {
    if (videoRef.current) {
      const nextMute = !videoRef.current.muted;
      videoRef.current.muted = nextMute;
      setIsMuted(nextMute);
      if (!nextMute && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      const shouldBeMuted = newVol === 0;
      videoRef.current.muted = shouldBeMuted;
      setIsMuted(shouldBeMuted);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = url;
    const extension = mimeType.split('/')[1]?.split(';')[0] || (mimeType.includes('video') ? 'webm' : 'opus');
    const safeDate = timestamp?.replace(/[/:\s]/g, '_') || 'record';
    link.download = `SafeNeighbor_Evidence_${id}_${safeDate}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSeek = (seconds: number) => {
    if (videoRef.current) {
      const newTime = videoRef.current.currentTime + seconds;
      videoRef.current.currentTime = Math.max(0, Math.min(newTime, duration));
    }
  };

  const handleProgressBarInteraction = (clientX: number, rect: DOMRect) => {
    if (videoRef.current && duration) {
      const x = clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, x / rect.width));
      videoRef.current.currentTime = percentage * duration;
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    handleProgressBarInteraction(e.clientX, e.currentTarget.getBoundingClientRect());
    const onMouseMove = (moveEvent: MouseEvent) => {
      if (e.currentTarget) handleProgressBarInteraction(moveEvent.clientX, e.currentTarget.getBoundingClientRect());
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    handleProgressBarInteraction(e.touches[0].clientX, rect);
    const onTouchMove = (moveEvent: TouchEvent) => handleProgressBarInteraction(moveEvent.touches[0].clientX, rect);
    const onTouchEnd = () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };
    document.addEventListener('touchmove', onTouchMove);
    document.addEventListener('touchend', onTouchEnd);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      videoRef.current.muted = isMuted;
      videoRef.current.volume = volume;
    }
  };

  const handleToggleSpeed = () => {
    const speeds = [0.5, 1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
    if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
  };

  const progressPercentage = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center justify-between border-t border-slate-800 pt-4 mb-2 px-1">
        <div className="flex flex-col">
          <h4 className="text-blue-400 font-bold uppercase tracking-widest text-[9px]">
            {isMain ? 'Review Player' : 'Vault Playback'}
          </h4>
          {location && (
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-tighter">
              📍 {location}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleDownload}
            className="text-[9px] font-black uppercase flex items-center gap-1 text-slate-400 hover:text-white transition-colors outline-none focus:text-white"
          >
            <span aria-hidden="true">⬇️</span> SAVE
          </button>
          {onCopy && (
            <button 
              onClick={onCopy}
              className={`text-[9px] font-black uppercase flex items-center gap-1 transition-colors outline-none focus:text-white ${copied ? 'text-green-400' : 'text-slate-400 hover:text-white'}`}
            >
              {copied ? '✓ COPIED' : '🔗 COPY'}
            </button>
          )}
          {onDelete && (
            <button 
              onClick={onDelete}
              className={`transition-all text-[9px] font-black uppercase flex items-center gap-1 px-2 py-1 rounded outline-none focus:ring-2 focus:ring-red-500 ${confirmDelete ? 'bg-red-600 text-white animate-pulse' : 'text-red-400 hover:text-red-300'}`}
            >
              <span aria-hidden="true">🗑️</span> {confirmDelete ? 'CONFIRM?' : 'DELETE'}
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-[9px] font-black uppercase outline-none focus:scale-110">✕</button>
          )}
        </div>
      </div>
      
      <div className={`aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 shadow-2xl relative group flex items-center justify-center`}>
        <video 
          ref={videoRef}
          src={url} 
          className={`w-full h-full object-contain ${isAudioOnly ? 'opacity-0 absolute inset-0 pointer-events-none scale-0' : 'block'}`}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          playsInline
          onClick={handlePlayPause}
          aria-label="Media playback"
        />
        {isAudioOnly && (
          <div className="flex flex-col items-center gap-4">
             <div className={`w-20 h-20 rounded-full bg-blue-900/20 flex items-center justify-center border-2 border-blue-500/30 ${isPlaying ? 'animate-pulse' : ''}`}>
               <span className="text-4xl" aria-hidden="true">🎙️</span>
             </div>
             <p className="text-blue-400 font-black text-[10px] uppercase tracking-widest">Audio Documentation</p>
          </div>
        )}
        {!isPlaying && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none group-hover:bg-black/40 transition-all">
              <span className="text-white text-4xl opacity-50 group-hover:opacity-100 transition-opacity" aria-hidden="true">▶️</span>
           </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 h-4 flex items-end cursor-pointer group/scrubber z-20 touch-none" onMouseDown={handleMouseDown} onTouchStart={handleTouchStart} aria-label="Seek progress">
          <div className="w-full h-[3px] bg-slate-900/60 relative overflow-hidden group-hover/scrubber:h-[5px] transition-all">
            <div className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/60 flex flex-col gap-3 backdrop-blur-md">
        <div className="flex items-center justify-between w-full">
          {/* Transport Row: Rewind, Play/Pause, Forward, Mute */}
          <div className="flex items-center gap-2">
            <button onClick={() => handleSeek(-5)} className="w-9 h-9 flex items-center justify-center text-xs text-slate-200 hover:text-white transition-colors bg-slate-900 rounded-full border border-slate-800 active:scale-90 focus:ring-2 focus:ring-blue-500 outline-none" aria-label="Rewind 5s">-5s</button>
            <button onClick={handlePlayPause} className="w-11 h-11 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center text-lg shadow-lg shadow-blue-900/40 active:scale-95 transition-all focus:ring-4 focus:ring-blue-500/50 outline-none" aria-label={isPlaying ? "Pause" : "Play"}>{isPlaying ? '⏸' : '▶'}</button>
            <button onClick={() => handleSeek(5)} className="w-9 h-9 flex items-center justify-center text-xs text-slate-200 hover:text-white transition-colors bg-slate-900 rounded-full border border-slate-800 active:scale-90 focus:ring-2 focus:ring-blue-500 outline-none" aria-label="Forward 5s">+5s</button>
            
            <button 
              onClick={handleToggleMute} 
              className={`w-9 h-9 ml-1 flex items-center justify-center text-sm rounded-full border transition-all active:scale-90 outline-none ${isMuted ? 'text-red-400 border-red-900/50 bg-red-900/10' : 'text-slate-400 border-slate-800 hover:text-white bg-slate-900'}`}
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05" 
                value={volume} 
                onChange={handleVolumeChange} 
                className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                aria-label="Volume slider"
              />
            </div>

            <button onClick={handleToggleSpeed} className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl border border-slate-800 active:scale-95 transition-all flex items-center gap-2 outline-none">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">SPD</span>
              <span className="text-[10px] font-black min-w-[2rem] text-center text-blue-400">{playbackSpeed}x</span>
            </button>
          </div>
        </div>

        {/* Info Row: Duration counter directly beneath controls on the left */}
        <div className="flex items-center justify-between px-1">
          <div className="text-[12px] font-black text-slate-100 font-mono tracking-tighter uppercase">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
          <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
            {mimeType.split('/')[1]?.split(';')[0]?.toUpperCase() || 'MEDIA'}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Audio Visualizer Component
 */
const AudioVisualizer: React.FC<{ stream: MediaStream | null, isRecording?: boolean }> = ({ stream, isRecording = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!stream || !canvasRef.current) return;
    
    // Reuse or create audio context with explicit suspension check
    if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const audioCtx = audioCtxRef.current;
    
    // Resume context if suspended (common browser behavior)
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const pulse = isRecording ? (Math.sin(Date.now() / 300) * 0.3 + 0.7) : 1;
      
      if (isRecording) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const grad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, canvas.width / 1.5);
        grad.addColorStop(0, `rgba(239, 68, 68, ${0.15 * pulse})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        if (isRecording) {
          ctx.fillStyle = `rgba(239, 68, 68, ${(0.6 + (dataArray[i] / 255) * 0.4) * pulse})`;
          ctx.shadowBlur = 25 * pulse;
          ctx.shadowColor = 'rgba(239, 68, 68, 0.9)';
        } else {
          ctx.fillStyle = `rgba(59, 130, 246, ${dataArray[i] / 255})`;
          ctx.shadowBlur = 0;
        }
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    draw();
    return () => {
      cancelAnimationFrame(animationRef.current);
      source.disconnect();
      analyser.disconnect();
    };
  }, [stream, isRecording]);

  // Handle final cleanup only on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" width={400} height={200} />;
};

const RecordTool: React.FC = () => {
  const [recordMode, setRecordMode] = useState<RecordMode>('video');
  const [videoQuality, setVideoQuality] = useState<QualityLevel>('medium');
  const [audioQuality, setAudioQuality] = useState<QualityLevel>('medium');
  const [resolution, setResolution] = useState<VideoResolution>('720p');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [currentPlayback, setCurrentPlayback] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoadingDB, setIsLoadingDB] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isWaitingPermissions, setIsWaitingPermissions] = useState(false);
  
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const getFileDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const element = document.createElement(file.type.startsWith('video') ? 'video' : 'audio');
      element.preload = 'metadata';
      element.onloadedmetadata = () => {
        window.URL.revokeObjectURL(element.src);
        resolve(formatTime(element.duration));
      };
      element.onerror = () => resolve("--:--");
      element.src = URL.createObjectURL(file);
    });
  };

  const syncPendingRecordings = async () => {
    if (!navigator.onLine || isSyncing) return;
    setIsSyncing(true);
    try {
      const pending = await getPendingUploads();
      if (pending.length === 0) { setIsSyncing(false); return; }
      for (const rec of pending) {
        setRecordings(prev => prev.map(r => r.id === rec.id ? { ...r, syncing: true } : r));
        await new Promise(resolve => setTimeout(resolve, 2000));
        await updateRecordingStatus(rec.id, { uploaded: true, syncing: false });
        setRecordings(prev => prev.map(r => r.id === rec.id ? { ...r, uploaded: true, syncing: false } : r));
      }
    } catch (err) { console.error("Sync failed:", err); } finally { setIsSyncing(false); }
  };

  useEffect(() => {
    const handleOnline = () => syncPendingRecordings();
    window.addEventListener('online', handleOnline);
    if (navigator.onLine) syncPendingRecordings();
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => setRecordingSeconds(s => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingSeconds(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording]);

  const activeRecording = recordings.find(r => r.url === currentPlayback);

  useEffect(() => {
    if (videoPreviewRef.current && stream && recordMode === 'video') {
      videoPreviewRef.current.srcObject = stream;
    }
  }, [stream, recordMode]);

  const initStream = async (mode: RecordMode, res: VideoResolution, userRequested = false) => {
    if (!window.isSecureContext) {
      setCameraError("SECURE_CONTEXT_REQUIRED");
      setIsWaitingPermissions(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("NOT_SUPPORTED");
      setIsWaitingPermissions(false);
      return;
    }

    setCameraError(null);
    if (stream) { 
        stream.getTracks().forEach(track => track.stop()); 
        setStream(null); 
    }
    
    if (userRequested) setIsWaitingPermissions(true);
    
    await new Promise(resolve => setTimeout(resolve, 150));

    const preferredConstraints: MediaStreamConstraints = { 
      video: mode === 'video' ? { 
          facingMode: { ideal: 'environment' }, 
          width: { ideal: VIDEO_RESOLUTIONS[res].width }, 
          height: { ideal: VIDEO_RESOLUTIONS[res].height } 
      } : false, 
      audio: true
    };

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia(preferredConstraints);
      setStream(mediaStream);
      if (videoPreviewRef.current && mode === 'video') {
          videoPreviewRef.current.srcObject = mediaStream;
      }
      setIsWaitingPermissions(false);
    } catch (err: any) {
      console.warn("Hardware access failed:", err.name);
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ 
          video: mode === 'video', 
          audio: true 
        });
        setStream(fallbackStream);
        if (videoPreviewRef.current && mode === 'video') {
          videoPreviewRef.current.srcObject = fallbackStream;
        }
        setIsWaitingPermissions(false);
      } catch (e: any) {
        if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError' || e.name === 'SecurityError') {
          setCameraError("ACCESS_DENIED");
        } else if (e.name === 'NotFoundError' || e.name === 'DevicesNotFoundError') {
          setCameraError("NOT_FOUND");
        } else {
          setCameraError("UNKNOWN_ERROR");
        }
        setIsWaitingPermissions(false);
      }
    }
  };

  useEffect(() => {
    if (!isRecording && !cameraError && stream) {
      initStream(recordMode, resolution);
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [recordMode, resolution]);

  useEffect(() => {
    const initApp = async () => {
      try {
        const stored = await getAllRecordings();
        const formatted = stored.map(s => ({ ...s, url: URL.createObjectURL(s.blob), blob: s.blob }));
        setRecordings(formatted);
      } catch (err) { console.error("Failed to load recordings from DB:", err); } finally { setIsLoadingDB(false); }
    };
    initApp();
    return () => {
      recordings.forEach(rec => URL.revokeObjectURL(rec.url));
    };
  }, []);

  const handleGrantAccess = () => {
    initStream(recordMode, resolution, true);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsImporting(true);
    const newItems: Recording[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const durationStr = await getFileDuration(file);
      const recordingId = (Date.now() + i).toString();
      const url = URL.createObjectURL(file);
      const newRecording: Recording & { blob: Blob } = {
        id: recordingId, 
        url, 
        timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        mimeType: file.type, 
        location: "Imported Evidence", 
        duration: durationStr, 
        uploaded: false, 
        syncing: false, 
        blob: file
      };
      
      try {
        await saveRecording(newRecording);
        newItems.push(newRecording as Recording);
      } catch (err) {
        console.error("Import failed for file:", file.name, err);
      }
    }

    setRecordings(prev => [...newItems, ...prev]);
    if (newItems.length > 0) setCurrentPlayback(newItems[0].url);
    setIsImporting(false);
    if (navigator.onLine) syncPendingRecordings();
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startRecording = async () => {
    if (!stream) {
      await initStream(recordMode, resolution, true);
    }
    if (!stream) return;

    try {
      startTimeRef.current = Date.now();
      const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
      const mimeType = types.find(type => MediaRecorder.isTypeSupported(type)) || undefined;
      
      const recorder = new MediaRecorder(stream, { 
          mimeType, 
          audioBitsPerSecond: AUDIO_BITRATES[audioQuality].value, 
          videoBitsPerSecond: recordMode === 'video' ? VIDEO_BITRATES[videoQuality].value : undefined
      });
      
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        const durationMs = Date.now() - startTimeRef.current;
        const durationStr = formatTime(durationMs / 1000);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        const url = URL.createObjectURL(blob);
        const newRecording: Recording & { blob?: Blob } = {
          id: Date.now().toString(), url, timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          mimeType: recorder.mimeType, duration: durationStr, uploaded: false, syncing: false, blob: blob
        };
        try { await saveRecording({ ...newRecording, blob }); } catch (dbErr) {}
        setRecordings(prev => [newRecording as Recording, ...prev]);
        setCurrentPlayback(url);
        if (navigator.onLine) syncPendingRecordings();
      };
      recorder.start();
      setIsRecording(true);
      setCurrentPlayback(null);
    } catch (err) { 
      alert("Recording failed to start. Ensure hardware access is granted."); 
    }
  };

  const stopRecording = () => { if (mediaRecorderRef.current && isRecording) { mediaRecorderRef.current.stop(); setIsRecording(false); } };

  const handleCopyLink = async (id: string, url: string) => {
    try { await navigator.clipboard.writeText(url); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); } catch (err) {}
  };

  const handleDownloadInternal = (url: string, id: string, mimeType: string, timestamp?: string) => {
    const link = document.createElement('a');
    link.href = url;
    const extension = mimeType.split('/')[1]?.split(';')[0] || (mimeType.includes('video') ? 'webm' : 'opus');
    const safeDate = timestamp?.replace(/[/:\s]/g, '_') || 'vault';
    link.download = `SafeNeighbor_Evidence_${id}_${safeDate}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteClick = (id: string, url: string) => {
    if (confirmDeleteId === id) {
      deleteRecordingFromDB(id).then(() => {
        URL.revokeObjectURL(url);
        setRecordings(prev => prev.filter(rec => rec.id !== id));
        if (currentPlayback === url) setCurrentPlayback(null);
      }).finally(() => setConfirmDeleteId(null));
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(prev => prev === id ? null : prev), 3000);
    }
  };

  const renderErrorState = () => {
    if (!cameraError) return null;

    let errorTitle = "Access Blocked";
    let errorDesc = "Hardware permissions are required for documentation.";
    let showHelp = false;

    if (cameraError === 'ACCESS_DENIED') {
      errorTitle = "Permissions Denied";
      errorDesc = "To record, enable camera/mic in browser settings.";
      showHelp = true;
    } else if (cameraError === 'NOT_FOUND') {
      errorTitle = "Hardware Unseen";
      errorDesc = "No functional camera or microphone detected.";
    } else if (cameraError === 'SECURE_CONTEXT_REQUIRED') {
      errorTitle = "Security Error";
      errorDesc = "Recording requires a secure HTTPS connection.";
    }

    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/98 backdrop-blur-xl p-8 text-center animate-in fade-in z-50">
        <span className="text-6xl mb-6 shadow-2xl rounded-full" aria-hidden="true">🚫</span>
        <h4 className="text-xl font-black text-white uppercase mb-3 tracking-tight">{errorTitle}</h4>
        <p className="text-slate-400 text-sm mb-8 max-w-xs mx-auto leading-relaxed font-medium">
          {errorDesc}
        </p>
        
        <div className="flex flex-col gap-4 w-full max-w-[240px]">
          {cameraError !== 'SECURE_CONTEXT_REQUIRED' && (
            <button 
              onClick={handleGrantAccess} 
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase shadow-xl active:scale-95 transition-all"
            >
              🔄 RETRY ACCESS
            </button>
          )}
          
          {showHelp && (
            <div className="mt-6 p-6 bg-slate-950/80 rounded-2xl border border-slate-800 text-[10px] text-left space-y-3">
              <p className="font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">How to Restore:</p>
              <ul className="space-y-2 text-slate-400 font-medium">
                <li>Tap the Lock icon in address bar.</li>
                <li>Set Camera & Mic to 'Allow'.</li>
                <li>Refresh the page.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl overflow-hidden min-h-[400px] flex flex-col">
        <div className="bg-slate-950/50 -mx-6 -mt-6 p-4 mb-6 border-b border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button onClick={() => !isRecording && setRecordMode('video')} disabled={isRecording} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${recordMode === 'video' ? 'bg-red-700 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Video</button>
              <button onClick={() => !isRecording && setRecordMode('audio')} disabled={isRecording} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${recordMode === 'audio' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Audio</button>
              <button 
                onClick={() => !isRecording && fileInputRef.current?.click()} 
                disabled={isRecording || isImporting} 
                className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-blue-950/20 border border-blue-900/30"
              >
                {isImporting ? '⌛ Importing...' : '📁 Import Media'}
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="video/*,audio/*" multiple onChange={handleFileSelect} />
            </div>
            <div className="flex items-center gap-3">
              {isSyncing && <span className="text-[9px] font-black text-blue-400 animate-pulse bg-blue-900/10 px-2 py-1 rounded border border-blue-900/30">CLOUD SYNC ACTIVE</span>}
              {isRecording && (
                <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-full border border-red-900/50 shadow-inner">
                  <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
                  <span className="text-[11px] font-mono font-black text-red-500 tracking-wider uppercase">REC {formatTime(recordingSeconds)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={`relative aspect-video bg-black rounded-2xl overflow-hidden mb-6 border transition-all duration-500 shadow-inner flex-grow flex items-center justify-center ${isRecording ? 'border-red-600 ring-4 ring-red-600/20 shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'border-slate-800'}`}>
          {renderErrorState()}
          
          {isWaitingPermissions && !cameraError && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-sm z-40 text-center p-8">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
                <h4 className="text-white font-black text-sm uppercase tracking-tight mb-2">Initializing Media</h4>
                <p className="text-slate-400 text-xs font-medium max-w-[200px] leading-relaxed">Waiting for hardware response...</p>
             </div>
          )}

          {stream && !cameraError ? (
            recordMode === 'video' ? (
              <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full relative flex items-center justify-center">
                <AudioVisualizer stream={stream} isRecording={isRecording} />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                  <span className={`text-5xl mb-2 ${isRecording ? 'animate-bounce scale-110' : ''}`} aria-hidden="true">🎙️</span>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${isRecording ? 'text-red-500' : 'text-blue-400'}`}>
                    {isRecording ? 'RECORDING AUDIO' : 'Mic Active'}
                  </p>
                </div>
              </div>
            )
          ) : !cameraError && !isWaitingPermissions && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 p-8 text-center">
              <div className="w-24 h-24 bg-blue-900/10 rounded-full flex items-center justify-center mb-6 border-2 border-blue-900/20">
                <span className="text-5xl opacity-80">{recordMode === 'video' ? '📸' : '🎙️'}</span>
              </div>
              <h4 className="text-white font-black text-base uppercase tracking-tight mb-2">Initialize Hardware</h4>
              <p className="text-slate-500 text-xs mb-8 max-w-[240px] font-medium leading-relaxed">Permission required to document encounters.</p>
              <button 
                onClick={handleGrantAccess} 
                className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl border border-blue-400/20 text-[11px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
              >
                Allow Access & Preview
              </button>
            </div>
          )}
        </div>
        
        <button 
          onClick={isRecording ? stopRecording : startRecording} 
          disabled={!stream && !isRecording}
          className={`w-full py-5 rounded-2xl font-black text-xl shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed ${isRecording ? 'bg-red-600 text-white ring-4 ring-red-600/30 animate-pulse' : 'bg-red-700 text-white hover:bg-red-800'}`}
        >
          {isRecording ? '⏹️ STOP DOCUMENTATION' : `🔴 START ${recordMode === 'video' ? 'VIDEO' : 'AUDIO'} RECORDING`}
        </button>

        {currentPlayback && activeRecording && (
          <div className="mt-6">
            <CustomPlayer 
              url={currentPlayback} 
              id={activeRecording.id} 
              location={activeRecording.location} 
              timestamp={activeRecording.timestamp}
              mimeType={activeRecording.mimeType} 
              onClose={() => setCurrentPlayback(null)} 
              onDelete={() => handleDeleteClick(activeRecording.id, activeRecording.url)} 
              onCopy={() => handleCopyLink(activeRecording.id, activeRecording.url)} 
              copied={copiedId === activeRecording.id} 
              confirmDelete={confirmDeleteId === activeRecording.id} 
              isMain={true} 
            />
          </div>
        )}
      </div>

      {!isRecording && (
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl animate-in fade-in duration-300">
          <div className="space-y-8">
            <div className="p-4 bg-slate-950/50 rounded-2xl border border-dashed border-slate-800 flex flex-col items-center gap-4 text-center">
              <span className="text-4xl" aria-hidden="true">📥</span>
              <div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest">Local Evidence Vault</h4>
                <p className="text-slate-500 text-[10px] mt-1">Import existing media to keep them safe in encrypted storage.</p>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
              >
                📁 Select Files to Import
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-500 text-lg">⚙️</span>
                <h4 className="text-white font-black text-sm uppercase tracking-tight">Capture Quality Presets</h4>
              </div>

              {recordMode === 'video' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Hardware Resolution</span>
                    <div className="flex gap-2">
                      {(['480p', '720p', '1080p'] as VideoResolution[]).map((r) => (
                        <button key={r} onClick={() => setResolution(r)} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase border transition-all ${resolution === r ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                          {VIDEO_RESOLUTIONS[r].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {recordings.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-slate-100 font-bold text-lg flex items-center gap-2"><span>📜</span> Vault</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recordings.map((rec) => (
              <div key={rec.id} className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-lg group hover:border-slate-700 transition-colors flex flex-col h-full">
                <CustomPlayer url={rec.url} id={rec.id} location={rec.location} timestamp={rec.timestamp} mimeType={rec.mimeType} />
                <div className="px-1 mt-4 mb-4 flex-grow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] grayscale group-hover:grayscale-0 transition-all" aria-hidden="true">📅</span>
                        <span className="text-[10px] font-black text-slate-100 uppercase tracking-tight">{rec.timestamp}</span>
                      </div>
                      {rec.duration && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] grayscale group-hover:grayscale-0 transition-all" aria-hidden="true">⏱️</span>
                          <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{rec.duration}</span>
                        </div>
                      )}
                    </div>
                    <span className={`shrink-0 px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest ${rec.mimeType.startsWith('video/') ? 'bg-red-900/40 text-red-400 border border-red-900/30' : 'bg-blue-900/40 text-blue-400 border border-blue-900/30'}`}>
                      {rec.mimeType.startsWith('video/') ? 'VIDEO' : 'AUDIO'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 pt-4 border-t border-slate-800/50">
                  <button 
                    onClick={() => handleDownloadInternal(rec.url, rec.id, rec.mimeType, rec.timestamp)} 
                    className="w-10 h-10 bg-slate-950 hover:bg-blue-600 hover:text-white text-blue-400 rounded-full border border-slate-800 hover:border-blue-500 transition-all flex items-center justify-center shadow-inner active:scale-90 focus:ring-2 focus:ring-blue-500 outline-none"
                    aria-label="Download evidence"
                  >
                    <span className="text-sm">💾</span>
                  </button>
                  <button onClick={() => handleCopyLink(rec.id, rec.url)} className={`text-[9px] font-black uppercase transition-colors px-3 py-2 rounded-lg border border-slate-800 hover:bg-slate-800 ${copiedId === rec.id ? 'text-green-400 border-green-900/30 bg-green-950/20' : 'text-slate-400 hover:text-white'}`}>
                    {copiedId === rec.id ? '✓ COPIED' : '🔗 LINK'}
                  </button>
                  <button onClick={() => handleDeleteClick(rec.id, rec.url)} className={`ml-auto text-[9px] font-black uppercase transition-all px-3 py-2 rounded-lg border ${confirmDeleteId === rec.id ? 'text-white bg-red-600 border-red-400 animate-pulse' : 'text-red-400 border-red-900/30 hover:bg-red-950/20'}`}>
                    {confirmDeleteId === rec.id ? 'CONFIRM?' : 'DELETE'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {isLoadingDB && <p className="text-center text-xs text-slate-400 animate-pulse uppercase font-black">Syncing Vault...</p>}
    </div>
  );
};

export default RecordTool;