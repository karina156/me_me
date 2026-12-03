// Нос — низкий вибрирующий бас-синтезатор (пила + саб, фильтр с огибающей, тремоло-вибрация)
import { Channel } from './Channel.js';
import { noteFreq, buildPattern, STEP, LEVELS, REVERB_SENDS, LOOP_STEPS } from './AudioConfig.js';
import { sustEnv, cleanup } from './voices.js';

const PATTERN = buildPattern([
  { s: 0, n: 'C2', len: 6 }, { s: 8, n: 'G1', len: 4 }, { s: 12, n: 'A1', len: 4 },
  { s: 16, n: 'C2', len: 6 }, { s: 22, n: 'E2', len: 2 }, { s: 24, n: 'G1', len: 6 }, { s: 30, n: 'A1', len: 2 },
], LOOP_STEPS);

export class NoseSound extends Channel {
  constructor(ctx, opts) { super(ctx, { ...opts, level: LEVELS.nose, send: REVERB_SENDS.nose }); }
  schedule(step, t) {
    const ev = PATTERN[step % LOOP_STEPS];
    if (!ev) return;
    const ctx = this.ctx, f = noteFreq(ev.n), dur = ev.len * STEP;
    const saw = ctx.createOscillator(); saw.type = 'sawtooth'; saw.frequency.value = f;
    const sub = ctx.createOscillator(); sub.type = 'sine'; sub.frequency.value = f;
    const sawG = ctx.createGain(); sawG.gain.value = 0.35;
    const subG = ctx.createGain(); subG.gain.value = 0.9;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3;
    lp.frequency.setValueAtTime(700, t);
    lp.frequency.exponentialRampToValueAtTime(160, t + Math.max(0.1, dur * 0.8));
    const env = sustEnv(ctx, this.out, t, 0.015, 0.8, dur, 0.1);
    // вибрация: LFO на громкость
    const lfo = ctx.createOscillator(); lfo.frequency.value = 6.5;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.12;
    lfo.connect(lfoG); lfoG.connect(env.gain);
    saw.connect(sawG); sub.connect(subG); sawG.connect(lp); subG.connect(lp); lp.connect(env);
    const end = t + dur + 0.2;
    [saw, sub, lfo].forEach((o) => { o.start(t); o.stop(end); });
    cleanup(saw, sawG, subG, lp, env, lfoG); cleanup(sub); cleanup(lfo);
  }
}
