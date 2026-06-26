import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { audio } from '../utils/audio';

interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  id?: string;
  type?: 'button' | 'submit';
}

export default function GradientButton({
  children,
  onClick,
  className = '',
  disabled = false,
  id,
  type = 'button'
}: GradientButtonProps) {
  const [rippleCoords, setRippleCoords] = useState<{ x: number; y: number } | null>(null);
  const [isRippling, setIsRippling] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Play Pop Sound
    audio.playPop();

    // Spawn a beautiful physical ripple on the click coordinates
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setRippleCoords({ x, y });
    setIsRippling(true);

    // Reset ripple state
    setTimeout(() => {
      setIsRippling(false);
    }, 600);

    if (onClick) {
      onClick();
    }
  };

  return (
    <div className="relative group select-none">
      {/* Heavy Expensive Soft Ambient Glow */}
      <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#FF5F9D] via-[#FF8DB8] to-[#9333EA] opacity-40 blur-lg transition-all duration-700 group-hover:opacity-100 group-hover:scale-105 pointer-events-none" />
      
      {/* Light Reflection Glow Ring */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF5F9D]/30 to-purple-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full blur-[2px] -z-10" />

      <motion.button
        id={id}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        className={`relative overflow-hidden w-full h-[56px] sm:h-[64px] rounded-full bg-gradient-to-r from-[#FF5F9D] via-[#FF8DB8] to-[#9333EA] px-8 font-bold tracking-wider text-xs sm:text-sm uppercase text-white shadow-[0_12px_24px_-8px_rgba(255,95,157,0.4),0_0_0_1px_rgba(255,255,255,0.15)_inset] hover:shadow-[0_20px_35px_-8px_rgba(255,95,157,0.5)] flex items-center justify-center gap-3 transition-all duration-300 cursor-pointer disabled:opacity-50 font-sans ${className}`}
        whileHover={{ 
          scale: 1.05,
          y: -2,
        }}
        whileTap={{ 
          scale: 0.95,
          y: 1
        }}
        transition={{ 
          type: 'spring', 
          stiffness: 350, 
          damping: 15 
        }}
      >
        {/* Shine highlight line sweep */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

        {/* Click ripple animation */}
        <AnimatePresence>
          {isRippling && rippleCoords && (
            <motion.span
              className="absolute bg-white/25 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
              initial={{ width: 0, height: 0, opacity: 0.5 }}
              animate={{ width: 280, height: 280, opacity: 0 }}
              exit={{ opacity: 0 }}
              style={{ left: rippleCoords.x, top: rippleCoords.y }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>

        <span className="relative z-10 flex items-center justify-center gap-2.5">
          {children}
        </span>
      </motion.button>
    </div>
  );
}
