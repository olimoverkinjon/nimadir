import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  type: 'heart' | 'sparkle' | 'light';
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  pulseSpeed?: number;
  pulseTimer?: number;
}

export default function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const checkDevice = () => {
      setIsDesktop(window.innerWidth > 768 && !('ontouchstart' in window));
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Track mouse coordinates for trail
    const mouse = { x: 0, y: 0, active: false, lastX: 0, lastY: 0 };

    // Dynamic scale observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = canvas.width = entry.contentRect.width || window.innerWidth;
        height = canvas.height = entry.contentRect.height || window.innerHeight;
      }
    });
    resizeObserver.observe(document.body);

    // Color palettes
    const heartColors = [
      'rgba(255, 95, 157, 0.18)', 
      'rgba(255, 141, 184, 0.15)', 
      'rgba(147, 51, 234, 0.12)'
    ];
    const sparkleColors = [
      'rgba(255, 215, 0, 0.25)', 
      'rgba(255, 255, 255, 0.3)'
    ];

    const isMobile = width < 768;

    // Aurora slow-moving light blobs definition - fewer on mobile to conserve GPU/battery
    const lightBlobs = isMobile ? [
      { x: width * 0.3, y: height * 0.4, vx: 0.1, vy: 0.08, radius: Math.min(width, height) * 0.45, color: 'rgba(255, 95, 157, 0.07)' },
      { x: width * 0.7, y: height * 0.6, vx: -0.08, vy: -0.1, radius: Math.min(width, height) * 0.5, color: 'rgba(147, 51, 234, 0.07)' }
    ] : [
      { x: width * 0.2, y: height * 0.3, vx: 0.15, vy: 0.1, radius: Math.min(width, height) * 0.5, color: 'rgba(255, 95, 157, 0.08)' },
      { x: width * 0.8, y: height * 0.7, vx: -0.1, vy: -0.15, radius: Math.min(width, height) * 0.6, color: 'rgba(147, 51, 234, 0.08)' },
      { x: width * 0.5, y: height * 0.5, vx: 0.08, vy: -0.08, radius: Math.min(width, height) * 0.55, color: 'rgba(251, 113, 133, 0.06)' }
    ];

    // Create a particle
    const createParticle = (type?: 'heart' | 'sparkle' | 'light', fromBottom = false): Particle => {
      const actualType = type || (Math.random() < 0.45 ? 'heart' : 'sparkle');
      const size = actualType === 'heart' 
        ? Math.random() * (isMobile ? 6 : 8) + 4 
        : Math.random() * 2 + 1;

      const x = Math.random() * width;
      const y = fromBottom ? height + size * 2 : Math.random() * height;

      // Extremely slow drift speeds for premium background feel
      const speedY = -(Math.random() * (isMobile ? 0.18 : 0.25) + 0.08);
      const speedX = (Math.random() - 0.5) * 0.1;

      return {
        x,
        y,
        size,
        speedY,
        speedX,
        type: actualType,
        opacity: Math.random() * 0.2 + 0.05,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.004,
        color: actualType === 'heart' 
          ? heartColors[Math.floor(Math.random() * heartColors.length)]
          : sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
        pulseSpeed: actualType === 'sparkle' ? Math.random() * 0.012 + 0.005 : undefined,
        pulseTimer: Math.random() * 10
      };
    };

    // Initialize particles - significantly lower count on mobile for peak performance
    const maxParticlesCount = isMobile ? 18 : 45;
    const particleCount = Math.min(maxParticlesCount, Math.floor((width * height) / 32000));
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle());
    }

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

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const dx = mouse.x - mouse.lastX;
      const dy = mouse.y - mouse.lastY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Mouse trail particles with nice glowing colors
      if (distance > 8 && particles.length < 130) {
        const isHeart = Math.random() < 0.5;
        particles.push({
          x: mouse.x + (Math.random() - 0.5) * 10,
          y: mouse.y + (Math.random() - 0.5) * 10,
          size: isHeart ? Math.random() * 6 + 4 : Math.random() * 2 + 1,
          speedY: (Math.random() - 0.5) * 0.4 - 0.4,
          speedX: (Math.random() - 0.5) * 0.4,
          type: isHeart ? 'heart' : 'sparkle',
          opacity: 0.65,
          rotation: Math.random() * Math.PI,
          rotationSpeed: (Math.random() - 0.5) * 0.04,
          color: isHeart ? 'rgba(255, 95, 157, 0.45)' : 'rgba(255, 215, 0, 0.5)',
          pulseSpeed: isHeart ? undefined : 0.04,
          pulseTimer: 0
        });

        mouse.lastX = mouse.x;
        mouse.lastY = mouse.y;
      }
    };

    if (isDesktop) {
      window.addEventListener('mousemove', handleMouseMove);
    }

    // Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw premium Aurora light blobs mesh first
      lightBlobs.forEach((blob) => {
        // Move slowly
        blob.x += blob.vx;
        blob.y += blob.vy;

        // Bounce boundaries
        if (blob.x < -blob.radius || blob.x > width + blob.radius) blob.vx *= -1;
        if (blob.y < -blob.radius || blob.y > height + blob.radius) blob.vy *= -1;

        // Draw soft radial aura gradient
        const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
        gradient.addColorStop(0, blob.color);
        gradient.addColorStop(1, 'rgba(11, 7, 14, 0)');
        
        ctx.save();
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      });

      // 2. Draw standard floating sparkles and hearts
      particles.forEach((p, idx) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        // Sway physics
        if (p.type === 'heart') {
          p.speedX += Math.sin(p.y * 0.005 + p.rotation) * 0.005;
          p.speedX = Math.max(-0.4, Math.min(0.4, p.speedX));
        }

        // Pulse sparkles
        if (p.type === 'sparkle' && p.pulseSpeed && p.pulseTimer !== undefined) {
          p.pulseTimer += p.pulseSpeed;
          p.opacity = Math.max(0.04, Math.sin(p.pulseTimer) * 0.12 + 0.15);
        }

        // Fade out active mouse trails
        if (p.opacity > 0.25) {
          p.opacity -= 0.006;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;

        if (p.type === 'heart') {
          drawHeart(ctx, -p.size / 2, -p.size / 2, p.size);
          ctx.fill();
        } else {
          // Sparkle
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(0, 0, p.size, 0);
          ctx.quadraticCurveTo(0, 0, 0, p.size);
          ctx.quadraticCurveTo(0, 0, -p.size, 0);
          ctx.quadraticCurveTo(0, 0, 0, -p.size);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();

        // Recycle/expire
        const isOutOfBounds = p.y < -p.size * 2;
        if (isOutOfBounds || p.opacity <= 0) {
          if (particles.length <= particleCount) {
            particles[idx] = createParticle(undefined, true);
          } else {
            particles.splice(idx, 1);
          }
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (isDesktop) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [isDesktop]);

  return (
    <canvas
      id="ambient-particles"
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10 w-full h-full bg-[#0b070e]"
    />
  );
}
