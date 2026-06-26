import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Calendar, HeartHandshake, Share2, Check, Camera } from 'lucide-react';
import GlassCard from './GlassCard';
import { audio } from '../utils/audio';

interface SuccessScreenProps {
  onShowGallery?: () => void;
  onRestart?: () => void;
}

interface SuccessParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  type: 'heart' | 'sparkle' | 'confetti';
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  gravity: number;
  fadeSpeed: number;
}

export default function SuccessScreen({ onShowGallery, onRestart }: SuccessScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [narrativeStep, setNarrativeStep] = useState(0);
  const [shareStatus, setShareStatus] = useState<'idle' | 'success' | 'copied'>('idle');

  const fallbackCopyToClipboard = () => {
    const textToCopy = `Uchrashuv taklifi qabul qilindi! ❤️ Siz bilan birgalikda o'tkazadigan uchrashuvimizni sabrsizlik bilan kutyapman! 🥰✨\n\nSarguzashtimizni ko'ring: ${window.location.href}`;
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        setShareStatus('copied');
        audio.playBell();
        setTimeout(() => setShareStatus('idle'), 3000);
      })
      .catch((err) => {
        console.error("Clipboard copy failed:", err);
      });
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering screen click burst
    
    const shareData = {
      title: "Uchrashuv taklifi qabul qilindi! ❤️",
      text: "Siz bilan birgalikda o'tkazadigan uchrashuvimizni sabrsizlik bilan kutyapman! Bizning shirin sarguzashtimiz boshlanmoqda. 🥰✨",
      url: window.location.href
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        setShareStatus('success');
        audio.playPop();
        setTimeout(() => setShareStatus('idle'), 3000);
      } catch (err) {
        console.log("Sharing failed or cancelled:", err);
        fallbackCopyToClipboard();
      }
    } else {
      fallbackCopyToClipboard();
    }
  };

  useEffect(() => {
    audio.playBell();

    // Step-by-step staggered narrative reveals
    const timer1 = setTimeout(() => setNarrativeStep(1), 1600);
    const timer2 = setTimeout(() => setNarrativeStep(2), 3400);
    const timer3 = setTimeout(() => setNarrativeStep(3), 5200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Heart & Confetti Explosion Canvas Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: SuccessParticle[] = [];
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    let animId: number;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = canvas.width = entry.contentRect.width || window.innerWidth;
        height = canvas.height = entry.contentRect.height || window.innerHeight;
      }
    });
    resizeObserver.observe(document.body);

    const colors = [
      '#FF5F9D', '#FF8DB8', '#FFB7D5', '#9333EA', // Luxury pinks and purples
      '#FFD700', '#FF4500', '#FF69B4', '#FFA07A'  // Golds, corals, sparkles
    ];

    const createBurst = (cx: number, cy: number, count = 100) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 7 + 3;
        const size = Math.random() * 11 + 5;
        const type = Math.random() < 0.45 ? 'heart' : Math.random() < 0.35 ? 'sparkle' : 'confetti';
        
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5, // gentle upwards bias
          size,
          type,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.15,
          opacity: 1,
          gravity: 0.12,
          fadeSpeed: Math.random() * 0.01 + 0.006
        });
      }
    };

    const createCannonBlast = (x: number, y: number, angleDegrees: number) => {
      const angleRad = (angleDegrees * Math.PI) / 180;
      const blastCount = isMobile ? 25 : 55;
      for (let i = 0; i < blastCount; i++) {
        // High fidelity directional spread
        const spreadAngle = angleRad + (Math.random() - 0.5) * 0.5;
        const speed = Math.random() * 11 + 6;
        const size = Math.random() * 12 + 6;
        const type = Math.random() < 0.45 ? 'heart' : Math.random() < 0.35 ? 'sparkle' : 'confetti';

        particles.push({
          x,
          y,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 4, // Strong upward push
          size,
          type,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.25,
          opacity: 1,
          gravity: 0.14,
          fadeSpeed: Math.random() * 0.007 + 0.004
        });
      }
    };

    // Initial massive celebration bursts
    const isMobile = window.innerWidth < 768;
    
    // 1. Center Burst
    createBurst(width / 2, height / 2 - 80, isMobile ? 65 : 160);
    
    // 2. Dual Corner Cannons
    createCannonBlast(0, height, -55); // Left corner shooting up-right
    createCannonBlast(width, height, -125); // Right corner shooting up-left

    // Staggered second wave of celebration cannons
    const timerCannon1 = setTimeout(() => {
      createCannonBlast(0, height, -45);
      audio.playPop();
    }, 700);

    const timerCannon2 = setTimeout(() => {
      createCannonBlast(width, height, -135);
      audio.playPop();
    }, 1400);

    const handleScreenClick = (e: MouseEvent) => {
      createBurst(e.clientX, e.clientY, isMobile ? 18 : 38);
      audio.playPop();
    };
    window.addEventListener('click', handleScreenClick);

    // Drawing helpers
    const drawHeart = (c: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(x, y + topCurveHeight);
      c.bezierCurveTo(
        x - size / 2, y - topCurveHeight / 2,
        x - size / 2, y + (size + topCurveHeight) / 2,
        x, y + size
      );
      c.bezierCurveTo(
        x + size / 2, y + (size + topCurveHeight) / 2,
        x + size / 2, y - topCurveHeight / 2,
        x, y + topCurveHeight
      );
      c.closePath();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rotation += p.rotationSpeed;
        p.opacity -= p.fadeSpeed;

        if (p.opacity <= 0) {
          particles.splice(idx, 1);
          return;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.type === 'heart') {
          drawHeart(ctx, -p.size / 2, -p.size / 2, p.size);
          ctx.fill();
        } else if (p.type === 'sparkle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(0, 0, p.size, 0);
          ctx.quadraticCurveTo(0, 0, 0, p.size);
          ctx.quadraticCurveTo(0, 0, -p.size, 0);
          ctx.quadraticCurveTo(0, 0, 0, -p.size);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }

        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    // Occasional subtle firework bursts to keep the scene alive
    const interval = setInterval(() => {
      if (particles.length < 120) {
        createBurst(Math.random() * width, Math.random() * (height * 0.5), 30);
      }
    }, 2500);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      clearInterval(interval);
      clearTimeout(timerCannon1);
      clearTimeout(timerCannon2);
      window.removeEventListener('click', handleScreenClick);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto px-1 sm:px-4 relative z-20">
      <canvas
        id="success-particles-canvas"
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-30 w-full h-full"
      />

      <GlassCard className="text-center relative py-12 px-5 sm:py-16 sm:px-12 shadow-[0_32px_100px_rgba(255,95,157,0.15)] overflow-visible w-full">
        {/* Sparkle decorative icons */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-4 text-pink-400 opacity-60 pointer-events-none">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}>
            <Sparkles className="w-5 h-5 fill-pink-500/10" />
          </motion.div>
          <motion.div animate={{ y: [-4, 2, -4] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}>
            <Heart className="w-6 h-6 fill-pink-500 text-pink-500" />
          </motion.div>
          <motion.div animate={{ y: [2, -6, 2] }} transition={{ repeat: Infinity, duration: 2.0, ease: 'easeInOut' }}>
            <Sparkles className="w-5 h-5 fill-pink-500/10" />
          </motion.div>
        </div>

        <div className="flex flex-col items-center justify-center pt-8">
          {/* Beating Heart Celebration Aura */}
          <motion.div
            className="relative mb-8 cursor-pointer"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
            title="Meni bosing! ✨"
          >
            <Heart className="w-24 h-24 text-[#FF5F9D] fill-[#FF5F9D] filter drop-shadow-[0_0_24px_rgba(255,95,157,0.8)]" />
            <motion.div
              className="absolute inset-0 bg-[#FF5F9D]/20 rounded-full blur-2xl pointer-events-none"
              animate={{ scale: [1, 1.9, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ repeat: Infinity, duration: 0.9 }}
            />
          </motion.div>

          {/* Stepped cinematic line-by-line reveals */}
          <div className="min-h-[160px] flex flex-col items-center justify-center gap-4">
            <AnimatePresence mode="popLayout">
              {/* Line 1 */}
              <motion.h1
                key="narrative-1"
                className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
                initial={{ opacity: 0, scale: 0.95, filter: 'blur(5px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              >
                Rahmat... ❤️
              </motion.h1>

              {/* Line 2 */}
              {narrativeStep >= 1 && (
                <motion.p
                  key="narrative-2"
                  className="text-purple-100 text-lg sm:text-xl font-medium tracking-wide max-w-sm"
                  initial={{ opacity: 0, y: 15, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6 }}
                >
                  Bugungi kunim yanada chiroyli bo'ldi.
                </motion.p>
              )}

              {/* Line 3 */}
              {narrativeStep >= 2 && (
                <motion.p
                  key="narrative-3"
                  className="text-pink-300/80 text-base sm:text-lg font-light tracking-wide max-w-sm italic"
                  initial={{ opacity: 0, y: 15, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6 }}
                >
                  Sizni sabrsizlik bilan kutaman... ✨
                </motion.p>
              )}

              {/* Line 4 / Call-out Details */}
              {narrativeStep >= 3 && (
                <motion.div
                  key="narrative-4"
                  className="mt-4 flex items-center gap-2.5 bg-pink-500/10 border border-pink-500/20 px-4 py-2 rounded-full text-xs font-bold text-pink-300 tracking-wider uppercase shadow-[0_4px_16px_rgba(255,95,157,0.06)]"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 150, damping: 12 }}
                >
                  <HeartHandshake className="w-4 h-4 text-pink-400" />
                  <span>Tez orada ko'rishguncha</span>
                </motion.div>
              )}

              {/* Elegant dynamic Share and Gallery buttons */}
              {narrativeStep >= 3 && (
                <motion.div
                  key="buttons-container"
                  className="mt-6 flex flex-col sm:flex-row items-center gap-3 justify-center w-full"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  {/* Share button */}
                  <motion.button
                    id="share-journey-btn"
                    onClick={handleShare}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-pink-500/30 text-pink-200 hover:text-white px-6 py-3 rounded-full text-xs font-bold tracking-wider transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.2)] cursor-pointer"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    {shareStatus === 'copied' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-pink-300 animate-bounce" />
                        <span>Nusxalandi! ✨</span>
                      </>
                    ) : shareStatus === 'success' ? (
                      <>
                        <Heart className="w-3.5 h-3.5 text-pink-300 fill-pink-300" />
                        <span>Sarguzasht ulashildi! 🎉</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 animate-pulse" />
                        <span>Sarguzashtni ulashish</span>
                      </>
                    )}
                  </motion.button>

                  {/* Surprise Gallery Button */}
                  {onShowGallery && (
                    <motion.button
                      id="show-gallery-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowGallery();
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF5F9D] to-[#9333EA] hover:from-[#FF4D6D] hover:to-[#7E22CE] text-white px-6 py-3 rounded-full text-xs font-extrabold tracking-wider transition-all duration-300 shadow-[0_8px_24px_rgba(255,95,157,0.25)] hover:shadow-[0_12px_32px_rgba(255,95,157,0.4)] cursor-pointer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Camera className="w-3.5 h-3.5 animate-pulse" />
                      <span>Surpriz Galereya 🎁</span>
                    </motion.button>
                  )}

                  {/* Restart Journey Button */}
                  {onRestart && (
                    <motion.button
                      id="restart-journey-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRestart();
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-pink-500/30 text-pink-200/90 hover:text-white px-6 py-3 rounded-full text-xs font-bold tracking-wider transition-all duration-300 cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <span>Qayta boshlash 🔄</span>
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Small Elegant Footer */}
          <motion.div
            className="mt-14 pt-6 border-t border-white/5 w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 5.5, duration: 1.0 }}
          >
            <p className="text-[10px] tracking-[0.2em] uppercase font-mono text-purple-300/60 flex items-center justify-center gap-2">
              Made with <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 inline animate-pulse" /> just for you
            </p>
          </motion.div>
        </div>
      </GlassCard>

      {/* Interactive instruction hint */}
      <motion.p
        className="text-xs text-purple-300/40 tracking-widest text-center mt-6 pointer-events-none select-none font-mono"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 6.2 }}
      >
        EKRAN USTIGA BOSIB, YANADA KO'PROQ SHODLIK ULASHING ✨
      </motion.p>
    </div>
  );
}
