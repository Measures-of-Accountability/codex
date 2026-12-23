/**
 * Rihan Warbird Sound Synthesizer Engine (Web Audio API)
 * High-fidelity, zero-dependency procedural audio synthesis
 * Recreates authentic Romulan bridge acoustic environments, tactical weapons,
 * cloaking phase sweeps, and quantum singularity resonance.
 */

(function (window) {
  'use strict';

  class RihanSoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.isMuted = false;
      this.isInitialized = false;

      // Ongoing sound nodes
      this.singularityNodes = null;
      this.redAlertTimer = null;
      this.isRedAlertActive = false;

      // Audio state
      this.volume = 0.65;
    }

    init() {
      if (this.isInitialized) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        this.isInitialized = true;

        // Auto-resume if suspended by browser autoplay policy
        if (this.ctx.state === 'suspended') {
          const resume = () => {
            if (this.ctx && this.ctx.state === 'suspended') {
              this.ctx.resume();
            }
            window.removeEventListener('click', resume);
            window.removeEventListener('keydown', resume);
            window.removeEventListener('touchstart', resume);
          };
          window.addEventListener('click', resume, { once: true });
          window.addEventListener('keydown', resume, { once: true });
          window.addEventListener('touchstart', resume, { once: true });
        }
      } catch (err) {
        console.warn('Web Audio API not supported or blocked:', err);
      }
    }

    ensureContext() {
      if (!this.isInitialized) {
        this.init();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    setMute(mute) {
      this.isMuted = mute;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(mute ? 0 : this.volume, this.ctx.currentTime);
      }
      return this.isMuted;
    }

    toggleMute() {
      return this.setMute(!this.isMuted);
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.masterGain && this.ctx && !this.isMuted) {
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      }
    }

    /**
     * Tactile Chevron & Button Chirps
     */
    playBeep(variant = 'standard') {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.masterGain);

      switch (variant) {
        case 'tactical':
          // Sharp double-chirp (1020Hz -> 780Hz)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1020, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.05);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
          osc.start(now);
          osc.stop(now + 0.075);
          break;

        case 'acknowledge':
          // Low resonant acknowledgment tone (480Hz -> 620Hz)
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(480, now);
          osc.frequency.linearRampToValueAtTime(620, now + 0.06);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.start(now);
          osc.stop(now + 0.095);
          break;

        case 'warning':
          // Harsh buzzer
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(260, now);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.start(now);
          osc.stop(now + 0.15);
          break;

        case 'subtle':
          // Soft capacitive touch
          osc.type = 'sine';
          osc.frequency.setValueAtTime(640, now);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.start(now);
          osc.stop(now + 0.045);
          break;

        case 'standard':
        default:
          // Signature Romulan console chirp (880Hz -> 540Hz)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(540, now + 0.06);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.085);
          break;
      }
    }

    /**
     * Artificial Quantum Singularity Background Drone
     * Deep hypnotic continuous low-frequency hum with oscillating gravitational waves
     */
    startSingularityHum() {
      this.ensureContext();
      if (!this.ctx || this.singularityNodes) return;

      const now = this.ctx.currentTime;

      // Base sub-bass oscillator (55Hz Fundamental - A1)
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(55, now);

      // Overtone oscillator (110Hz - A2) with slight detune for phase beating
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(110.4, now);

      // Low pass filter to keep sound warm, deep and rumbling
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, now);
      filter.Q.setValueAtTime(2.5, now);

      // LFO for rhythmic gravitational pulse
      const lfo = this.ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.28, now); // ~3.5 second slow gravitational cycle

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(35, now); // Modulates filter cutoff ±35Hz
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      // Singularity master gain
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 2.5); // Smooth fade in

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      this.singularityNodes = { osc1, osc2, lfo, gain, filter };
    }

    stopSingularityHum() {
      if (!this.singularityNodes || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.singularityNodes.gain.gain.linearRampToValueAtTime(0.001, now + 1.2);
      setTimeout(() => {
        if (this.singularityNodes) {
          try {
            this.singularityNodes.osc1.stop();
            this.singularityNodes.osc2.stop();
            this.singularityNodes.lfo.stop();
          } catch (e) { }
          this.singularityNodes = null;
        }
      }, 1300);
    }

    /**
     * Heavy Disruptor Discharge
     * High-energy compressed plasma beam discharge
     */
    playDisruptorFire() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;

      // 1. Primary swept beam oscillator
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1650, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.28);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.32);
      filter.Q.setValueAtTime(3.5, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      // 2. High-energy burst noise
      const bufferSize = this.ctx.sampleRate * 0.15;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(900, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.2, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.35);
      noise.start(now);
      noise.stop(now + 0.15);
    }

    /**
     * Heavy Plasma Torpedo Launch
     * Sub-bass resonant implosion and expanding plasma envelope detonation
     */
    playPlasmaTorpedo() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;

      // Deep sub-bass sweep (280Hz -> 38Hz)
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      osc.connect(gain);
      gain.connect(this.masterGain);

      // Resonant plasma burst noise
      const bufferSize = this.ctx.sampleRate * 0.45;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const pFilter = this.ctx.createBiquadFilter();
      pFilter.type = 'lowpass';
      pFilter.frequency.setValueAtTime(450, now);
      pFilter.frequency.exponentialRampToValueAtTime(80, now + 0.45);

      const pGain = this.ctx.createGain();
      pGain.gain.setValueAtTime(0.35, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      noise.connect(pFilter);
      pFilter.connect(pGain);
      pGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.8);
      noise.start(now);
      noise.stop(now + 0.5);
    }

    /**
     * Phased Cloaking Device Sweep
     * Downward resonant sweep into phased stealth spectrum
     */
    playCloakEngage() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 1.1);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 1.2);
      filter.Q.setValueAtTime(4.0, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 1.35);
    }

    playCloakDisengage() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.95);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 1.0);
      filter.Q.setValueAtTime(3.8, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.38, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 1.1);
    }

    /**
     * Romulan Red Alert Pulsing Klaxon
     * Ominous minor-third alternation (G#4 415Hz <-> Eb4 311Hz) with metallic resonance
     */
    toggleRedAlert(enable) {
      this.ensureContext();
      if (enable === undefined) {
        enable = !this.isRedAlertActive;
      }
      this.isRedAlertActive = enable;

      if (!enable) {
        if (this.redAlertTimer) {
          clearInterval(this.redAlertTimer);
          this.redAlertTimer = null;
        }
        return false;
      }

      if (this.redAlertTimer) return true;

      const pulseKlaxon = () => {
        if (!this.ctx || this.isMuted || !this.isRedAlertActive) return;
        const now = this.ctx.currentTime;

        // Tone 1: High warning pulse (415Hz)
        const osc1 = this.ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(415, now);
        osc1.frequency.exponentialRampToValueAtTime(390, now + 0.38);

        const filter1 = this.ctx.createBiquadFilter();
        filter1.type = 'bandpass';
        filter1.frequency.setValueAtTime(650, now);
        filter1.Q.setValueAtTime(2.0, now);

        const gain1 = this.ctx.createGain();
        gain1.gain.setValueAtTime(0.28, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

        osc1.connect(filter1);
        filter1.connect(gain1);
        gain1.connect(this.masterGain);

        osc1.start(now);
        osc1.stop(now + 0.45);

        // Tone 2: Dissonant low pulse after 450ms (311Hz)
        setTimeout(() => {
          if (!this.ctx || this.isMuted || !this.isRedAlertActive) return;
          const t2 = this.ctx.currentTime;
          const osc2 = this.ctx.createOscillator();
          osc2.type = 'sawtooth';
          osc2.frequency.setValueAtTime(311, t2);
          osc2.frequency.exponentialRampToValueAtTime(295, t2 + 0.38);

          const filter2 = this.ctx.createBiquadFilter();
          filter2.type = 'bandpass';
          filter2.frequency.setValueAtTime(480, t2);
          filter2.Q.setValueAtTime(2.0, t2);

          const gain2 = this.ctx.createGain();
          gain2.gain.setValueAtTime(0.28, t2);
          gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.42);

          osc2.connect(filter2);
          filter2.connect(gain2);
          gain2.connect(this.masterGain);

          osc2.start(t2);
          osc2.stop(t2 + 0.45);
        }, 450);
      };

      pulseKlaxon();
      this.redAlertTimer = setInterval(pulseKlaxon, 1350);
      return true;
    }

    /**
     * Subspace Hailing Chime
     */
    playHailChime() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const freqs = [587.33, 880, 783.99, 1174.66]; // D5, A5, G5, D6
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.22);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.25);
      });
    }

    /**
     * Warp Pulse
     */
    playWarpPulse() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.4);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.6);
    }
  }

  window.RihanSoundSystem = new RihanSoundEngine();
})(window);

