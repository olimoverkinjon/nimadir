import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as LucideIcons from 'lucide-react';
import { Question, Answer } from '../types';
import GlassCard from './GlassCard';
import { audio } from '../utils/audio';

interface QuestionScreenProps {
  question: Question;
  onAnswerSelected: (answer: Answer) => void;
}

interface LocalBurstParticle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

interface ExplosionHeart {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  rotation: number;
  rotateSpeed: number;
  delay: number;
}

export default function QuestionScreen({ question, onAnswerSelected }: QuestionScreenProps) {
  if (!question) return null;

  // Track coordinates and active states for playful buttons
  const [playfulStates, setPlayfulStates] = useState<Record<number, {
    x: number;
    y: number;
    rotate: number;
    scale: number;
    tooltipMsg: string | null;
    tooltipTimer: any | null;
  }>>({});

  // Magnetic offsets for non-playful buttons to add highly premium tactile feedback
  const [magneticOffsets, setMagneticOffsets] = useState<Record<number, { x: number; y: number; scale: number }>>({});

  // Local state for correct answer celebratory burst
  const [celebratingIdx, setCelebratingIdx] = useState<number | null>(null);
  const [burstParticles, setBurstParticles] = useState<LocalBurstParticle[]>([]);
  const [explosionHearts, setExplosionHearts] = useState<ExplosionHeart[]>([]);

  // Reset states when question changes
  useEffect(() => {
    setPlayfulStates({});
    setMagneticOffsets({});
    setCelebratingIdx(null);
    setBurstParticles([]);
    setExplosionHearts([]);
  }, [question]);

  const handleMouseMove = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    
    // Magnetic pull strength: 18% of cursor displacement
    const strength = 0.18;
    setMagneticOffsets((prev) => ({
      ...prev,
      [idx]: { x: dx * strength, y: dy * strength, scale: 1.025 }
    }));
  };

  const handleMouseLeave = (idx: number) => {
    setMagneticOffsets((prev) => ({
      ...prev,
      [idx]: { x: 0, y: 0, scale: 1.0 }
    }));
  };

  const triggerHeartExplosion = (clientX: number, clientY: number) => {
    const colors = [
      '#FF5F9D', // Main branding pink
      '#FF8FA3', // Rose pink
      '#FFB3C1', // Light pink
      '#FF4D6D', // Crimson pink
      '#C77DFF', // Purple accent
      '#E0AAFF', // Soft violet
      '#FFFFFF'  // White highlight
    ];

    // Generate 28 elegant floating hearts
    const newHearts: ExplosionHeart[] = Array.from({ length: 28 }).map((_, i) => {
      const angle = (Math.random() * 360 * Math.PI) / 180;
      // High-velocity explosion spread with an upward bias drift
      const speed = Math.random() * 180 + 100; // pixels distance
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed - (Math.random() * 50 + 20); // upward bias

      return {
        id: Date.now() + i + Math.random(),
        x: clientX,
        y: clientY,
        dx,
        dy,
        size: Math.random() * 14 + 10, // 10px to 24px
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotateSpeed: (Math.random() - 0.5) * 120, // spin angle
        delay: Math.random() * 0.08 // staggered launch
      };
    });

    setExplosionHearts((prev) => [...prev, ...newHearts]);

    // Clean up particles after they complete animating (1.2s)
    setTimeout(() => {
      setExplosionHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1500);
  };

  // Handle answers
  const handleSelectAnswer = (answer: Answer, idx: number, e: React.MouseEvent) => {
    if (answer.isPlayful) {
      // It's playful! Trigger runaway and message
      audio.playPop();
      triggerPlayfulReaction(idx, answer, e);
    } else {
      // Correct answer clicked!
      audio.playBell();
      setCelebratingIdx(idx);
      
      // Trigger soft vibration on supported mobile devices
      if (navigator.vibrate) {
        navigator.vibrate([40, 40]);
      }

      // Trigger high-interactivity full-screen heart explosion animation
      triggerHeartExplosion(e.clientX, e.clientY);

      // Generate local sparkle / heart burst particles at click coordinates
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const particles: LocalBurstParticle[] = Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: clickX,
        y: clickY,
        rotation: Math.random() * 360,
        scale: Math.random() * 0.8 + 0.6
      }));
      setBurstParticles(particles);

      // Transition with a premium slow timing
      setTimeout(() => {
        onAnswerSelected(answer);
      }, 700);
    }
  };

  const triggerPlayfulReaction = (idx: number, answer: Answer, e?: React.MouseEvent) => {
    const messages = answer.playfulMessages || [
      "Yana bir bor o'ylab ko'ring... 😉",
      "Vaqt topiladi deb ishonaman! ✨",
      "Boshqa variantni bosing! 🙈"
    ];
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const maxLimitX = isMobile ? 12 : 80;
    const maxLimitY = isMobile ? 18 : 120;

    let nextX = 0;
    let nextY = 0;
    let nextRotate = 0;

    // Calculate move away vector from cursor if available
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;
      const dx = e.clientX - btnCenterX;
      const dy = e.clientY - btnCenterY;

      // Move in opposite direction of mouse enter
      const angle = Math.atan2(dy, dx) + Math.PI; // Opposite angle
      const distance = isMobile ? (Math.random() * 25 + 20) : (Math.random() * 90 + 75);
      
      nextX = Math.cos(angle) * distance;
      nextY = Math.sin(angle) * distance;
      nextRotate = (Math.random() - 0.5) * (isMobile ? 12 : 45);
    } else {
      // Fallback random jump
      const angle = Math.random() * Math.PI * 2;
      const distance = isMobile ? (Math.random() * 30 + 20) : (Math.random() * 100 + 80);
      nextX = Math.cos(angle) * distance;
      nextY = Math.sin(angle) * distance;
      nextRotate = (Math.random() - 0.5) * (isMobile ? 10 : 35);
    }

    // Clamp coordinates to keep buttons inside visible safe area and prevent page scroll
    const clampedX = Math.max(-maxLimitX, Math.min(maxLimitX, nextX));
    const clampedY = Math.max(-maxLimitY, Math.min(maxLimitY, nextY));

    setPlayfulStates((prev) => {
      if (prev[idx]?.tooltipTimer) {
        clearTimeout(prev[idx].tooltipTimer);
      }

      // Automatically clear tooltip after 2.2 seconds
      const timer = setTimeout(() => {
        setPlayfulStates((current) => {
          if (!current[idx]) return current;
          return {
            ...current,
            [idx]: {
              ...current[idx],
              tooltipMsg: null,
              tooltipTimer: null
            }
          };
        });
      }, 2200);

      return {
        ...prev,
        [idx]: {
          x: clampedX,
          y: clampedY,
          rotate: nextRotate,
          scale: 1.0,
          tooltipMsg: randomMsg,
          tooltipTimer: timer
        }
      };
    });
  };

  const handleMouseEnterPlayful = (idx: number, answer: Answer, e: React.MouseEvent) => {
    audio.playPop();
    triggerPlayfulReaction(idx, answer, e);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto px-1 sm:px-4">
      <AnimatePresence mode="wait">
        <motion.div 
          key={question.id} 
          className="w-full"
          initial={{ opacity: 0, y: 35, scale: 0.95, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -35, scale: 0.95, filter: 'blur(10px)' }}
          transition={{ type: 'spring', stiffness: 120, damping: 15 }}
        >
          <GlassCard className="text-center w-full relative overflow-visible pt-8 sm:pt-10">
            {/* Dynamic Card Sparkle ornaments */}
            <div className="absolute -top-3 left-10 text-pink-500/25 pointer-events-none">
              <LucideIcons.Sparkles className="w-5 h-5 fill-pink-500/10" />
            </div>

            {/* Elegant Floating Romantic Centerpiece Icon Badge */}
            {question.icon && (() => {
              const QuestionIconComponent = (LucideIcons as any)[question.icon] || LucideIcons.Sparkles;
              return (
                <div className="flex justify-center mb-5 sm:mb-6">
                  <motion.div 
                    initial={{ scale: 0.8, rotate: -15, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 15 }}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-pink-500/30 via-purple-500/15 to-transparent p-[1.5px] shadow-[0_8px_32px_rgba(255,95,157,0.2)] relative"
                  >
                    <div className="w-full h-full rounded-full bg-[#12081a]/95 flex items-center justify-center border border-pink-500/20">
                      <QuestionIconComponent className="w-6 h-6 sm:w-7 sm:h-7 text-[#FF5F9D] drop-shadow-[0_0_8px_rgba(255,95,157,0.6)] animate-pulse" />
                    </div>
                  </motion.div>
                </div>
              );
            })()}

            {/* Step Counter Label */}
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-pink-400/80 bg-pink-500/10 px-4 py-1.5 rounded-full mb-4 sm:mb-6 inline-block font-mono">
              Savol {question.id}
            </span>

            {/* Question Text */}
            <motion.h2 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 130, damping: 15, delay: 0.05 }}
              className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-snug mt-1 break-words font-sans"
            >
              {question.text}
            </motion.h2>

            {/* Interactive answers list */}
            <div className="mt-6 sm:mt-10 flex flex-col gap-3 sm:gap-4 w-full relative z-20">
              {question.answers.map((ans, idx) => {
                const playState = playfulStates[idx] || { x: 0, y: 0, rotate: 0, scale: 1, tooltipMsg: null };
                const isSelectedAndCelebrating = celebratingIdx === idx;
                const magnetic = magneticOffsets[idx] || { x: 0, y: 0, scale: 1.0 };

                // Load the dynamic Lucide icon for this answer option
                const IconComponent = (LucideIcons as any)[ans.icon || 'Sparkles'] || LucideIcons.Sparkles;

                // Total coordinates and scale to animate to
                const finalX = ans.isPlayful ? playState.x : magnetic.x;
                const finalY = ans.isPlayful ? playState.y : magnetic.y;
                const finalScale = isSelectedAndCelebrating 
                  ? 1.05 
                  : ans.isPlayful 
                    ? playState.scale 
                    : magnetic.scale;

                return (
                  <motion.div 
                    key={`${question.id}-${idx}`}
                    className="relative w-full"
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 140,
                      damping: 15,
                      delay: 0.1 + idx * 0.06,
                    }}
                  >
                    {/* Tooltip Overlay */}
                    <AnimatePresence>
                      {playState.tooltipMsg && (
                        <motion.div
                          className="absolute -top-14 sm:absolute sm:-top-12 left-1/2 z-50 bg-purple-950/95 text-pink-200 text-xs px-4 py-2 rounded-2xl sm:rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.5)] border border-pink-500/30 pointer-events-none flex items-center justify-center gap-2 whitespace-normal text-center max-w-[calc(100vw-32px)] sm:max-w-xs sm:whitespace-nowrap"
                          initial={{ opacity: 0, y: 10, scale: 0.8, x: '-50%' }}
                          animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                          exit={{ opacity: 0, y: -10, scale: 0.8, x: '-50%' }}
                          transition={{ type: 'spring', stiffness: 350, damping: 15 }}
                        >
                          <LucideIcons.Heart className="w-3.5 h-3.5 text-[#FF5F9D] fill-[#FF5F9D]" />
                          <span className="font-medium">{playState.tooltipMsg}</span>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-950/95 border-r border-b border-pink-500/30 rotate-45" />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Interactive Answer Button Container with magnetic motion springs */}
                    <motion.div
                      animate={{
                        x: finalX,
                        y: finalY,
                        rotate: playState.rotate,
                        scale: finalScale,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: ans.isPlayful ? (playState.x !== 0 || playState.y !== 0 ? 320 : 250) : 220,
                        damping: ans.isPlayful ? (playState.x !== 0 || playState.y !== 0 ? 15 : 22) : 18,
                        mass: 0.6
                      }}
                      className="w-full relative"
                    >
                      <button
                        onClick={(e) => handleSelectAnswer(ans, idx, e)}
                        onMouseEnter={ans.isPlayful ? (e) => handleMouseEnterPlayful(idx, ans, e) : undefined}
                        onMouseMove={!ans.isPlayful ? (e) => handleMouseMove(idx, e) : undefined}
                        onMouseLeave={!ans.isPlayful ? () => handleMouseLeave(idx) : undefined}
                        onTouchStart={ans.isPlayful ? (e) => {
                          e.preventDefault(); // Stop mobile ghost click delays
                          audio.playPop();
                          
                          // Vector from finger tap to button center to escape away perfectly
                          const touch = e.touches[0];
                          const rect = e.currentTarget.getBoundingClientRect();
                          const btnCenterX = rect.left + rect.width / 2;
                          const btnCenterY = rect.top + rect.height / 2;
                          const dx = touch.clientX - btnCenterX;
                          const dy = touch.clientY - btnCenterY;

                          const angle = Math.atan2(dy, dx) + Math.PI;
                          const distance = Math.random() * 20 + 15; // Gentler slide on mobile
                          
                          const nextX = Math.cos(angle) * distance;
                          const nextY = Math.sin(angle) * distance;
                          const nextRotate = (Math.random() - 0.5) * 12; // Subtle rotation angle

                          // Mobile-friendly clamp
                          const clampedX = Math.max(-12, Math.min(12, nextX));
                          const clampedY = Math.max(-18, Math.min(18, nextY));

                          setPlayfulStates((prev) => {
                            const messages = ans.playfulMessages || [
                              "Yana bir bor o'ylab ko'ring... 😉",
                              "Vaqt topiladi deb ishonaman! ✨",
                              "Boshqa variantni bosing! 🙈"
                            ];
                            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
                            
                            if (prev[idx]?.tooltipTimer) {
                              clearTimeout(prev[idx].tooltipTimer);
                            }
                            
                            const timer = setTimeout(() => {
                              setPlayfulStates((current) => {
                                if (!current[idx]) return current;
                                return {
                                  ...current,
                                  [idx]: {
                                    ...current[idx],
                                    tooltipMsg: null,
                                    tooltipTimer: null
                                  }
                                };
                              });
                            }, 2200);

                            return {
                              ...prev,
                              [idx]: {
                                x: clampedX,
                                y: clampedY,
                                rotate: nextRotate,
                                scale: 1.0,
                                tooltipMsg: randomMsg,
                                tooltipTimer: timer
                              }
                            };
                          });
                        } : undefined}
                        className={`relative overflow-hidden w-full text-left p-4 sm:p-5 md:p-6 rounded-[22px] font-semibold select-none cursor-pointer flex items-center justify-between gap-4 group transition-all duration-300 h-auto min-h-0 ${
                          isSelectedAndCelebrating
                            ? 'border-pink-400 bg-pink-500/20 text-white shadow-[0_0_30px_rgba(255,95,157,0.4)]'
                            : ans.isPlayful
                              ? 'border-white/10 bg-white/[0.02] text-purple-200 hover:text-white hover:border-pink-500/20 shadow-[0_4px_16px_rgba(0,0,0,0.1)]'
                              : 'border-white/10 bg-white/[0.03] text-white hover:border-pink-500/30 shadow-[0_4px_16px_rgba(0,0,0,0.15)] hover:shadow-[0_16px_32px_rgba(255,95,157,0.08)]'
                        }`}
                      >
                        {/* Dynamic decorative light reflection on hover */}
                        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />

                        {/* Interactive local burst particle canvas simulator */}
                        {isSelectedAndCelebrating && burstParticles.map((p) => (
                          <motion.div
                            key={p.id}
                            className="absolute pointer-events-none"
                            style={{ left: p.x, top: p.y }}
                            initial={{ scale: 0, opacity: 1 }}
                            animate={{
                              x: Math.cos(p.rotation) * 120,
                              y: Math.sin(p.rotation) * 120,
                              scale: p.scale * 1.5,
                              opacity: 0
                            }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                          >
                            <LucideIcons.Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
                          </motion.div>
                        ))}

                        <div className="flex items-center gap-4 relative z-10 flex-1 min-w-0 text-left">
                          {/* Beautiful premium circle containing the icon */}
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                            isSelectedAndCelebrating
                              ? 'bg-pink-500 text-white'
                              : 'bg-white/5 text-pink-300 group-hover:bg-pink-500/10 group-hover:text-pink-400'
                          }`}>
                            <IconComponent className={`w-5 h-5 transition-transform duration-300 ${
                              isSelectedAndCelebrating ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-12'
                            }`} />
                          </div>

                          <span className="transition-colors duration-300 text-left whitespace-normal break-words leading-relaxed flex-1 py-1 text-sm sm:text-base font-semibold">
                            {ans.text}
                          </span>
                        </div>

                        {/* Interactive circle bullet on the right */}
                        <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isSelectedAndCelebrating
                            ? 'border-pink-400 bg-pink-500/20'
                            : 'border-white/10 group-hover:border-pink-400/50'
                        }`}>
                          <motion.div 
                            className={`w-3 h-3 rounded-full bg-[#FF5F9D] ${
                              isSelectedAndCelebrating ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                            }`}
                            animate={isSelectedAndCelebrating ? { scale: [1, 1.4, 1] } : {}}
                            transition={{ repeat: isSelectedAndCelebrating ? Infinity : 0, duration: 1 }}
                          />
                        </div>
                      </button>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </AnimatePresence>

      {/* High-fidelity Viewport-Relative Interactive Heart Explosion */}
      <AnimatePresence>
        {explosionHearts.map((h) => (
          <motion.div
            key={h.id}
            className="fixed pointer-events-none z-[100]"
            style={{
              left: h.x,
              top: h.y,
              width: h.size,
              height: h.size,
            }}
            initial={{
              x: -h.size / 2,
              y: -h.size / 2,
              scale: 0,
              opacity: 1,
              rotate: h.rotation
            }}
            animate={{
              x: h.dx - h.size / 2,
              y: h.dy - h.size / 2,
              scale: [0, 1.3, 0.9, 0],
              opacity: [0, 1, 1, 0.7, 0],
              rotate: h.rotation + h.rotateSpeed,
            }}
            transition={{
              duration: 1.2,
              ease: [0.1, 0.8, 0.3, 1],
              delay: h.delay,
            }}
          >
            <LucideIcons.Heart
              className="w-full h-full"
              style={{
                color: h.color,
                fill: h.color,
                filter: `drop-shadow(0 0 ${h.size / 2}px ${h.color}cc)`
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
