'use strict';

// V6.5 Ambient Focus Timer (Pomodoro) & Status Aura presets.
const STATUS_AURAS = {
  '':       { id: '',       label: '默认', short: '自在', color: null,     place: null,    tip: '自在漫游中' },
  focus:    { id: 'focus',  label: '专注', short: '专注', color: 0x38d9ff, place: 'cbd',   tip: '专注工作中' },
  coffee:   { id: 'coffee', label: '摸鱼', short: '摸鱼', color: 0xffb85c, place: 'food',  tip: '喝咖啡摸鱼' },
  dnd:      { id: 'dnd',    label: '勿扰', short: '勿扰', color: 0xf472b6, place: 'aerie', tip: '会议勿扰' },
  rest:     { id: 'rest',   label: '休息', short: '休息', color: 0x9f9bff, place: 'park',  tip: '惬意休息中' }
};

const FOCUS_MODES = [
  { id: 'focus25', label: '专注 25m', minutes: 25, aura: 'focus',  place: 'cbd',  reward: 15, breakNext: true },
  { id: 'focus15', label: '冲刺 15m', minutes: 15, aura: 'focus',  place: 'nexus', reward: 10, breakNext: true },
  { id: 'break5',  label: '小憩 5m',  minutes: 5,  aura: 'coffee', place: 'food', reward: 5,  breakNext: false }
];

class FocusTimer {
  constructor(hooks = {}) {
    this.hooks = hooks; // { onTick, onComplete, onStateChange }
    this.modeId = 'focus25';
    this.running = false;
    this.remainingMs = 25 * 60 * 1000;
    this.endAt = 0;
    this.timer = null;
  }

  get mode() {
    return FOCUS_MODES.find(m => m.id === this.modeId) ?? FOCUS_MODES[0];
  }

  selectMode(id) {
    const m = FOCUS_MODES.find(x => x.id === id);
    if (!m) return;
    this.modeId = m.id;
    this.stop(false);
    this.remainingMs = m.minutes * 60 * 1000;
    this.hooks.onTick?.(this.format(), this.running, this.mode);
    this.hooks.onStateChange?.(this.running, this.mode);
  }

  start() {
    if (this.running) return;
    if (this.remainingMs <= 1000) this.remainingMs = this.mode.minutes * 60 * 1000;
    this.running = true;
    this.endAt = Date.now() + this.remainingMs;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 250);
    this.hooks.onStateChange?.(true, this.mode);
    this.tick();
  }

  pause() {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endAt - Date.now());
    this.running = false;
    clearInterval(this.timer);
    this.hooks.onTick?.(this.format(), false, this.mode);
    this.hooks.onStateChange?.(false, this.mode);
  }

  stop(reset = true) {
    this.running = false;
    clearInterval(this.timer);
    if (reset) this.remainingMs = this.mode.minutes * 60 * 1000;
    this.hooks.onTick?.(this.format(), false, this.mode);
    this.hooks.onStateChange?.(false, this.mode);
  }

  tick() {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endAt - Date.now());
    this.hooks.onTick?.(this.format(), true, this.mode);
    if (this.remainingMs <= 0) {
      const doneMode = this.mode;
      this.stop(true);
      this.hooks.onComplete?.(doneMode);
    }
  }

  format() {
    const totalSec = Math.ceil(this.remainingMs / 1000);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }
}
