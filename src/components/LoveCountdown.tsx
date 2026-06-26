import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { Clock, Heart, Sparkles } from 'lucide-react';

interface LoveCountdownProps {
  durationSeconds: number; // The exact elapsed seconds
}

export default function LoveCountdown({ durationSeconds }: LoveCountdownProps) {
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const [displayCenti, setDisplayCenti] = useState(0);
  const [displayMinutes, setDisplayMinutes] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    // Total duration in milliseconds
    const targetMs = durationSeconds * 1000;
    const startTime = performance.now();

    let animFrameId: number;

    const updateTimer = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= targetMs) {
        // Clamp to exact target
        const mins = Math.floor(durationSeconds / 60);
        const secs = Math.floor(durationSeconds % 60);
        const centi = Math.floor((durationSeconds % 1) * 100);

        setDisplayMinutes(mins);
        setDisplaySeconds(secs);
        setDisplayCenti(centi);
        setIsCompleted(true);
      } else {
        const currentTotalSecs = elapsed / 1000;
        const mins = Math.floor(currentTotalSecs / 60);
        const secs = Math.floor(currentTotalSecs % 60);
        const centi = Math.floor((currentTotalSecs % 1) * 100);

        setDisplayMinutes(mins);
        setDisplaySeconds(secs);
        setDisplayCenti(centi);

        animFrameId = requestAnimationFrame(updateTimer);
      }
    };

    animFrameId = requestAnimationFrame(updateTimer);

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [durationSeconds]);

  // Format numbers to double digits
  const formatNum = (num: number) => String(num).padStart(2, '0');

  return (
    <motion.div
      className="relative flex flex-col items-center justify-center p-5 sm:p-6 mt-6 sm:mt-8 rounded-3xl border border-pink-500/15 bg-purple-950/20 backdrop-blur-xl w-full max-w-sm mx-auto overflow-hidden shadow-[0_8px_32px_0_rgba(255,95,157,0.08)]"
      initial={{ opacity: 0, scale: 0.9, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 140, damping: 20 }}
    >
      {/* Light ray in background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/5 to-purple-500/5 pointer-events-none" />

      {/* Decorative pulse ring when completed */}
      {isCompleted && (
        <motion.div
          className="absolute inset-0 rounded-3xl border border-pink-500/40 pointer-events-none"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 1.15 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
        />
      )}

      {/* Label header */}
      <div className="flex items-center gap-1.5 mb-3 text-pink-300 text-xs font-semibold tracking-wider uppercase">
        <Clock className="w-3.5 h-3.5 animate-spin-slow" />
        <span>Sarguzashtimiz vaqti ⏳</span>
      </div>

      {/* Digital clock style read-out */}
      <div className="flex items-center gap-1 font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-widest drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]">
        <motion.span
          animate={isCompleted ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.4 }}
          className="text-pink-100"
        >
          {formatNum(displayMinutes)}
        </motion.span>
        <span className="text-pink-500/60 animate-pulse">:</span>
        <motion.span
          animate={isCompleted ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-pink-100"
        >
          {formatNum(displaySeconds)}
        </motion.span>
        <span className="text-pink-500/40">.</span>
        <span className="text-pink-400 text-2xl sm:text-3xl font-medium">
          {formatNum(displayCenti)}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-[10px] sm:text-xs text-purple-200/70 font-medium">
        <span>Yuragimiz birga urgan lahzalar</span>
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
        >
          <Heart className="w-3 h-3 text-[#FF5F9D] fill-[#FF5F9D]" />
        </motion.div>
      </div>

      {/* Micro success message once rolled up */}
      {isCompleted && (
        <motion.div
          className="mt-3 flex items-center gap-1 text-[10px] text-pink-300 font-bold tracking-widest uppercase"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Sparkles className="w-3 h-3 animate-bounce" />
          <span>Siz bilan har bir soniya qadrli!</span>
        </motion.div>
      )}
    </motion.div>
  );
}
