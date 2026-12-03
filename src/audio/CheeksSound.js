// Щёки — мягкая электронная перкуссия: «бульк»-бочка, щелчок, шейкер
import { Channel } from './Channel.js';
import { LEVELS, REVERB_SENDS } from './AudioConfig.js';
import { percEnv, cleanup, makeNoise } from './voices.js';

const KICK = new Set([0, 7, 10]);
const CLICK = new Set([4, 12]);
const HAT = new Set([2, 6, 10, 14]);

export class CheeksSound extends Channel {
  constructor(ctx, opts) {
    super(ctx, { ...opts, level: LEVELS.cheeks, send: REVERB_SENDS.cheeks });
    this.noise = makeNoise(ctx, 1);
  }
  _noise(t, dur, type, freq, q, peak) {
    const src = this.ctx.createBufferSource(); src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const env = percEnv(this.ctx, this.out, t, 0.002, peak, dur);
    src.connect(f); f.connect(env);
    src.start(t, Math.random() * 0.5, dur + 0.05);
    cleanup(src, f, env);
  }
  schedule(step, t) {
    const s = step % 16;
    if (KICK.has(s)) {
      const o = this.ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      const env = percEnv(this.ctx, this.out, t, 0.002, 0.9, 0.2);
      o.connect(env); o.start(t); o.stop(t + 0.25); cleanup(o, env);
    }
    if (CLICK.has(s)) this._noise(t, 0.07, 'bandpass', 2200, 2.5, 0.55);
    if (HAT.has(s)) this._noise(t, 0.04, 'highpass', 7000, 0.7, 0.18);
    if (s === 15) this._noise(t, 0.03, 'bandpass', 3200, 3, 0.2);
  }
  dispose() { super.dispose(); }
}
