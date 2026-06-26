import React from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export default function GlassCard({ children, className = '', id }: GlassCardProps) {
  // Let's implement an Apple-style 3D mouse tilt and reflection!
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Map mouse coordinate relative to card to degree rotations
  const rotateX = useTransform(y, [-300, 300], [8, -8]);
  const rotateY = useTransform(x, [-300, 300], [-8, 8]);

  // Shine position
  const shineX = useTransform(x, [-300, 300], ['0%', '100%']);
  const shineY = useTransform(y, [-300, 300], ['0%', '100%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Mouse coordinates relative to card center
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    // Reset back to center smoothly
    x.set(0);
    y.set(0);
  };

  const hasOverflow = className.includes('overflow-');
  const defaultOverflow = hasOverflow ? '' : 'overflow-hidden';

  return (
    <motion.div
      id={id}
      className={`relative ${defaultOverflow} rounded-[28px] sm:rounded-[40px] border border-white/10 bg-white/[0.02] backdrop-blur-[32px] px-5 py-8 sm:px-10 sm:py-12 md:px-16 md:py-16 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.5),0_1px_3px_rgba(255,255,255,0.08)_inset,0_0_50px_rgba(255,95,157,0.03)] ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 1000
      }}
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -15 }}
      transition={{ 
        type: 'spring', 
        stiffness: 150, 
        damping: 18,
        opacity: { duration: 0.4 }
      }}
    >
      {/* Dynamic Radial Reflection Shine Overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_var(--shine-x,_50%)_var(--shine-y,_50%),rgba(255,255,255,0.2)_0%,transparent_60%)] mix-blend-overlay"
        style={{
          // Custom CSS properties driven by Framer Motion transforms
          // @ts-ignore
          '--shine-x': shineX,
          '--shine-y': shineY,
        }}
      />

      {/* Ambient background glow inside the card */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-pink-500/10 blur-[60px] pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-purple-500/10 blur-[60px] pointer-events-none" />

      {/* Card Content with 3D translation */}
      <div className="relative z-10 w-full" style={{ transform: 'translateZ(20px)' }}>
        {children}
      </div>
    </motion.div>
  );
}
