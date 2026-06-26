import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import GlassCard from './GlassCard';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setLoadingStep(1);
    }, 1800);

    const timer2 = setTimeout(() => {
      onComplete();
    }, 3800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto px-1 sm:px-4">
      <GlassCard className="text-center py-12 px-6 sm:py-16 sm:px-10 relative flex flex-col items-center justify-center w-full min-h-[260px] sm:min-h-[300px]">
        {/* Decorative sparkles */}
        <div className="absolute top-6 left-6 text-pink-400/20">
          <Sparkles className="w-5 h-5 fill-pink-500/10" />
        </div>

        {/* Intensely pulsing glowing beating loading heart */}
        <div className="relative mb-10">
          <motion.div
            animate={{ 
              scale: [1, 1.25, 1],
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 0.9, 
              ease: 'easeInOut' 
            }}
          >
            <Heart className="w-16 h-16 text-[#FF5F9D] fill-[#FF5F9D] filter drop-shadow-[0_0_20px_rgba(255,95,157,0.7)]" />
          </motion.div>
          
          {/* Echo ripple circles */}
          <motion.div
            className="absolute inset-0 border-2 border-[#FF5F9D]/40 rounded-full pointer-events-none"
            animate={{ 
              scale: [0.8, 2.3], 
              opacity: [0.5, 0] 
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 1.1, 
              ease: 'easeOut' 
            }}
          />
        </div>

        {/* Cinematic fading texts */}
        <div className="relative h-12 w-full flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            {loadingStep === 0 ? (
              <motion.p
                key="step0"
                className="text-white text-lg sm:text-xl font-bold tracking-wide font-sans absolute"
                initial={{ opacity: 0, y: 15, filter: 'blur(5px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -15, filter: 'blur(5px)' }}
                transition={{ duration: 0.5 }}
              >
                Bir soniya...
              </motion.p>
            ) : (
              <motion.p
                key="step1"
                className="text-white text-lg sm:text-xl font-bold tracking-wide font-sans absolute"
                initial={{ opacity: 0, y: 15, filter: 'blur(5px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -15, filter: 'blur(5px)' }}
                transition={{ duration: 0.5 }}
              >
                Hech qayerga ketmang...
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Micro glowing loader bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden mt-8 relative">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#FF5F9D] via-[#FF8DB8] to-[#9333EA] shadow-[0_0_8px_rgba(255,95,157,0.8)]"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 3.5, ease: "easeInOut" }}
          />
        </div>

      </GlassCard>
    </div>
  );
}
