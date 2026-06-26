import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import { Heart, Sparkles, ChevronRight, Calendar, Edit2 } from 'lucide-react';
import { audio } from '../utils/audio';

interface HeroProps {
  onStart: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function Hero({ onStart, isMuted, onToggleMute }: HeroProps) {
  const [sarvinozText, setSarvinozText] = useState('');
  const [showSubtext, setShowSubtext] = useState(false);
  const targetName = "Sarvinoz";

  // Persistent customizable milestone anniversary date
  const [customDate, setCustomDate] = useState(() => {
    return localStorage.getItem('love_milestone_date') || '2024-10-14';
  });
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [dateInputVal, setDateInputVal] = useState(customDate);

  const [timeSince, setTimeSince] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Typewriter effect for target name
  useEffect(() => {
    const delayTimer = setTimeout(() => {
      let index = 0;
      const interval = setInterval(() => {
        setSarvinozText((prev) => prev + targetName[index]);
        index++;
        if (index >= targetName.length) {
          clearInterval(interval);
          setTimeout(() => {
            setShowSubtext(true);
            audio.playBell();
          }, 400);
        }
      }, 150);

      return () => clearInterval(interval);
    }, 1200);

    return () => clearTimeout(delayTimer);
  }, []);

  // Save custom date to localStorage
  useEffect(() => {
    localStorage.setItem('love_milestone_date', customDate);
  }, [customDate]);

  // Live timer calculations
  useEffect(() => {
    const calculateTime = () => {
      const difference = Date.now() - new Date(customDate + 'T00:00:00').getTime();
      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeSince({ days, hours, minutes, seconds });
      } else {
        setTimeSince({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [customDate]);

  const handleStartClick = () => {
    if (isMuted) {
      onToggleMute();
    } else {
      audio.startMusic();
    }
    onStart();
  };

  const handleDateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dateInputVal) {
      setCustomDate(dateInputVal);
      setIsEditingDate(false);
      audio.playPop();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto px-1 sm:px-4">
      <GlassCard className="text-center relative w-full">
        {/* Floating animated sparkles */}
        <motion.div
          className="absolute -top-3 right-10 text-pink-400 opacity-60 pointer-events-none"
          animate={{ y: [0, -10, 0], scale: [1, 1.2, 1], rotate: [0, 15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Sparkles className="w-5 h-5 fill-pink-400/25" />
        </motion.div>

        {/* Large pulsing beating luxury heart */}
        <motion.div 
          className="flex justify-center mb-5 sm:mb-8"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
        >
          <div className="relative">
            <Heart className="w-12 h-12 sm:w-16 sm:h-16 text-[#FF5F9D] fill-[#FF5F9D] filter drop-shadow-[0_0_12px_rgba(255,95,157,0.5)]" />
            
            {/* Soft ripple circles */}
            <motion.div 
              className="absolute inset-0 w-12 h-12 sm:w-16 sm:h-16 text-[#FF5F9D] fill-[#FF5F9D] opacity-20"
              animate={{ scale: [1, 1.5, 1], opacity: [0.35, 0, 0.35] }}
              transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
            >
              <Heart className="w-12 h-12 sm:w-16 sm:h-16 text-[#FF5F9D] fill-[#FF5F9D]" />
            </motion.div>
          </div>
        </motion.div>

        {/* Introductory phrase */}
        <motion.p
          className="text-pink-300/60 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] mb-2 sm:mb-3 font-mono"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          Siz uchun maxsus...
        </motion.p>

        {/* Typewritten Target Name */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-none min-h-[50px] sm:min-h-[70px] flex items-center justify-center font-sans mb-3 sm:mb-4">
          <span className="bg-gradient-to-r from-[#FF5F9D] via-[#FF8DB8] to-[#9333EA] bg-clip-text text-transparent filter drop-shadow-[0_2px_12px_rgba(255,95,157,0.25)]">
            {sarvinozText}
          </span>
          {/* Pulsing blinking typewriter cursor */}
          <motion.span
            className="inline-block w-1 h-8 sm:h-12 ml-1.5 bg-[#FF5F9D] rounded-full"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ repeat: Infinity, duration: 0.8, ease: 'easeInOut' }}
          />
        </h1>

        {/* Narrative subtext and Call to Action */}
        <div className="mt-4 sm:mt-6 flex flex-col justify-between">
          <div>
            {showSubtext && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-4 sm:space-y-5"
              >
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-purple-100 text-base sm:text-lg md:text-xl font-medium tracking-wide">
                    Kichkina va samimiy sayohat...
                  </p>
                  <p className="text-purple-300/70 text-[11px] sm:text-xs md:text-sm font-light max-w-sm mx-auto leading-relaxed px-2">
                    Har bir bosqichni o'tib, kichik syurprizimiz tomon yo'l oling.
                  </p>
                </div>

                {/* Elegant dynamic "Time since we met" romantic counter */}
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 sm:p-5 max-w-md mx-auto shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF5F9D]/5 via-transparent to-purple-500/5 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                  
                  <div className="flex items-center justify-between mb-3.5 px-1 relative z-10">
                    <span className="text-[10px] sm:text-xs font-bold text-pink-300/80 tracking-widest uppercase flex items-center gap-1.5">
                      <Heart className="w-3 h-3 text-[#FF5F9D] animate-pulse fill-[#FF5F9D]" />
                      Tanishgan kunimizdan buyon
                    </span>
                    
                    <button
                      onClick={() => {
                        setIsEditingDate(!isEditingDate);
                        audio.playPop();
                      }}
                      className="text-[10px] text-purple-300/50 hover:text-pink-300 transition-colors flex items-center gap-1 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-full cursor-pointer select-none"
                    >
                      <Edit2 className="w-2.5 h-2.5" />
                      O'zgartirish
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {isEditingDate ? (
                      <motion.form
                        onSubmit={handleDateSubmit}
                        key="edit-date-form"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="flex flex-col sm:flex-row items-center gap-2 relative z-10"
                      >
                        <div className="relative w-full">
                          <input
                            type="date"
                            value={dateInputVal}
                            onChange={(e) => setDateInputVal(e.target.value)}
                            max={new Date().toISOString().split('T')[0]}
                            className="w-full bg-[#1c0e2a] border border-pink-500/20 rounded-xl px-3 py-2 text-xs text-pink-100 outline-none focus:border-pink-500/50 transition-colors shadow-inner"
                          />
                          <Calendar className="w-3.5 h-3.5 text-pink-400 absolute right-3 top-2.5 pointer-events-none" />
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button
                            type="submit"
                            className="flex-1 sm:flex-none bg-gradient-to-r from-[#FF5F9D] to-[#9333EA] text-white text-[11px] font-bold px-4 py-2 rounded-xl hover:shadow-[0_4px_12px_rgba(255,95,157,0.3)] transition-all cursor-pointer"
                          >
                            Saqlash
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingDate(false);
                              setDateInputVal(customDate);
                              audio.playPop();
                            }}
                            className="flex-1 sm:flex-none bg-white/5 hover:bg-white/10 text-purple-200 text-[11px] font-bold px-3 py-2 rounded-xl transition-all cursor-pointer"
                          >
                            Bekor qilish
                          </button>
                        </div>
                      </motion.form>
                    ) : (
                      <motion.div
                        key="counter-values"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="grid grid-cols-4 gap-2 relative z-10"
                      >
                        {/* Days */}
                        <div className="bg-[#12081c]/55 border border-white/[0.03] rounded-xl py-2.5 px-1 flex flex-col items-center">
                          <span className="text-xl sm:text-2xl font-black text-pink-200 tracking-tight font-mono">
                            {timeSince.days}
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-medium text-purple-300/60 uppercase tracking-widest mt-0.5">
                            Kun
                          </span>
                        </div>
                        {/* Hours */}
                        <div className="bg-[#12081c]/55 border border-white/[0.03] rounded-xl py-2.5 px-1 flex flex-col items-center">
                          <span className="text-xl sm:text-2xl font-black text-rose-300 tracking-tight font-mono">
                            {timeSince.hours.toString().padStart(2, '0')}
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-medium text-purple-300/60 uppercase tracking-widest mt-0.5">
                            Soat
                          </span>
                        </div>
                        {/* Minutes */}
                        <div className="bg-[#12081c]/55 border border-white/[0.03] rounded-xl py-2.5 px-1 flex flex-col items-center">
                          <span className="text-xl sm:text-2xl font-black text-[#FF8DB8] tracking-tight font-mono">
                            {timeSince.minutes.toString().padStart(2, '0')}
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-medium text-purple-300/60 uppercase tracking-widest mt-0.5">
                            Daqiqa
                          </span>
                        </div>
                        {/* Seconds */}
                        <div className="bg-[#12081c]/55 border border-white/[0.03] rounded-xl py-2.5 px-1 flex flex-col items-center">
                          <motion.span 
                            className="text-xl sm:text-2xl font-black text-purple-300 tracking-tight font-mono"
                            key={timeSince.seconds}
                            initial={{ scale: 0.96, opacity: 0.8 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            {timeSince.seconds.toString().padStart(2, '0')}
                          </motion.span>
                          <span className="text-[9px] sm:text-[10px] font-medium text-purple-300/60 uppercase tracking-widest mt-0.5 animate-pulse">
                            Soniya
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-6 sm:mt-8">
            {showSubtext && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              >
                <GradientButton onClick={handleStartClick} className="w-full sm:w-auto px-8 sm:px-12">
                  <span>Sayohatni boshlash</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </GradientButton>
              </motion.div>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
