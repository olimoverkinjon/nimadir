// Web Audio API procedural synthesizer for sound effects, with HTML5 Audio for background music
class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = true;
  private loopIntervalId: any = null;
  private currentStep = 0;

  // Romantic chord progression (frequencies in Hz) for fallback synth
  private chords = [
    [130.81, 196.00, 246.94, 293.66, 329.63], // C3, G3, B3, D4, E4
    [110.00, 164.81, 196.00, 261.63, 493.88], // A2, E3, G3, C4, B4
    [87.31, 130.81, 174.61, 220.00, 349.23],  // F2, C3, F3, A3, F4
    [98.00, 146.83, 174.61, 246.94, 440.00]   // G2, D3, F3, B3, A4
  ];

  // Background Music properties
  private bgMusic: HTMLAudioElement | null = null;
  private useSynthFallback = false;
  private currentVolume = 0; // Current active volume
  private targetVolume = 0.20; // Default volume 20%
  private fadeInterval: any = null;

  constructor() {
    // Audio Context is initialized lazily upon first user interaction to comply with browser autoplay policies
  }

  private init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    
    // Low pass filter to make the sound warm and soft
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;

    this.synthGain = this.ctx.createGain();
    this.synthGain.gain.value = 0.20; // Default volume

    // Connections
    this.synthGain.connect(filter);
    filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Initial mute state
    this.masterGain.gain.value = this.isMuted ? 0 : 1;
  }

  private initBgMusic() {
    if (this.bgMusic) return;
    this.bgMusic = new Audio('/audio/perfect.mp3');
    this.bgMusic.loop = true;
    this.bgMusic.preload = 'metadata'; // Preload metadata only as requested

    this.bgMusic.addEventListener('error', (e) => {
      console.warn("Background music file '/audio/perfect.mp3' failed to load or is missing. Using high-quality procedural synth fallback.", e);
      this.useSynthFallback = true;
      if (this.isPlaying) {
        this.startSynthLoop();
      }
    });
  }

  public setVolume(vol: number) {
    this.targetVolume = Math.max(0, Math.min(1, vol));
    
    // If not currently fading, apply directly
    if (!this.fadeInterval) {
      this.currentVolume = this.targetVolume;
      const activeVol = this.isMuted ? 0 : this.currentVolume;
      if (this.bgMusic && !this.useSynthFallback) {
        this.bgMusic.volume = activeVol;
      }
      if (this.synthGain && this.useSynthFallback) {
        this.synthGain.gain.value = activeVol;
      }
    }
  }

  public getVolume() {
    return this.targetVolume;
  }

  private fadeTo(target: number, durationMs: number, onComplete?: () => void) {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    const startTime = performance.now();
    const startVol = this.currentVolume;
    const diff = target - startVol;
    const intervalTime = 30;

    this.fadeInterval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      this.currentVolume = startVol + diff * progress;

      // Update actual volume taking mute into account
      const activeVol = this.isMuted ? 0 : this.currentVolume;
      if (this.bgMusic && !this.useSynthFallback) {
        this.bgMusic.volume = activeVol;
      }
      if (this.synthGain && this.useSynthFallback) {
        this.synthGain.gain.value = activeVol;
      }

      if (progress >= 1) {
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
        if (onComplete) onComplete();
      }
    }, intervalTime);
  }

  // Synthesizes a soft, warm rhodes/piano-like key pop
  private playPianoNote(freq: number, time: number, duration = 1.5, velocity = 0.5) {
    if (!this.ctx || !this.synthGain) return;

    // Primary warm sine wave
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;

    // Gentle metallic color overtone (sine wave)
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;

    const gainNode = this.ctx.createGain();
    
    // Warm Rhodes envelope: rapid attack, slow decay, warm release
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(velocity * 0.45, time + 0.04);
    gainNode.gain.exponentialRampToValueAtTime(velocity * 0.15, time + 0.3);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    filter.frequency.exponentialRampToValueAtTime(300, time + duration);

    // Assemble nodes
    osc1.connect(filter);
    osc2.connect(filter);
    
    // Add subtle overtone gain
    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.15;
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);

    filter.connect(gainNode);
    gainNode.connect(this.synthGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration);
    osc2.stop(time + duration);
  }

  private startSynthLoop() {
    if (this.loopIntervalId) return;
    this.init();

    const stepTime = 0.6; // 600ms per note arpeggio
    this.loopIntervalId = setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const chordIdx = Math.floor(this.currentStep / 8) % this.chords.length;
      const noteIdx = this.currentStep % 8;
      
      const currentChord = this.chords[chordIdx];
      
      // Select note from chord based on arpeggio pattern
      let freq = currentChord[0]; // Default root
      if (noteIdx === 0) freq = currentChord[0]; // Bass
      else if (noteIdx === 1) freq = currentChord[1]; // Third
      else if (noteIdx === 2) freq = currentChord[2]; // Fifth
      else if (noteIdx === 3) freq = currentChord[3]; // Seventh
      else if (noteIdx === 4) freq = currentChord[4]; // Ninth
      else if (noteIdx === 5) freq = currentChord[3];
      else if (noteIdx === 6) freq = currentChord[2];
      else if (noteIdx === 7) freq = currentChord[1];

      // Occasional random gentle sparkle on top
      if (Math.random() < 0.15 && noteIdx % 2 === 0) {
        const sparkleFreq = currentChord[4] * 2;
        this.playPianoNote(sparkleFreq, now, 2.0, 0.15);
      }

      this.playPianoNote(freq, now, 2.2, 0.45);
      this.currentStep++;
    }, stepTime * 1000);
  }

  private stopSynthLoop() {
    if (this.loopIntervalId) {
      clearInterval(this.loopIntervalId);
      this.loopIntervalId = null;
    }
  }

  public startMusic(fromBeginning = false) {
    this.init();
    this.initBgMusic();
    
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.useSynthFallback) {
      this.startSynthLoop();
      this.fadeTo(this.targetVolume, 2000);
    } else if (this.bgMusic) {
      if (fromBeginning) {
        this.bgMusic.currentTime = 0;
      }
      
      // Force fully loading when choosing to play
      this.bgMusic.volume = 0;
      this.bgMusic.play().catch((err) => {
        console.warn("Autoplay was blocked or audio load error. Falling back to synth loop.", err);
        this.useSynthFallback = true;
        this.startSynthLoop();
        this.fadeTo(this.targetVolume, 2000);
      });

      if (!this.useSynthFallback) {
        this.fadeTo(this.targetVolume, 2000);
      }
    }
  }

  public stopMusic() {
    this.isPlaying = false;
    this.stopSynthLoop();
    
    if (this.bgMusic) {
      this.bgMusic.pause();
    }
  }

  public fadeIn(durationMs = 2000) {
    this.isMuted = false;
    this.init();
    
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.masterGain) {
      this.masterGain.gain.value = 1;
    }

    if (!this.isPlaying) {
      this.startMusic();
    } else {
      this.fadeTo(this.targetVolume, durationMs);
    }
  }

  public fadeOut(durationMs = 1500, onComplete?: () => void) {
    this.fadeTo(0, durationMs, () => {
      this.stopMusic();
      if (onComplete) onComplete();
    });
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.init();
    this.initBgMusic();
    
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 1;
    }

    if (muted) {
      // Fade out over 1.5 seconds as requested (do not pause immediately to preserve playback position)
      this.fadeTo(0, 1500);
    } else {
      // Fade in over 2 seconds as requested
      if (!this.isPlaying) {
        this.startMusic();
      } else {
        this.fadeTo(this.targetVolume, 2000);
      }
    }
  }

  public getMuted() {
    return this.isMuted;
  }

  public isPlayingMusic() {
    return this.isPlaying;
  }

  // --- SHORT INTERACTIVE SOUND EFFECTS ---

  // Cute bubble/pop sound
  public playPop() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Sliding frequency for a "pop" feeling
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.08);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Soft romantic magical bell
  public playBell() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5 note

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    const delay = this.ctx.createDelay();
    delay.delayTime.value = 0.15;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.3;

    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    // Echo effect
    gain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(this.masterGain!);

    osc.start(now);
    osc.stop(now + 0.8);
  }

  // High-pitch magic pop for confetti bursts
  public playConfetti() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Play multiple sparkling high notes in rapid succession
    for (let i = 0; i < 5; i++) {
      const timeOffset = i * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800 + Math.random() * 600, now + timeOffset);

      gain.gain.setValueAtTime(0, now + timeOffset);
      gain.gain.linearRampToValueAtTime(0.06, now + timeOffset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + timeOffset);
      osc.stop(now + timeOffset + 0.16);
    }
  }

  // Elegant arpeggiated victory chord on successful date acceptance!
  public playSuccessMelody() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Major 7th chord arpeggio going upwards: C4, E4, G4, B4, C5, E5
    const notes = [261.63, 329.63, 392.00, 493.88, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.1, now + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + delay);
      osc.stop(now + delay + 1.2);
    });
  }
}

export const audio = new AudioManager();
export default audio;
