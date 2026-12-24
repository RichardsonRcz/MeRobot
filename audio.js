'use strict';

// Procedural Web Audio API soundscape & UI/interaction SFX (zero external audio files, 100% offline).
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.oceanGain = null;
    this.oceanFilter = null;
    this.indoorGain = null;
    this.noiseBuffer = null;
    this.unlocked = false;
    this.inside = false;
    this.muted = this.readMuted();
    this.lastTrainWhoosh = 0;
  }

  readMuted() {
    try { return localStorage.getItem('merobot.muted') === '1'; }
    catch { return false; }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try { localStorage.setItem('merobot.muted', this.muted ? '1' : '0'); } catch {}
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, now, 0.12);
    }
    if (!this.muted) this.unlock();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) this.playGlassClick(1.12);
    return this.muted;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);
      this.buildNoiseBuffer();
      this.startAmbient();
      this.unlocked = true;
    } catch {
      this.ctx = null;
    }
  }

  buildNoiseBuffer() {
    const rate = this.ctx.sampleRate;
    const len = rate * 3;
    const buf = this.ctx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    let last = 0;
    // Soft pink/brownish noise for natural sea waves & air shimmer
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 3.1;
    }
    this.noiseBuffer = buf;
  }

  startAmbient() {
    const now = this.ctx.currentTime;
    // Exterior gentle ocean waves
    const oceanSrc = this.ctx.createBufferSource();
    oceanSrc.buffer = this.noiseBuffer;
    oceanSrc.loop = true;

    this.oceanFilter = this.ctx.createBiquadFilter();
    this.oceanFilter.type = 'lowpass';
    this.oceanFilter.frequency.value = 340;
    this.oceanFilter.Q.value = 0.7;

    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = this.inside ? 0.03 : 0.14;

    // Slow dual wave swell LFOs
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoAmt = this.ctx.createGain();
    lfoAmt.gain.value = 180;
    lfo.connect(lfoAmt).connect(this.oceanFilter.frequency);
    lfo.start(now);

    const ampLfo = this.ctx.createOscillator();
    ampLfo.frequency.value = 0.085;
    const ampAmt = this.ctx.createGain();
    ampAmt.gain.value = 0.045;
    ampLfo.connect(ampAmt).connect(this.oceanGain.gain);
    ampLfo.start(now);

    oceanSrc.connect(this.oceanFilter).connect(this.oceanGain).connect(this.master);
    oceanSrc.start(now);

    // Interior serene crystal air resonance drone
    this.indoorGain = this.ctx.createGain();
    this.indoorGain.gain.value = this.inside ? 0.055 : 0.0;
    [196, 293.66, 392].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = i === 0 ? 0.35 : 0.22;
      osc.connect(g).connect(this.indoorGain);
      osc.start(now);
    });
    const indFilter = this.ctx.createBiquadFilter();
    indFilter.type = 'lowpass';
    indFilter.frequency.value = 620;
    this.indoorGain.connect(indFilter).connect(this.master);
  }

  setIndoor(inside) {
    this.inside = Boolean(inside);
    if (!this.ctx || !this.oceanGain) return;
    const now = this.ctx.currentTime;
    this.oceanGain.gain.setTargetAtTime(this.inside ? 0.025 : 0.14, now, 0.55);
    this.oceanFilter.frequency.setTargetAtTime(this.inside ? 180 : 340, now, 0.55);
    this.indoorGain.gain.setTargetAtTime(this.inside ? 0.05 : 0.0, now, 0.55);
  }

  canPlay() {
    if (this.muted) return false;
    if (!this.unlocked) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return false;
    return true;
  }

  tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, endFreq = null) {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playGlassClick(pitch = 1) {
    this.tone(860 * pitch, 0.09, 'sine', 0.11, 0, 1240 * pitch);
    this.tone(1720 * pitch, 0.055, 'triangle', 0.035, 0.005);
  }

  playTravelChime() {
    this.tone(523.25, 0.24, 'sine', 0.09, 0);
    this.tone(659.25, 0.28, 'sine', 0.08, 0.065);
    this.tone(783.99, 0.36, 'sine', 0.075, 0.13);
  }

  playArrivalChime() {
    this.tone(587.33, 0.32, 'sine', 0.09, 0);
    this.tone(880.0, 0.4, 'sine', 0.08, 0.09);
    this.tone(1174.66, 0.55, 'triangle', 0.045, 0.18);
  }

  playTransition(entering = true) {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = 1.6;
    filt.frequency.setValueAtTime(entering ? 260 : 1200, now);
    filt.frequency.exponentialRampToValueAtTime(entering ? 1500 : 280, now + 0.48);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    src.connect(filt).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.55);
    if (entering) {
      this.tone(392, 0.35, 'sine', 0.07, 0.06);
      this.tone(587.33, 0.45, 'sine', 0.06, 0.14);
    } else {
      this.tone(587.33, 0.3, 'sine', 0.06, 0.04);
      this.tone(392, 0.38, 'sine', 0.06, 0.12);
    }
  }

  playMaglevWhoosh(force = false) {
    const t = performance.now();
    if (!force && t - this.lastTrainWhoosh < 6500) return;
    this.lastTrainWhoosh = t;
    if (!this.canPlay() || this.inside) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = 2.6;
    filt.frequency.setValueAtTime(220, now);
    filt.frequency.exponentialRampToValueAtTime(980, now + 0.45);
    filt.frequency.exponentialRampToValueAtTime(240, now + 1.05);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(force ? 0.22 : 0.08, now + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    src.connect(filt).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 1.2);
    if (force) {
      this.tone(440, 0.25, 'sine', 0.07, 0.04, 659.25);
      this.tone(659.25, 0.36, 'triangle', 0.04, 0.14, 880);
    }
  }

  playFountainSplash() {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    src.connect(filt).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.5);
    [1046.5, 1318.5, 1568].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.045, i * 0.045));
  }

  playYachtChime() {
    this.tone(261.63, 0.55, 'triangle', 0.075, 0, 256);
    this.tone(329.63, 0.65, 'sine', 0.06, 0.12);
    this.tone(523.25, 0.5, 'sine', 0.04, 0.2);
  }

  playTerminalPing() {
    this.tone(987.77, 0.16, 'sine', 0.08, 0);
    this.tone(1318.5, 0.22, 'sine', 0.07, 0.07);
    this.tone(1975.5, 0.28, 'triangle', 0.03, 0.14);
  }

  playEmote(kind) {
    if (kind === 'wave') {
      this.tone(659.25, 0.16, 'sine', 0.09, 0);
      this.tone(880, 0.22, 'sine', 0.08, 0.08);
      this.tone(1046.5, 0.28, 'sine', 0.06, 0.16);
    } else if (kind === 'cheer') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.085, i * 0.065));
    } else if (kind === 'rest') {
      this.tone(440, 0.42, 'sine', 0.065, 0, 392);
      this.tone(329.63, 0.55, 'sine', 0.055, 0.18, 293.66);
    }
  }

  // Soothing singing-bowl chime for Pomodoro completion & peer starlight gift
  playBellChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 1.35, 'sine', 0.085 - i * 0.012, i * 0.16);
    });
  }

  playGiftPing() {
    this.tone(880, 0.22, 'sine', 0.08, 0);
    this.tone(1318.5, 0.34, 'triangle', 0.055, 0.07);
  }
}
