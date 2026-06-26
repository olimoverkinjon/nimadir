import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, X, ChevronLeft, ChevronRight, ZoomIn, Calendar, Sparkles, MapPin, ArrowLeft } from 'lucide-react';
import GlassCard from './GlassCard';
import { audio } from '../utils/audio';

interface GalleryScreenProps {
  onBack: () => void;
}

interface PhotoItem {
  id: number;
  src: string;
  title: string;
  date: string;
  location: string;
  caption: string;
  hearts: number;
}

interface GalleryParticle {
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
  isRain?: boolean;
  phase?: number;
}

export default function GalleryScreen({ onBack }: GalleryScreenProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>([
    {
      id: 1,
      src: '/src/assets/images/first_meeting_1782493323160.jpg',
      title: "Birinchi uchrashuv",
      date: "14-Oktyabr, 2024",
      location: "Yulduzlar ostida",
      caption: "Yulduzlar charqlab turgan o'sha ilk sehrli lahza... Bizning chiroyli sarguzashtimiz va umrbod xotiramiz shu erdan boshlangan edi. ✨❤️",
      hearts: 24
    },
    {
      id: 2,
      src: '/src/assets/images/cafe_date_1782493341522.jpg',
      title: "Shirin suhbatlar",
      date: "25-Noyabr, 2024",
      location: "Ajoyib Qahvaxona",
      caption: "Issiq qahva ifori, mayin musiqa va cheksiz shirin suhbatlar. Ko'zlaringizda butun dunyoni ko'rgan lahzalarim. ☕💖",
      hearts: 18
    },
    {
      id: 3,
      src: '/src/assets/images/starlit_walk_1782493356843.jpg',
      title: "Sehrli sayr",
      date: "31-Dekabr, 2024",
      location: "Kep-charog' xiyobon",
      caption: "Yulduzli tun va miltillovchi chiroqlar og'ushida, qo'l ushlashib kelajak sari tashlangan qadamlar... Dunyoda faqat biz bordek edik. 🌌👫",
      hearts: 32
    },
    {
      id: 4,
      src: '/src/assets/images/future_together_1782493374287.jpg',
      title: "Go'zal kelajak",
      date: "Kelajak orzulari",
      location: "Biz kutayotgan tonglar",
      caption: "Bizni kutayotgan beg'ubor tonglar va birgalikda erishadigan buyuk orzularimiz. Sen bilan har bir kun yorqin va baxtli bo'ladi. 🌅🏡❤️",
      hearts: 45
    }
  ]);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<GalleryParticle[]>([]);

  // Canvas particle engine setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    let spawnTimer = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const particles = particlesRef.current;

      // Gentle HeartRain Spawner
      spawnTimer++;
      const maxRainCount = width < 768 ? 15 : 35;
      const currentRainCount = particles.filter(p => p.isRain).length;

      if (spawnTimer % 20 === 0 && currentRainCount < maxRainCount) {
        const size = Math.random() * 8 + 6;
        const rainColors = [
          'rgba(255, 95, 157, 0.22)', 
          'rgba(255, 141, 184, 0.18)', 
          'rgba(147, 51, 234, 0.12)',
          'rgba(251, 113, 133, 0.16)'
        ];

        particles.push({
          x: Math.random() * width,
          y: -20,
          vx: 0,
          vy: Math.random() * 0.4 + 0.35, // Gentle slow fall
          size,
          type: 'heart',
          color: rainColors[Math.floor(Math.random() * rainColors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.012,
          opacity: Math.random() * 0.25 + 0.15,
          gravity: 0,
          fadeSpeed: 0,
          isRain: true,
          phase: Math.random() * Math.PI * 2
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.isRain) {
          // Heart rain continuous vertical move
          p.y += p.vy;
          if (p.phase !== undefined) {
            p.phase += 0.008;
            p.x += Math.sin(p.phase) * 0.25; // Sway side to side
          }
          p.rotation += p.rotationSpeed;

          // Fade out near the bottom
          if (p.y > height * 0.8) {
            p.opacity -= 0.003;
          }

          if (p.y > height + 20 || p.opacity <= 0) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          // Standard burst particles
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.vx *= 0.985;
          p.rotation += p.rotationSpeed;
          p.opacity -= p.fadeSpeed;

          if (p.opacity <= 0) {
            particles.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.opacity);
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
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, []);

  const triggerCelebration = () => {
    audio.playBell();
    setCelebrated(true);

    const colors = [
      '#FF5F9D', '#FF8DB8', '#FFB7D5', '#9333EA', // Luxury pinks and purples
      '#FFD700', '#FF4500', '#FF69B4', '#FFA07A'  // Golds, corals, sparkles
    ];

    const createBurst = (cx: number, cy: number, count = 100) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 3;
        const size = Math.random() * 11 + 5;
        const type = Math.random() < 0.45 ? 'heart' : Math.random() < 0.35 ? 'sparkle' : 'confetti';
        
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5,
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
      const blastCount = window.innerWidth < 768 ? 25 : 55;
      for (let i = 0; i < blastCount; i++) {
        const spreadAngle = angleRad + (Math.random() - 0.5) * 0.5;
        const speed = Math.random() * 11 + 6;
        const size = Math.random() * 12 + 6;
        const type = Math.random() < 0.45 ? 'heart' : Math.random() < 0.35 ? 'sparkle' : 'confetti';

        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 4,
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

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Dual cannons and center burst
    createBurst(w / 2, h / 2 - 50, 150);
    createCannonBlast(0, h, -45);
    createCannonBlast(w, h, -135);

    // Staggered second wave of celebration cannons
    setTimeout(() => {
      createCannonBlast(0, h, -35);
      audio.playPop();
    }, 400);

    setTimeout(() => {
      createCannonBlast(w, h, -145);
      audio.playPop();
    }, 800);

    setTimeout(() => {
      createBurst(w / 2, h / 3, 100);
      audio.playBell();
    }, 1200);
  };

  const handlePhotoClick = (index: number) => {
    setActiveIndex(index);
    setIsZoomed(false);
    audio.playBell();
  };

  const handleClose = () => {
    setActiveIndex(null);
    setIsZoomed(false);
    audio.playPop();
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIndex !== null) {
      const nextIdx = activeIndex === 0 ? photos.length - 1 : activeIndex - 1;
      setActiveIndex(nextIdx);
      setIsZoomed(false);
      audio.playPop();
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIndex !== null) {
      const nextIdx = activeIndex === photos.length - 1 ? 0 : activeIndex + 1;
      setActiveIndex(nextIdx);
      setIsZoomed(false);
      audio.playPop();
    }
  };

  const handleLoveClick = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setPhotos(prev =>
      prev.map(p => p.id === id ? { ...p, hearts: p.hearts + 1 } : p)
    );
    audio.playPop();
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto px-4 py-6 sm:py-10">
      
      {/* Top back control */}
      <div className="w-full flex justify-between items-center mb-6 sm:mb-10">
        <motion.button
          id="gallery-back-btn"
          onClick={() => {
            onBack();
            audio.playPop();
          }}
          className="flex items-center gap-2 text-pink-300 hover:text-white bg-white/[0.04] border border-white/10 hover:border-pink-500/30 px-4 py-2 rounded-full text-xs font-semibold tracking-wider transition-all cursor-pointer"
          whileHover={{ x: -3 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Orqaga qaytish</span>
        </motion.button>

        <div className="flex items-center gap-2 bg-pink-500/10 border border-pink-500/20 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold text-pink-300 tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          <span>Surpriz Galereya</span>
        </div>
      </div>

      <div className="text-center mb-8 sm:mb-12">
        <motion.h1 
          className="text-2xl sm:text-4xl font-black text-white tracking-tight"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Bizning Shirin <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-purple-400 font-extrabold">Xotiralarimiz</span>
        </motion.h1>
        <motion.p 
          className="text-purple-300/70 text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Siz bilan birga o'tgan go'zal kunlarni va orzu qilayotgan yorqin kelajagimizni ushbu sehrli burchakda jamladik. ✨
        </motion.p>
      </div>

      {/* Photos Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 w-full">
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id}
            className="group relative cursor-pointer outline-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -4 }}
            onClick={() => handlePhotoClick(index)}
          >
            <GlassCard className="overflow-hidden p-0 rounded-3xl border-white/10 hover:border-pink-500/30 transition-colors shadow-xl h-full flex flex-col justify-between">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                
                {/* Overlay hover effect */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b070e] via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />
                
                {/* Floating tags */}
                <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                  <span className="bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-semibold text-pink-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" />
                    {photo.date}
                  </span>
                </div>

                <div className="absolute top-3.5 right-3.5">
                  <motion.button
                    onClick={(e) => handleLoveClick(e, photo.id)}
                    className="w-8 h-8 rounded-full bg-white/15 hover:bg-[#FF5F9D] border border-white/20 backdrop-blur-md text-white hover:text-white flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                    whileTap={{ scale: 0.8 }}
                  >
                    <Heart className={`w-4 h-4 ${photo.hearts > 0 ? 'fill-current text-pink-100' : ''}`} />
                  </motion.button>
                </div>

                {/* Corner Zoom icon */}
                <div className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/50 backdrop-blur-md p-1.5 rounded-full text-pink-200 border border-white/10">
                  <ZoomIn className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Bottom text block */}
              <div className="p-5 flex flex-col justify-between flex-grow">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] text-purple-300/60 font-semibold uppercase tracking-wider mb-1">
                    <MapPin className="w-3 h-3 text-pink-400" />
                    <span>{photo.location}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-white tracking-tight group-hover:text-pink-300 transition-colors">
                    {photo.title}
                  </h3>
                  <p className="text-purple-200/75 text-xs font-light mt-1.5 line-clamp-2 leading-relaxed">
                    {photo.caption}
                  </p>
                </div>

                {/* Heart counter */}
                <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between text-[11px] font-medium text-pink-300/80">
                  <span className="italic text-purple-300/40">Rasmni kattalashtirish uchun bosing...</span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-[#FF5F9D] text-[#FF5F9D]" />
                    {photo.hearts} ta mehr
                  </span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Gallery Complete / Celebration Action Card */}
      <motion.div 
        className="mt-12 w-full max-w-md mx-auto text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <GlassCard className="p-6 sm:p-8 border-pink-500/20 bg-gradient-to-b from-[#12081a]/90 to-[#0b070e]/95 relative overflow-hidden group">
          {/* Ambient radial overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-pink-500/5 to-purple-500/5 pointer-events-none" />
          
          <Heart className="w-8 h-8 text-[#FF5F9D] fill-[#FF5F9D]/30 mx-auto mb-3 animate-pulse" />
          <h4 className="text-base sm:text-lg font-black text-white tracking-tight">Bizning Chiroyli Xotiramiz ✨</h4>
          <p className="text-xs text-purple-300/60 mt-2 leading-relaxed">
            Har bir o'tgan kun va kelajakdagi orzularimiz bizni baxtli qilishda davom etadi. Sarguzasht doimo davom etsin! ❤️
          </p>
          
          <motion.button
            id="complete-gallery-btn"
            onClick={triggerCelebration}
            className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF5F9D] via-rose-500 to-[#9333EA] text-white py-3.5 px-6 rounded-full text-xs font-black uppercase tracking-widest shadow-[0_8px_24px_rgba(255,95,157,0.3)] hover:shadow-[0_12px_32px_rgba(255,95,157,0.5)] transition-all cursor-pointer"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Sparkles className="w-4 h-4 animate-spin text-yellow-200" />
            <span>Nishonlash va Yakunlash 🎉</span>
          </motion.button>
        </GlassCard>
      </motion.div>

      {/* Particle Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[100] w-full h-full"
      />

      {/* Lightbox Overlay */}
      <AnimatePresence>
        {activeIndex !== null && (
          <motion.div
            id="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#060307]/95 backdrop-blur-2xl z-[999] flex flex-col justify-between items-center p-4 sm:p-8 select-none"
            onClick={handleClose}
          >
            {/* Top Toolbar */}
            <div className="w-full max-w-5xl flex justify-between items-center z-50">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-purple-300/60 uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                Rasm {activeIndex + 1} / {photos.length}
              </span>
              <button
                onClick={handleClose}
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-purple-300 hover:text-white hover:bg-white/10 hover:border-pink-500/30 flex items-center justify-center transition-all cursor-pointer shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Interactive Stage */}
            <div className="relative w-full max-w-4xl flex-grow flex items-center justify-center my-4 overflow-hidden">
              {/* Previous button */}
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 w-12 h-12 rounded-full bg-black/40 border border-white/5 text-purple-300 hover:text-white hover:bg-black/60 hover:border-pink-500/30 flex items-center justify-center transition-all z-50 cursor-pointer shadow-2xl"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Main Image View */}
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="relative max-h-[60vh] sm:max-h-[65vh] max-w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-[0_24px_50px_rgba(0,0,0,0.8)]"
                onClick={(e) => {
                  e.stopPropagation(); // Stop closing light box when image is clicked
                  setIsZoomed(!isZoomed);
                  audio.playPop();
                }}
              >
                <motion.img
                  src={photos[activeIndex].src}
                  alt={photos[activeIndex].title}
                  referrerPolicy="no-referrer"
                  className="max-h-[60vh] sm:max-h-[65vh] object-contain w-full cursor-zoom-in"
                  animate={{ scale: isZoomed ? 1.25 : 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                />
                
                {/* Floating instructions */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] text-pink-200 border border-white/10 pointer-events-none tracking-wider">
                  {isZoomed ? "Kichiklashtirish uchun bosing" : "Kattalashtirish uchun bosing 🔍"}
                </div>
              </motion.div>

              {/* Next button */}
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 w-12 h-12 rounded-full bg-black/40 border border-white/5 text-purple-300 hover:text-white hover:bg-black/60 hover:border-pink-500/30 flex items-center justify-center transition-all z-50 cursor-pointer shadow-2xl"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full max-w-3xl bg-black/40 border border-white/5 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-5 text-center shadow-2xl relative z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-pink-300 mb-1.5 font-bold">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {photos[activeIndex].date}
                </span>
                <span className="text-purple-500">•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {photos[activeIndex].location}
                </span>
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {photos[activeIndex].title}
              </h2>
              
              <p className="text-purple-100 text-xs sm:text-sm font-light mt-3 leading-relaxed max-w-2xl mx-auto px-1 sm:px-4">
                {photos[activeIndex].caption}
              </p>

              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  onClick={(e) => handleLoveClick(e, photos[activeIndex].id)}
                  className="flex items-center gap-2 bg-[#FF5F9D]/10 hover:bg-[#FF5F9D]/20 border border-[#FF5F9D]/20 hover:border-[#FF5F9D]/40 text-[#FF8DB8] px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer shadow-md"
                  whileTap={{ scale: 0.9 }}
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>Sizga ham yoqdimi? ({photos[activeIndex].hearts})</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
