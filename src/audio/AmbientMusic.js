// Фоновая мелодия: «музыкальная шкатулка» + мягкий пэд, 4 такта по кругу, отдельный канал.
import { Channel } from './Channel.js';
import { noteFreq, buildPattern, STEP, LEVELS, REVERB_SENDS } from './AudioConfig.js';
import { percEnv, sustEnv, cleanup } from './voices.js';

const LEN = 64;
const MELODY = buildPattern([
  { s: 0, n: 'E5' }, { s: 6, n: 'G5' }, { s: 10, n: 'A5' }, { s: 14, n: 'G5' },
  { s: 16, n: 'D5' }, { s: 20, n: 'E5' }, { s: 26, n: 'G5' },
  { s: 32, n: 'A5' }, { s: 38, n: 'G5' }, { s: 42, n: 'E5' }, { s: 46, n: 'D5' },
  { s: 48, n: 'C5' }, { s: 54, n: 'D5' }, { s: 58, n: 'E5' }, { s: 62, n: 'G5' },
], LEN);
const CHORDS = [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['C3', 'G3', 'D4'], ['G2', 'D3', 'A3']];
const BOX = [[1, 0.5, 2.6], [2, 0.14, 1.4], [3, 0.08, 0.8]];

export class AmbientMusic extends Channel {
  constructor(ctx, opts) { super(ctx, { ...opts, level: LEVELS.ambient, send: REVERB_SENDS.ambient }); }
  schedule(step, t) {
    const s = step % LEN;
    const ev = MELODY[s];
    if (ev) {
      const f = noteFreq(ev.n);
      for (const [r, g, d] of BOX) {
        const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
        const env = percEnv(this.ctx, this.out, t, 0.006, 0.4 * g, d);
        o.connect(env); o.start(t); o.stop(t + d + 0.05); cleanup(o, env);
      }
    }
    if (s % 16 === 0) this._pad(CHORDS[s / 16], t);
  }
  _pad(chord, t) {
    const ctx = this.ctx, dur = 16 * STEP, end = t + dur + 1.9;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000;
    const env = sustEnv(ctx, this.out, t, 1.3, 0.13, dur, 1.8);
    lp.connect(env);
    let first = true;
    chord.forEach((n) => {
      [-6, 6].forEach((det) => {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = noteFreq(n); o.detune.value = det;
        o.connect(lp); o.start(t); o.stop(end);
        if (first) { cleanup(o, lp, env); first = false; }   // все голоса кончаются одновременно
        else cleanup(o);
      });
    });
  }
}
