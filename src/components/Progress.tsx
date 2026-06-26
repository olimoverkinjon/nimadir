import React from 'react';
import { motion } from 'motion/react';

interface ProgressProps {
  current: number;
  total: number;
}

export default function Progress({ current, total }: ProgressProps) {
  // We'll render a thin connecting line behind the circles, and fill it with a gradient
  const progressPercent = (current / (total - 1)) * 100;

  return (
    <div 
      id="progress-indicator" 
      className="relative z-40 flex flex-col items-center justify-center w-full max-w-[260px] sm:max-w-xs px-4 select-none pointer-events-none mb-6 sm:mb-8 mx-auto"
    >
      <div className="relative w-full flex items-center justify-between">
        {/* Background thin line */}
        <div className="absolute left-1.5 right-1.5 h-[1.5px] bg-white/10 rounded-full" />

        {/* Foreground active progress line */}
        <motion.div 
          className="absolute left-1.5 h-[1.5px] bg-gradient-to-r from-pink-500 via-rose-400 to-purple-400 rounded-full origin-left"
          style={{ width: current === 0 ? '0px' : `calc(${progressPercent}% - 12px)` }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        />

        {Array.from({ length: total }).map((_, idx) => {
          const isActive = idx === current;
          const isCompleted = idx < current;
          
          return (
            <div key={idx} className="relative z-10 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8">
              {/* Outer pulsing glow for active circle */}
              {isActive && (
                <motion.div
                  layoutId="active-circle-glow"
                  className="absolute inset-0 rounded-full bg-pink-500/30 filter blur-[4px]"
                  animate={{
                    scale: [0.9, 1.3, 0.9],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.0,
                    ease: 'easeInOut',
                  }}
                />
              )}

              {/* Glowing circle */}
              <motion.div
                className={`rounded-full flex items-center justify-center border transition-colors duration-500 ${
                  isActive
                    ? 'border-pink-400 bg-gradient-to-tr from-pink-500 via-[#FF5F9D] to-purple-400 shadow-[0_0_12px_rgba(255,95,157,0.5)]'
                    : isCompleted
                      ? 'border-pink-300/40 bg-gradient-to-tr from-pink-500/80 to-purple-500/80'
                      : 'border-white/10 bg-[#16111a]/90 backdrop-blur-md'
                }`}
                animate={{
                  scale: isActive ? 1.3 : isCompleted ? 1.0 : 0.8,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 20,
                }}
              >
                {/* Micro inner dot */}
                <motion.div 
                  className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
                    isActive ? 'bg-white' : isCompleted ? 'bg-pink-100' : 'bg-white/10'
                  }`}
                  animate={{
                    scale: isActive ? [1, 1.2, 1] : 1,
                  }}
                  transition={{
                    repeat: isActive ? Infinity : 0,
                    duration: 1.5,
                  }}
                />
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Tiny clean indicator text below */}
      <motion.span 
        className="text-[9px] font-semibold uppercase tracking-[0.18em] text-pink-300/60 mt-2 font-mono filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        Bosqich {current + 1} / {total}
      </motion.span>
    </div>
  );
}
