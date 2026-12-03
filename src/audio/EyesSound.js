// Глаза — стеклянные колокольчики (неупругие парциалы, длинное затухание)
import { Channel } from './Channel.js';
import { noteFreq, buildPattern, LEVELS, REVERB_SENDS, LOOP_STEPS } from './AudioConfig.js';
import { percEnv, cleanup } from './voices.js';

const PATTERN = buildPattern([
  { s: 0, n: 'C6' }, { s: 5, n: 'G6', v: 0.45 }, { s: 8, n: 'E6' }, { s: 13, n: 'A6', v: 0.45 },
  { s: 16, n: 'D6' }, { s: 21, n: 'G6', v: 0.45 }, { s: 24, n: 'C7', v: 0.4 }, { s: 29, n: 'E6', v: 0.5 },
], LOOP_STEPS);
const PARTIALS = [[1, 1, 2.4], [2.76, 0.5, 1.5], [5.4, 0.22, 0.9], [8.93, 0.1, 0.5]]; // [отношение, громкость, затухание c]

export class EyesSound extends Channel {
  constructor(ctx, opts) { super(ctx, { ...opts, level: LEVELS.eyes, send: REVERB_SENDS.eyes }); }
  schedule(step, t) {
    const ev = PATTERN[step % LOOP_STEPS];
    if (!ev) return;
    const f = noteFreq(ev.n), vel = ev.v ?? 0.6;
    for (const [r, g, d] of PARTIALS) {
      const fr = f * r;
      if (fr > 12000) continue;
      const o = this.ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = fr;
      const env = percEnv(this.ctx, this.out, t, 0.003, vel * g * 0.5, d);
      o.connect(env); o.start(t); o.stop(t + d + 0.05);
      cleanup(o, env);
    }
  }
}
