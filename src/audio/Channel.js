import { FADE } from './AudioConfig.js';

/** Базовый канал: собственный GainNode → общий Master (+ send в реверберацию). */
export class Channel {
  constructor(ctx, { dest, reverbIn = null, level = 0.5, send = 0 }) {
    this.ctx = ctx;
    this.level = level;
    this.active = false;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(dest);
    this.sendNode = null;
    if (reverbIn && send > 0) {
      this.sendNode = ctx.createGain();
      this.sendNode.gain.value = send;
      this.out.connect(this.sendNode);
      this.sendNode.connect(reverbIn);
    }
  }
  _ramp(target, dur) {
    const g = this.out.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(target, t + dur);
  }
  setActive(on, fadeIn = FADE.in) {
    if (on === this.active) return;      // идемпотентно: уже играющий цикл не перезапускается
    this.active = on;
    this._ramp(on ? this.level : 0, on ? fadeIn : FADE.out);
  }
  setLevel(l) { this.level = l; if (this.active) this._ramp(l, 0.05); }
  schedule(_step, _time) {}              // переопределяется
  dispose() {
    try { this.out.disconnect(); } catch (_) {}
    try { this.sendNode && this.sendNode.disconnect(); } catch (_) {}
  }
}
