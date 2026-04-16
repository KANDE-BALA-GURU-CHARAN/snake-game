import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { DUMMY_TRACKS } from '../constants';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full h-full flex items-center px-8 gap-10">
      {/* Current Track Display */}
      <div className="flex items-center gap-4 w-[280px] flex-shrink-0">
        <motion.div 
          key={currentTrack.id}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-12 h-12 rounded-lg overflow-hidden border border-[var(--neon-cyan)] flex-shrink-0"
        >
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="flex flex-col overflow-hidden">
          <motion.div 
            key={`title-${currentTrack.id}`}
            className="text-sm font-bold truncate"
          >
            {currentTrack.title}
          </motion.div>
          <motion.div 
            key={`artist-${currentTrack.id}`}
            className="text-xs text-[var(--text-dim)] truncate"
          >
            {currentTrack.artist}
          </motion.div>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex-1 flex flex-col items-center gap-2">
        <div className="flex items-center gap-8">
          <button 
            onClick={handlePrev}
            className="text-[var(--text-dim)] hover:text-white transition-colors"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(255,255,255,0.3)]"
          >
            {isPlaying ? <Pause size={24} fill="black" /> : <Play size={24} fill="black" className="ml-1" />}
          </button>
          
          <button 
            onClick={handleNext}
            className="text-[var(--text-dim)] hover:text-white transition-colors"
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>

        <div className="w-full max-w-md flex flex-col gap-1">
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden cursor-pointer group relative">
            <motion.div 
              className="h-full bg-[var(--neon-cyan)] shadow-[0_0_8px_var(--neon-cyan)] relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white]" />
            </motion.div>
          </div>
          <div className="flex justify-between">
            <span className="text-[10px] font-mono text-white/40">
              {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}
            </span>
            <span className="text-[10px] font-mono text-white/40">
              {audioRef.current ? formatTime(audioRef.current.duration) : '0:00'}
            </span>
          </div>
        </div>
      </div>

      {/* Utility Controls */}
      <div className="w-[280px] flex justify-end gap-6 text-white/40">
        <button className="hover:text-white transition-colors">
          <Volume2 size={20} />
        </button>
        <button className="hover:text-white transition-colors">
          <Music size={20} />
        </button>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
    </div>
  );
}


function formatTime(seconds: number) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
