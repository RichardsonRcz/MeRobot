'use strict';

// Procedural Web Audio API soundscape & UI/interaction SFX (zero external audio files, 100% offline).
const AMBIENT_LAYERS = {
  ocean:  { label: '海浪',   desc: '维港潮汐轻拍海岸' },
  fire:   { label: '壁炉',   desc: '暖意木柴噼啪微响' },
  breeze: { label: '樱风',   desc: '春风拂过树梢与花瓣' },
  rain:   { label: '细雨',   desc: '轻柔窗外雨滴白噪' },
  cafe:   { label: '咖啡馆', desc: '温和低沉的室内暖氛围' }
};

const SCENE_AMBIENT_PRESETS = {
  default:     { ocean: 0.65, fire: 0.0,  breeze: 0.42, rain: 0.0,  cafe: 0.0  },
  forum:       { ocean: 0.50, fire: 0.0,  breeze: 0.55, rain: 0.0,  cafe: 0.22 },
  nexus:       { ocean: 0.18, fire: 0.72, breeze: 0.0,  rain: 0.0,  cafe: 0.16 },
  observatory: { ocean: 0.12, fire: 0.15, breeze: 0.65, rain: 0.0,  cafe: 0.0  },
  crystal:     { ocean: 0.10, fire: 0.0,  breeze: 0.55, rain: 0.0,  cafe: 0.0  },
  school:      { ocean: 0.0,  fire: 0.0,  breeze: 0.72, rain: 0.0,  cafe: 0.0  },
  food:        { ocean: 0.18, fire: 0.10, breeze: 0.0,  rain: 0.25, cafe: 0.72 },
  mall:        { ocean: 0.0,  fire: 0.0,  breeze: 0.18, rain: 0.0,  cafe: 0.48 },
  park:        { ocean: 0.08, fire: 0,    breeze: 0.36, rain: 0.1, cafe: 0.04 },
  tower:       { ocean: 0.45, fire: 0,    breeze: 0.50, rain: 0,   cafe: 0    },
  everwood:    { ocean: 0.60, fire: 0,    breeze: 0.34, rain: 0,   cafe: 0.24 },
  bakery:      { ocean: 0.12, fire: 0.52, breeze: 0,    rain: 0,   cafe: 0.42 },
  aetherGate:  { ocean: 0,    fire: 0.63, breeze: 0.23, rain: 0,   cafe: 0    },
  aerie:       { ocean: 0.32, fire: 0,    breeze: 0.71, rain: 0,   cafe: 0    },
  bellport:    { ocean: 0.26, fire: 0.21, breeze: 0.40, rain: 0,   cafe: 0    },
  moonbay:     { ocean: 0.58, fire: 0,    breeze: 0.11, rain: 0,   cafe: 0    },
  starhill:    { ocean: 0.39, fire: 0,    breeze: 0,    rain: 0.12,cafe: 0    },
  roseport:    { ocean: 0.09, fire: 0,    breeze: 0.37, rain: 0.20,cafe: 0    },
  plaza:       { ocean: 0.0,  fire: 0.08, breeze: 0.34, rain: 0.0, cafe: 0.0  },
  sanctum:     { ocean: 0.06, fire: 0.0,  breeze: 0.19, rain: 0.0, cafe: 0.0  },
  station:     { ocean: 0.0,  fire: 0.0,  breeze: 0.25, rain: 0.0, cafe: 0.36 },
  cbd:         { ocean: 0.0,  fire: 0.0,  breeze: 0.12, rain: 0.0, cafe: 0.22 },
  sunfield:    { ocean: 0.32, fire: 0.0,  breeze: 0.70, rain: 0.0, cafe: 0.0  },
  gallery:     { ocean: 0.12, fire: 0.0,  breeze: 0.30, rain: 0.0,  cafe: 0.10 }
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.oceanGain = null;
    this.oceanFilter = null;
    this.indoorGain = null;
    this.layerGains = {};
    this.noiseBuffer = null;
    this.whiteBuffer = null;
    this.crackleTimer = null;
    this.unlocked = false;
    this.inside = false;
    this.sceneKey = 'default';
    this.autoMix = this.readBool('merobot.mix.auto', true);
    this.mix = this.readMix();
    this.muted = this.readMuted();
    this.lastTrainWhoosh = 0;
  }

  readBool(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : v === '1'; }
    catch { return fallback; }
  }

  readMix() {
    try {
      const saved = JSON.parse(localStorage.getItem('merobot.mix') || 'null');
      if (saved && typeof saved === 'object') {
        const out = {};
        for (const k of Object.keys(AMBIENT_LAYERS)) {
          const n = Number(saved[k]);
          out[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : (SCENE_AMBIENT_PRESETS.default[k] || 0);
        }
        return out;
      }
    } catch {}
    return { ...SCENE_AMBIENT_PRESETS.default };
  }

  saveMix() {
    try {
      localStorage.setItem('merobot.mix', JSON.stringify(this.mix));
      localStorage.setItem('merobot.mix.auto', this.autoMix ? '1' : '0');
    } catch {}
  }

  setAutoMix(on) {
    this.autoMix = Boolean(on);
    this.saveMix();
    if (this.autoMix) this.setScene(this.sceneKey);
  }

  setLayerVolume(key, val) {
    if (!Object.hasOwn(AMBIENT_LAYERS, key)) return;
    this.mix[key] = Math.max(0, Math.min(1, Number(val) || 0));
    this.autoMix = false;
    this.saveMix();
    this.applyMix();
  }

  setScene(key) {
    this.sceneKey = Object.hasOwn(SCENE_AMBIENT_PRESETS, key) ? key : 'default';
    if (this.autoMix) {
      this.mix = { ...SCENE_AMBIENT_PRESETS[this.sceneKey] };
      this.saveMix();
    }
    this.applyMix();
  }

  applyMix() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const scales = { ocean: 0.22, fire: 0.16, breeze: 0.15, rain: 0.11, cafe: 0.14 };
    for (const [k, g] of Object.entries(this.layerGains)) {
      g.gain.setTargetAtTime((this.mix[k] || 0) * scales[k], now, 0.5);
    }
    if (this.oceanFilter) this.oceanFilter.frequency.setTargetAtTime(this.inside ? 200 : 340, now, 0.55);
    if (this.indoorGain) this.indoorGain.gain.setTargetAtTime(this.inside ? 0.038 : 0.0, now, 0.55);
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
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 3.1;
    }
    this.noiseBuffer = buf;

    const wBuf = this.ctx.createBuffer(1, len, rate);
    const wd = wBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      wd[i] = (b0 + b1 + b2 + white * 0.06) * 1.4;
    }
    this.whiteBuffer = wBuf;
  }

  startAmbient() {
    const now = this.ctx.currentTime;
    // 1. Ocean waves (lowpass pink/brown + slow swell LFO)
    const oceanSrc = this.ctx.createBufferSource();
    oceanSrc.buffer = this.noiseBuffer; oceanSrc.loop = true;
    this.oceanFilter = this.ctx.createBiquadFilter();
    this.oceanFilter.type = 'lowpass'; this.oceanFilter.frequency.value = 340; this.oceanFilter.Q.value = 0.7;
    this.oceanGain = this.ctx.createGain(); this.oceanGain.gain.value = 0;
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.11;
    const lfoAmt = this.ctx.createGain(); lfoAmt.gain.value = 180;
    lfo.connect(lfoAmt).connect(this.oceanFilter.frequency); lfo.start(now);
    oceanSrc.connect(this.oceanFilter).connect(this.oceanGain).connect(this.master); oceanSrc.start(now);
    this.layerGains.ocean = this.oceanGain;

    // 2. Hearth / fireplace rumble + gentle random ember crackles
    const fireSrc = this.ctx.createBufferSource();
    fireSrc.buffer = this.noiseBuffer; fireSrc.loop = true;
    const fireFilt = this.ctx.createBiquadFilter();
    fireFilt.type = 'lowpass'; fireFilt.frequency.value = 190;
    const fireGain = this.ctx.createGain(); fireGain.gain.value = 0;
    fireSrc.connect(fireFilt).connect(fireGain).connect(this.master); fireSrc.start(now);
    this.layerGains.fire = fireGain;
    clearInterval(this.crackleTimer);
    this.crackleTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running' || (this.mix.fire || 0) < 0.08) return;
      if (Math.random() > 0.48) return;
      const t = this.ctx.currentTime;
      const pop = this.ctx.createBufferSource(); pop.buffer = this.whiteBuffer;
      const pf = this.ctx.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 2200 + Math.random() * 2400; pf.Q.value = 2.2;
      const pg = this.ctx.createGain();
      const v = (this.mix.fire || 0) * (0.04 + Math.random() * 0.06);
      pg.gain.setValueAtTime(0.0001, t);
      pg.gain.linearRampToValueAtTime(v, t + 0.004);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + Math.random() * 0.03);
      pop.connect(pf).connect(pg).connect(this.master);
      pop.start(t, Math.random() * 2, 0.09);
    }, 320);

    // 3. Spring / sakura breeze (softly sweeping bandpass)
    const breezeSrc = this.ctx.createBufferSource();
    breezeSrc.buffer = this.whiteBuffer; breezeSrc.loop = true;
    const breezeFilt = this.ctx.createBiquadFilter();
    breezeFilt.type = 'bandpass'; breezeFilt.frequency.value = 620; breezeFilt.Q.value = 1.1;
    const bLfo = this.ctx.createOscillator(); bLfo.frequency.value = 0.07;
    const bAmt = this.ctx.createGain(); bAmt.gain.value = 280;
    bLfo.connect(bAmt).connect(breezeFilt.frequency); bLfo.start(now);
    const breezeGain = this.ctx.createGain(); breezeGain.gain.value = 0;
    breezeSrc.connect(breezeFilt).connect(breezeGain).connect(this.master); breezeSrc.start(now);
    this.layerGains.breeze = breezeGain;

    // 4. Soft window rain (filtered pinkish-white noise)
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.whiteBuffer; rainSrc.loop = true;
    const rainFilt = this.ctx.createBiquadFilter();
    rainFilt.type = 'bandpass'; rainFilt.frequency.value = 1700; rainFilt.Q.value = 0.55;
    const rainGain = this.ctx.createGain(); rainGain.gain.value = 0;
    rainSrc.connect(rainFilt).connect(rainGain).connect(this.master); rainSrc.start(now);
    this.layerGains.rain = rainGain;

    // 5. Warm cafe room murmur (low warm filtered bed)
    const cafeSrc = this.ctx.createBufferSource();
    cafeSrc.buffer = this.noiseBuffer; cafeSrc.loop = true;
    const cafeFilt = this.ctx.createBiquadFilter();
    cafeFilt.type = 'bandpass'; cafeFilt.frequency.value = 460; cafeFilt.Q.value = 0.85;
    const cafeGain = this.ctx.createGain(); cafeGain.gain.value = 0;
    cafeSrc.connect(cafeFilt).connect(cafeGain).connect(this.master); cafeSrc.start(now);
    this.layerGains.cafe = cafeGain;

    // Interior serene crystal air resonance drone
    this.indoorGain = this.ctx.createGain();
    this.indoorGain.gain.value = this.inside ? 0.038 : 0.0;
    [196, 293.66, 392].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine'; osc.frequency.value = freq;
      const g = this.ctx.createGain(); g.gain.value = i === 0 ? 0.35 : 0.22;
      osc.connect(g).connect(this.indoorGain); osc.start(now);
    });
    const indFilter = this.ctx.createBiquadFilter();
    indFilter.type = 'lowpass'; indFilter.frequency.value = 620;
    this.indoorGain.connect(indFilter).connect(this.master);
    this.applyMix();
  }

  setIndoor(inside, sceneKey = null) {
    this.inside = Boolean(inside);
    if (sceneKey) this.setScene(sceneKey);
    else this.applyMix();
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
