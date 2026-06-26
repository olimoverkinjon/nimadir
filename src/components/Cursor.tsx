import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { Heart } from 'lucide-react';

interface TrailParticle {
  id: string; // Use a string to ensure absolute uniqueness
  x: number;
  y: number;
  scale: number;
  type: 'heart' | 'sparkle';
  color: string;
}

export default function Cursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [trail, setTrail] = useState<TrailParticle[]>([]);
  const particleIdRef = useRef(0);

  // Motion values for ultra-smooth spring tracking
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Elite spring configurations for professional agency website feel
  const springConfig = { damping: 32, stiffness: 280, mass: 0.5 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Check if device supports hover & cursor
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      // Offset cursor coordinates so it aligns with client center
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      
      if (!isVisible) {
        setIsVisible(true);
      }

      // Check for magnetic interactive hover states
      const target = e.target as HTMLElement | null;
      if (target) {
        const isInteractive = 
          target.tagName === 'BUTTON' || 
          target.closest('button') || 
          target.closest('a') || 
          target.closest('[role="button"]') ||
          target.style.cursor === 'pointer';
        
        setIsHoveringInteractive(!!isInteractive);
      }

      // Add trailing sparkle or small heart with subtle randomized spreads
      if (Math.random() < 0.2) {
        const isHeart = Math.random() < 0.6;
        const colors = ['#FF5F9D', '#FF8DB8', '#FFB7D5', '#FFF0F5'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        particleIdRef.current += 1;
        const newParticle: TrailParticle = {
          id: `${particleIdRef.current}-${Math.random()}`,
          x: e.clientX + (Math.random() - 0.5) * 12,
          y: e.clientY + (Math.random() - 0.5) * 12,
          scale: Math.random() * 0.7 + 0.4,
          type: isHeart ? 'heart' : 'sparkle',
          color: randomColor
        };

        setTrail((prev) => [...prev.slice(-15), newParticle]);
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Continuous decay of trail particles
    const interval = setInterval(() => {
      setTrail((prev) => prev.slice(1));
    }, 100);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      clearInterval(interval);
    };
  }, [isVisible, mouseX, mouseY]);

  if (!isVisible) return null;

  return (
    <>
      {/* Small floating hearts trail */}
      {trail.map((p) => (
        <motion.div
          key={p.id}
          className="fixed top-0 left-0 pointer-events-none z-[9998] select-none text-rose-500/40"
          style={{
            x: p.x - 8,
            y: p.y - 8,
          }}
          initial={{ opacity: 0.6, scale: p.scale }}
          animate={{ opacity: 0, scale: 0.1, y: p.y - 30 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {p.type === 'heart' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill={p.color} stroke="none">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill={p.color} stroke="none">
              <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            </svg>
          )}
        </motion.div>
      ))}

      {/* Outer Magnetic Glowing Circle Aura */}
      <motion.div
        id="custom-cursor-glow"
        className="fixed top-0 left-0 w-8 h-8 rounded-full pointer-events-none z-[9999] mix-blend-screen hidden md:block"
        style={{
          x: cursorX,
          y: cursorY,
          transformOrigin: 'center center',
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isHoveringInteractive ? 1.8 : 1,
          backgroundColor: isHoveringInteractive ? 'rgba(255, 95, 157, 0.12)' : 'rgba(255, 95, 157, 0.04)',
          border: isHoveringInteractive ? '1.5px solid rgba(255, 95, 157, 0.45)' : '1px solid rgba(255, 95, 157, 0.2)',
          boxShadow: isHoveringInteractive ? '0 0 20px rgba(255, 95, 157, 0.3)' : 'none',
        }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      />

      {/* Inner Heart Cursor Indicator */}
      <motion.div
        id="custom-cursor-heart"
        className="fixed top-0 left-0 w-4 h-4 pointer-events-none z-[10000] flex items-center justify-center select-none hidden md:block"
        style={{
          x: cursorX,
          y: cursorY,
          transformOrigin: 'center center',
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isHoveringInteractive ? 1.3 : 1,
          rotate: isHoveringInteractive ? [0, 15, -15, 0] : 0,
        }}
        transition={{
          scale: { type: 'spring', stiffness: 450, damping: 18 },
          rotate: { type: 'tween', duration: 0.4, ease: 'easeInOut' }
        }}
      >
        <Heart className="w-3.5 h-3.5 text-[#FF5F9D] fill-[#FF5F9D] filter drop-shadow-[0_0_5px_rgba(255,95,157,0.8)]" />
      </motion.div>
    </>
  );
}
