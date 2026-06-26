import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, CalendarDays, ThumbsUp } from 'lucide-react';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import LoveCountdown from './LoveCountdown';
import { audio } from '../utils/audio';

interface FinalScreenProps {
  onSuccess: () => void;
  interactionDuration?: number;
}

const grandContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.25,
      delayChildren: 0.1,
    }
  }
};

const grandItemVariants = {
  hidden: { opacity: 0, y: 25, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  }
};

const buttonContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.9,
      staggerChildren: 0.2
    }
  }
};

const buttonItemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 140,
      damping: 16
    }
  }
};

export default function FinalScreen({ onSuccess, interactionDuration = 42 }: FinalScreenProps) {
  const [step, setStep] = useState(0);

  // Cinematic storytelling sequence with long aesthetic pauses
  const narratives = [
    { text: "Aslida...", delay: 2000 },
    { text: "Bu shunchaki oddiy savollar emas edi...", delay: 2300 },
    { text: "Men shunchaki...", delay: 2000 },
    { text: "Sizga muhim bir gapni aytmoqchi edim...", delay: 2500 },
    { text: "Sizning samimiy tabassumingiz...", delay: 2200 },
    { text: "Mening dunoyimni yanada yorug' qiladi.", delay: 2700 },
    { text: "Shuning uchun...", delay: 2000 }
  ];

  useEffect(() => {
    audio.playBell();

    let currentTimer: any = null;

    const runSequence = (index: number) => {
      if (index < narratives.length) {
        currentTimer = setTimeout(() => {
          setStep(index + 1);
          runSequence(index + 1);
        }, narratives[index].delay);
      }
    };

    runSequence(0);

    return () => {
      if (currentTimer) clearTimeout(currentTimer);
    };
  }, []);

  const handleYes = () => {
    audio.playSuccessMelody();
    audio.playConfetti();
    onSuccess();
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto px-1 sm:px-4">
      <GlassCard className="text-center relative min-h-[320px] sm:min-h-[380px] flex flex-col justify-center items-center w-full py-10 px-5 sm:py-16">
        
        {/* Magic sparkles behind card once reveal stage is active */}
        {step >= narratives.length && (
          <motion.div
            className="absolute -top-4 -left-4 text-pink-400 opacity-80 pointer-events-none"
            animate={{ rotate: 360, scale: [1, 1.25, 1] }}
            transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
          >
            <Sparkles className="w-8 h-8 fill-pink-400/20" />
          </motion.div>
        )}

        <div className="w-full flex flex-col items-center justify-center">
          
          {/* Beating Heart Icon */}
          <motion.div
            className="mb-6 sm:mb-8 relative"
            animate={{ 
              scale: step >= narratives.length ? [1, 1.15, 1] : [1, 1.08, 1]
            }}
            transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
          >
            <Heart className="w-12 h-12 sm:w-16 sm:h-16 text-[#FF5F9D] fill-[#FF5F9D] filter drop-shadow-[0_0_12px_rgba(255,95,157,0.5)]" />
          </motion.div>

          {/* Dynamic narrative presentation layer */}
          <div className="min-h-[100px] sm:min-h-[140px] flex items-center justify-center w-full px-2 sm:px-4">
            <AnimatePresence mode="wait">
              {step < narratives.length ? (
                <motion.p
                  key={step}
                  className="text-lg sm:text-2xl font-semibold text-purple-100 tracking-tight leading-relaxed max-w-md mx-auto whitespace-pre-line text-center"
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                  {narratives[step]?.text}
                </motion.p>
              ) : (
                // Grand Reveal with Staggered Items
                <motion.div
                  key="grand-reveal"
                  className="flex flex-col items-center justify-center w-full"
                  variants={grandContainerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <motion.span 
                    variants={grandItemVariants}
                    className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF5F9D] bg-pink-500/10 px-4 py-2 rounded-full mb-3 sm:mb-4 flex items-center gap-2 shadow-[0_4px_12px_rgba(255,95,157,0.1)]"
                  >
                    <CalendarDays className="w-4 h-4" /> UCHRASHUV TAKLIFI 🌸
                  </motion.span>
                  
                  <motion.h1 
                    variants={grandItemVariants}
                    className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug mt-1 max-w-md mx-auto font-sans"
                  >
                    Menga uchrashuvga chiqasizmi?
                  </motion.h1>

                  {/* Elegant dynamic Love Countdown count-up component */}
                  <motion.div variants={grandItemVariants} className="w-full">
                    <LoveCountdown durationSeconds={interactionDuration} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Luxury Buttons revealed exclusively at the end and staggered */}
          <AnimatePresence>
            {step >= narratives.length && (
              <motion.div
                className="mt-8 sm:mt-12 flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-2 max-w-md mx-auto"
                variants={buttonContainerVariants}
                initial="hidden"
                animate="visible"
              >
                {/* Yes Option 1 */}
                <motion.div variants={buttonItemVariants} className="w-full sm:w-auto">
                  <GradientButton onClick={handleYes} className="px-8 w-full sm:w-auto">
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Ha, albatta!</span>
                  </GradientButton>
                </motion.div>

                {/* Yes Option 2 (Playful coercive design) */}
                <motion.div variants={buttonItemVariants} className="w-full sm:w-auto">
                  <motion.button
                    onClick={handleYes}
                    className="relative overflow-hidden rounded-full border border-pink-500/20 px-8 h-[56px] sm:h-[64px] font-bold tracking-wider text-xs sm:text-sm uppercase text-pink-300 bg-white/[0.02] backdrop-blur-md shadow-[0_12px_40px_-8px_rgba(0,0,0,0.3)] hover:bg-white/[0.06] hover:border-pink-500/40 transition-all cursor-pointer text-center flex items-center justify-center gap-2.5 w-full sm:w-auto"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95, y: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>Juda mamnun bo'laman</span>
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </GlassCard>
    </div>
  );
}
