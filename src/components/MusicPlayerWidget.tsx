import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Music, Play, Pause, Sparkles } from 'lucide-react';
import { audio } from '../utils/audio';

interface MusicPlayerWidgetProps {
  isMuted: boolean;
  onToggleMute: () => void;
  screen: string;
}

export default function MusicPlayerWidget({ isMuted, onToggleMute, screen }: MusicPlayerWidgetProps) {
  const [hasStarted, setHasStarted] = useState(!isMuted);
  const [volume, setVolume] = useState(20);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);

  // Synchronize starts and volume
  useEffect(() => {
    if (!isMuted) {
      setHasStarted(true);
    }
  }, [isMuted]);

  useEffect(() => {
    setVolume(Math.round(audio.getVolume() * 100));
  }, []);

  // Generate floating sparkles around the button when music is playing
  useEffect(() => {
    if (isMuted) {
      setSparkles([]);
      return;
    }

    const interval = setInterval(() => {
      const newSparkle = {
        id: Date.now(),
        x: (Math.random() - 0.5) * 70, // Random offsets around the button
        y: (Math.random() - 0.5) * 70,
      };
      setSparkles((prev) => [...prev.slice(-3), newSparkle]); // Keep at most 4 sparkles
    }, 2000);

    return () => clearInterval(interval);
  }, [isMuted]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setVolume(val);
    audio.setVolume(val / 100);
  };

  const handleToggle = () => {
    if (!hasStarted) {
      setHasStarted(true);
      // Tap Turn on music: start playback from beginning with 2s fade-in
      audio.setVolume(0.20);
      setVolume(20);
      audio.startMusic(true);
      onToggleMute(); // unmute in parent
    } else {
      onToggleMute();
    }
  };

  const isPlaying = !isMuted;
  const isFirstScreenMuted = screen === 'opening' && !hasStarted;

  return (
    <motion.div
      className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 select-none flex items-center justify-end"
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 220, damping: 22 }}
    >
      <div 
        className="relative flex items-center gap-1.5 p-1 rounded-full group cursor-pointer"
        onMouseEnter={() => !isFirstScreenMuted && setShowVolumeSlider(true)}
        onMouseLeave={() => setShowVolumeSlider(false)}
      >
        {/* Soft pulsing aura while playing */}
        {isPlaying && (
          <motion.div
            className="absolute -inset-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 blur-md pointer-events-none"
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: 'easeInOut'
            }}
          />
        )}

        {/* Floating sparkles animation */}
        <AnimatePresence>
          {sparkles.map((sp) => (
            <motion.div
              key={sp.id}
              className="absolute text-pink-400 pointer-events-none z-50"
              style={{ left: `calc(50% + ${sp.x}px)`, top: `calc(50% + ${sp.y}px)` }}
              initial={{ opacity: 0, scale: 0, rotate: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.1, 0], rotate: [0, 45, 90] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            >
              <Sparkles className="w-3.5 h-3.5 fill-pink-400/20" />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Expandable Volume Slider */}
        <AnimatePresence>
          {showVolumeSlider && !isFirstScreenMuted && (
            <motion.div
              className="hidden sm:flex items-center gap-2 bg-[#12081a]/90 border border-white/10 backdrop-blur-2xl rounded-full px-4 h-11 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.5)] mr-1 origin-right"
              initial={{ width: 0, opacity: 0, scale: 0.8 }}
              animate={{ width: 'auto', opacity: 1, scale: 1 }}
              exit={{ width: 0, opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            >
              <Volume2 className="w-4 h-4 text-pink-300 shrink-0" />
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
              />
              <span className="text-[10px] font-mono font-bold text-pink-200 w-7 text-right shrink-0">
                {volume}%
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsible main player button */}
        <motion.button
          id="music-toggle-btn"
          onClick={handleToggle}
          layout
          className={`relative h-11 sm:h-12 border border-white/10 bg-white/[0.04] backdrop-blur-3xl shadow-[0_12px_40px_-8px_rgba(0,0,0,0.4)] hover:shadow-[0_16px_48px_-6px_rgba(255,95,157,0.25)] hover:border-pink-400/40 hover:bg-white/[0.08] transition-all duration-300 cursor-pointer text-white flex items-center justify-center overflow-hidden
            ${isFirstScreenMuted 
              ? 'px-5 rounded-full bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-400/30' 
              : 'w-11 sm:w-12 rounded-full'
            }`}
          title={isFirstScreenMuted ? "Musiqani yoqish" : (isMuted ? "Musiqani yoqish" : "Musiqani o'chirish")}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Circular rotating light ring when music is active */}
          {isPlaying && !isFirstScreenMuted && (
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 48 48">
              <motion.circle
                cx="24"
                cy="24"
                r="22"
                stroke="url(#musicGradient)"
                strokeWidth="1.5"
                fill="none"
                strokeDasharray="138"
                animate={{
                  strokeDashoffset: [138, 0],
                  rotate: [0, 360]
                }}
                transition={{
                  strokeDashoffset: { duration: 2.2, ease: 'easeOut' },
                  rotate: { repeat: Infinity, duration: 15, ease: 'linear' }
                }}
              />
              <defs>
                <linearGradient id="musicGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF5F9D" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </svg>
          )}

          {/* Render content based on screen and state */}
          <motion.div 
            className="flex items-center justify-center gap-2 font-medium tracking-wide text-xs"
            layout="position"
          >
            {isFirstScreenMuted ? (
              <>
                <motion.span 
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="inline-block"
                >
                  🎵
                </motion.span>
                <span className="font-semibold text-pink-200">Turn on music</span>
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping ml-1" />
              </>
            ) : (
              <div className="flex items-center justify-center gap-1">
                {isMuted ? (
                  <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                ) : (
                  <Pause className="w-4 h-4 fill-white text-white" />
                )}
                
                {/* Mini Equalizer animation */}
                <div className="flex items-end gap-[2px] h-3 w-4 justify-center">
                  {[1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      className="w-[2px] bg-pink-400 rounded-full"
                      animate={isPlaying ? {
                        height: [3, i === 1 ? 11 : i === 2 ? 14 : 8, 3]
                      } : {
                        height: 3
                      }}
                      transition={isPlaying ? {
                        duration: i === 1 ? 0.6 : i === 2 ? 0.45 : 0.7,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.12
                      } : {
                        duration: 0.2
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.button>

        {/* Mobile Volume Toggle Button */}
        {!isFirstScreenMuted && (
          <motion.button
            id="music-volume-mobile-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowVolumeSlider((prev) => !prev);
            }}
            className="flex sm:hidden items-center justify-center w-11 h-11 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-3xl text-pink-300 hover:text-white hover:border-pink-400/40 hover:bg-white/[0.08] transition-all duration-300 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.4)] cursor-pointer shrink-0"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            title="Ovozni sozlash"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-pink-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-pink-300" />
            )}
          </motion.button>
        )}
      </div>

      {/* Touch-friendly expandable volume control slider for mobile */}
      {showVolumeSlider && !isFirstScreenMuted && (
        <div className="block sm:hidden absolute top-14 right-2 bg-[#12081a]/95 border border-white/10 backdrop-blur-2xl rounded-full px-3 py-2 shadow-2xl flex items-center gap-1.5 z-40">
          <Volume2 className="w-3.5 h-3.5 text-pink-300" />
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeChange}
            className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
          />
          <span className="text-[9px] font-mono font-bold text-pink-200">
            {volume}%
          </span>
        </div>
      )}
    </motion.div>
  );
}
