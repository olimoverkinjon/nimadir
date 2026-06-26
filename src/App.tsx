import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QUESTIONS } from './data/questions';
import { ScreenState, Answer } from './types';
import { audio } from './utils/audio';
import { useLocalStorage } from './hooks/useLocalStorage';

// Components
import Hero from './components/Hero';
import Progress from './components/Progress';
import QuestionScreen from './components/QuestionScreen';
import LoadingScreen from './components/LoadingScreen';
import FinalScreen from './components/FinalScreen';
import SuccessScreen from './components/SuccessScreen';
import GalleryScreen from './components/GalleryScreen';
import Particles from './components/Particles';
import Cursor from './components/Cursor';
import MusicPlayerWidget from './components/MusicPlayerWidget';

// Helper to calculate dynamic background tones based on user journey progress
const getBackgroundStyle = (screen: ScreenState, currentQuestionIdx: number) => {
  let r = 0;
  if (screen === 'opening') {
    r = 0;
  } else if (screen === 'questions') {
    // Progress scale from 0.1 to 0.7 through the 6 questions
    r = 0.1 + (0.6 * (currentQuestionIdx / (QUESTIONS.length - 1 || 1)));
  } else if (screen === 'loading') {
    r = 0.75;
  } else if (screen === 'final') {
    r = 0.85;
  } else { // success, gallery
    r = 1.0;
  }

  // Linear interpolation function helper for hex colors
  const interpolateColor = (color1: string, color2: string, factor: number) => {
    const r1 = parseInt(color1.substring(1, 3), 16);
    const g1 = parseInt(color1.substring(3, 5), 16);
    const b1 = parseInt(color1.substring(5, 7), 16);

    const r2 = parseInt(color2.substring(1, 3), 16);
    const g2 = parseInt(color2.substring(3, 5), 16);
    const b2 = parseInt(color2.substring(5, 7), 16);

    const rRes = Math.round(r1 + factor * (r2 - r1));
    const gRes = Math.round(g1 + factor * (g2 - g1));
    const bRes = Math.round(b1 + factor * (b2 - b1));

    const toHex = (c: number) => {
      const hex = c.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(rRes)}${toHex(gRes)}${toHex(bRes)}`;
  };

  // Interpolate three primary background layer tones
  // Transitions from deep mystical midnight violet into warm, vibrant, romantic pink-plum aura
  const baseBg = interpolateColor('#0b070e', '#14061a', r);
  const aurora1 = interpolateColor('#120919', '#2d0a33', r);
  const aurora2 = interpolateColor('#1a1024', '#440f47', r);
  
  const glowOpacity = 0.05 + r * 0.12;
  const shadowColor = interpolateColor('#9333EA', '#FF5F9D', r);

  return {
    '--bg-base': baseBg,
    '--bg-aurora-1': aurora1,
    '--bg-aurora-2': aurora2,
    '--glow-opacity': String(glowOpacity),
    '--shadow-color': shadowColor,
    transition: 'all 1.5s cubic-bezier(0.25, 1, 0.5, 1)', // cinematic slow fluid blend
  } as React.CSSProperties;
};

export default function App() {
  const [screen, setScreen] = useLocalStorage<ScreenState>('romantic_journey_screen', 'opening');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useLocalStorage<number>('romantic_journey_question_idx', 0);
  const [isMuted, setIsMuted] = useLocalStorage<boolean>('romantic_journey_muted', true);
  const [startTime, setStartTime] = useLocalStorage<number | null>('romantic_journey_start_time', null);
  const [endTime, setEndTime] = useLocalStorage<number | null>('romantic_journey_end_time', null);
  const [selectedAnswers, setSelectedAnswers] = useLocalStorage<Record<number, Answer>>('romantic_journey_selected_answers', {});

  // Synchronize mute state with AudioManager
  useEffect(() => {
    audio.setMuted(isMuted);
  }, [isMuted]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      audio.stopMusic();
    };
  }, []);

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (!nextMute) {
      // Start the music loop if unmuted
      audio.startMusic();
    }
  };

  const handleRestart = () => {
    setScreen('opening');
    setCurrentQuestionIdx(0);
    setStartTime(null);
    setEndTime(null);
    setSelectedAnswers({});
    audio.playPop();
  };

  const handleAnswerSelected = (answer: Answer) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: answer
    }));

    if (currentQuestionIdx < QUESTIONS.length - 1) {
      // Move to next question with a smooth delay
      setTimeout(() => {
        setCurrentQuestionIdx((prev) => prev + 1);
      }, 300);
    } else {
      // Completed all questions, move to the loading step
      setTimeout(() => {
        setScreen('loading');
      }, 400);
    }
  };

  return (
    <div 
      style={{
        backgroundColor: 'var(--bg-base)',
        ...getBackgroundStyle(screen, currentQuestionIdx)
      }}
      className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto noise-overlay transition-all duration-[1500ms] ease-out"
    >
      
      {/* Subtle Aurora Overlay */}
      <div 
        style={{
          background: 'linear-gradient(to bottom, var(--bg-aurora-1) 0%, var(--bg-aurora-2) 100%)',
          opacity: 0.85
        }}
        className="absolute inset-0 -z-20 w-full h-full pointer-events-none transition-all duration-[1500ms] ease-out" 
      />
      
      {/* Delicate natural paper texture overlay for high-end tactile quality */}
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none -z-10 natural-paper-texture" />

      {/* Floating Sparkles, Hearts, and Lights Particle Overlay */}
      <Particles />

      {/* Premium Apple-Style Custom Cursor (Desktop only) */}
      <Cursor />

      {/* Floating Interactive Music Player Widget */}
      <MusicPlayerWidget isMuted={isMuted} onToggleMute={toggleMute} screen={screen} />

      {/* Page Content Area */}
      <main className="flex-grow flex items-center justify-center w-full py-16 sm:py-24 md:py-28 px-4 relative z-20 overflow-visible">
        <AnimatePresence mode="wait">
          
          {screen === 'opening' && (
            <motion.div
              key="opening-view"
              className="w-full"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, y: -20, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <Hero 
                onStart={() => {
                  setStartTime(Date.now());
                  setScreen('questions');
                }} 
                isMuted={isMuted} 
                onToggleMute={toggleMute} 
              />
            </motion.div>
          )}

          {screen === 'questions' && (
            <motion.div
              key="questions-view"
              className="w-full flex flex-col items-center"
              initial={{ opacity: 0, scale: 1.02, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              {/* Top progress indicator bar */}
              <Progress current={currentQuestionIdx} total={QUESTIONS.length} />
              
              <QuestionScreen 
                question={QUESTIONS[currentQuestionIdx]} 
                onAnswerSelected={handleAnswerSelected} 
              />
            </motion.div>
          )}

          {screen === 'loading' && (
            <motion.div
              key="loading-view"
              className="w-full"
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <LoadingScreen onComplete={() => {
                if (startTime && !endTime) {
                  setEndTime(Date.now());
                }
                setScreen('final');
              }} />
            </motion.div>
          )}

          {screen === 'final' && (
            <motion.div
              key="final-view"
              className="w-full"
              initial={{ opacity: 0, scale: 1.02, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -15, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <FinalScreen 
                onSuccess={() => setScreen('success')} 
                interactionDuration={startTime ? ((endTime || Date.now()) - startTime) / 1000 : 42}
              />
            </motion.div>
          )}

          {screen === 'success' && (
            <motion.div
              key="success-view"
              className="w-full"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            >
              <SuccessScreen 
                onShowGallery={() => setScreen('gallery')} 
                onRestart={handleRestart}
              />
            </motion.div>
          )}

          {screen === 'gallery' && (
            <motion.div
              key="gallery-view"
              className="w-full"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <GalleryScreen onBack={() => setScreen('success')} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

    </div>
  );
}
