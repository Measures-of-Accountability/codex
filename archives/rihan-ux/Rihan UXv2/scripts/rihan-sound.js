/**
 * Rihan Tactical UXv2 — Audio Engine
 * Dual-Mode Romulan Acoustic System:
 * 1. Authentic On-Screen Console Ambience Loops (extracted directly from LCARS source recordings)
 * 2. Zero-dependency Web Audio API procedural sound synthesizer (disruptor fire, cloaking phase sweep,
 *    quantum singularity resonance, and tactical key chirps).
 */

(function (window) {
  'use strict';

  class RihanSoundEngine {
    constructor() {
      this.audioCtx = null;
      this.masterGain = null;
      this.isMuted = false;
      this.isInitialized = false;

      // Ambience audio element
      this.ambientPlayer = null;
      this.currentStationId = null;

      // Ambient track map
      this.ambientTracks = {
        'station-warbird-location': 'assets/audio/ambient_warbird_loc.mp3',
        'station-bop-bridge': 'assets/audio/ambient_bop_bridge.mp3',
        'station-bop-systems': 'assets/audio/ambient_bop_console.mp3',
        'station-nemesis-valdore': 'assets/audio/ambient_nemesis_valdore.mp3'
      };

      // Active synthesizer nodes
      this.singularityNodes = null;
      this.redAlertTimer = null;
      this.isRedAlertActive = false;

      // Volume settings
      this.synthVolume = 0.45;
      this.ambientVolume = 0.35;
    }

    init() {
      if (this.isInitialized) return;

      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
          this.masterGain = this.audioCtx.createGain();
          this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.synthVolume, this.audioCtx.currentTime);
          this.masterGain.connect(this.audioCtx.destination);
        }

        // Initialize ambient audio element
        this.ambientPlayer = new Audio();
        this.ambientPlayer.loop = true;
        this.ambientPlayer.volume = this.isMuted ? 0 : this.ambientVolume;

        this.isInitialized = true;

        // Auto-resume audio context on first user interaction
        const resumeAudio = () => {
          if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
          }
          if (this.ambientPlayer && this.ambientPlayer.paused && !this.isMuted && this.ambientPlayer.src) {
            this.ambientPlayer.play().catch(() => {});
          }
          window.removeEventListener('click', resumeAudio);
          window.removeEventListener('keydown', resumeAudio);
        };

        window.addEventListener('click', resumeAudio, { once: true });
        window.addEventListener('keydown', resumeAudio, { once: true });
      } catch (err) {
        console.warn('[RihanSound] Web Audio init failed:', err);
      }
    }

    ensureContext() {
      if (!this.isInitialized) this.init();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }

    /* -------------------------------------------------------------
       AUTHENTIC CONSOLE AMBIENCE CONTROLLER
    ------------------------------------------------------------- */
    switchStationAmbience(stationId) {
      this.ensureContext();
      if (!this.ambientPlayer) return;
      if (this.currentStationId === stationId) return;

      this.currentStationId = stationId;
      const trackSrc = this.ambientTracks[stationId];
      if (!trackSrc) return;

      // Smooth cross-fade or switch
      const prevVolume = this.isMuted ? 0 : this.ambientVolume;
      try {
        this.ambientPlayer.src = trackSrc;
        this.ambientPlayer.volume = prevVolume;
        if (!this.isMuted) {
          this.ambientPlayer.play().catch(() => {
            // Browser autoplay restrictions may wait for first gesture
          });
        }
      } catch (err) {
        console.warn('[RihanSound] Failed to play ambience:', err);
      }
    }

    toggleMute() {
      this.isMuted = !this.isMuted;

      if (this.masterGain && this.audioCtx) {
        this.masterGain.gain.setValueAtTime(
          this.isMuted ? 0 : this.synthVolume,
          this.audioCtx.currentTime
        );
      }

      if (this.ambientPlayer) {
        this.ambientPlayer.volume = this.isMuted ? 0 : this.ambientVolume;
        if (this.isMuted) {
          this.ambientPlayer.pause();
        } else if (this.ambientPlayer.src) {
          this.ambientPlayer.play().catch(() => {});
        }
      }

      return !this.isMuted;
    }

    /* -------------------------------------------------------------
       PROCEDURAL WEB AUDIO SYNTHESIZER
    ------------------------------------------------------------- */

    /**
     * Romulan Tactical Key Beeps & Chirps
     */
    playBeep(type = 'standard') {
      if (this.isMuted) return;
      this.ensureContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.masterGain);

      if (type === 'glyph' || type === 'key') {
        // High-pitched crystal Romulan capacitive touch chirp
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(2240, now + 0.04);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'tactical' || type === 'target') {
        // Dual-frequency targeting acquisition chirp
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1760, now + 0.03);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'station') {
        // Station switch sweep
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(1260, now + 0.08);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (type === 'alert') {
        // Warning alert ping
        osc.type = 'square';
        osc.frequency.setValueAtTime(659.25, now);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        // Standard LCARS input chirp
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    }

    /**
     * Romulan Heavy Disruptor Discharge
     */
    playDisruptor() {
      if (this.isMuted) return;
      this.ensureContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + 0.45);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(840, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.45);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.5);
    }

    /**
     * High-Yield Plasma Torpedo Ignition
     */
    playPlasmaTorpedo() {
      if (this.isMuted) return;
      this.ensureContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(120, now);
      osc1.frequency.exponentialRampToValueAtTime(450, now + 0.25);
      osc1.frequency.exponentialRampToValueAtTime(60, now + 0.7);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(240, now);
      osc2.frequency.exponentialRampToValueAtTime(900, now + 0.25);
      osc2.frequency.exponentialRampToValueAtTime(110, now + 0.7);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.8);
      osc2.stop(now + 0.8);
    }

    /**
     * Molecular Phased Cloak Modulation Sweep
     */
    playCloakPhase(isCloaking = true) {
      if (this.isMuted) return;
      this.ensureContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      filter.type = 'bandpass';
      filter.Q.value = 4;

      osc.type = 'sawtooth';

      if (isCloaking) {
        // Descending phase distortion into void
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.9);
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(120, now + 0.9);
      } else {
        // Ascending phase shimmer decloak
        osc.frequency.setValueAtTime(70, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.85);
        filter.frequency.setValueAtTime(140, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.85);
      }

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.95);
    }

    /**
     * Red Alert Siren Pulsing Klaxon
     */
    setRedAlert(active) {
      if (this.isRedAlertActive === active) return;
      this.isRedAlertActive = active;

      if (!active) {
        if (this.redAlertTimer) {
          clearInterval(this.redAlertTimer);
          this.redAlertTimer = null;
        }
        return;
      }

      const pulseKlaxon = () => {
        if (!this.isRedAlertActive || this.isMuted) return;
        this.ensureContext();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(880, now + 0.4);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.45);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.48);
      };

      pulseKlaxon();
      this.redAlertTimer = setInterval(pulseKlaxon, 900);
    }

    /**
     * Continuous Quantum Singularity Core Resonance Hum
     */
    startSingularityHum(outputTW = 1.48) {
      if (this.singularityNodes) return;
      this.ensureContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const baseFreq = 54 + (outputTW * 4);

      const oscSub = this.audioCtx.createOscillator();
      const oscHarmonic = this.audioCtx.createOscillator();
      const gainSub = this.audioCtx.createGain();
      const gainHarmonic = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, now);

      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(baseFreq, now);

      oscHarmonic.type = 'triangle';
      oscHarmonic.frequency.setValueAtTime(baseFreq * 2, now);

      gainSub.gain.setValueAtTime(0.08, now);
      gainHarmonic.gain.setValueAtTime(0.03, now);

      oscSub.connect(filter);
      oscHarmonic.connect(filter);
      filter.connect(gainSub);
      gainSub.connect(this.masterGain);

      oscSub.start();
      oscHarmonic.start();

      this.singularityNodes = {
        oscSub,
        oscHarmonic,
        gainSub,
        filter
      };
    }

    modulateSingularityHum(outputTW) {
      if (!this.singularityNodes || !this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const baseFreq = 54 + (outputTW * 4);
      this.singularityNodes.oscSub.frequency.setTargetAtTime(baseFreq, now, 0.1);
      this.singularityNodes.oscHarmonic.frequency.setTargetAtTime(baseFreq * 2, now, 0.1);
    }
  }

  // Export singleton
  window.RihanSoundSystem = new RihanSoundEngine();
})(window);

