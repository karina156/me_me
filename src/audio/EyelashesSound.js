// Ресницы — щипковые струны (арфа). Струна синтезируется алгоритмом Карплюса–Стронга в буфер и кэшируется.
import { Channel } from './Channel.js';
import { noteFreq, LEVELS, REVERB_SENDS, LOOP_STEPS } from './AudioConfig.js';
import { cleanup } from './voices.js';

const BAR_A = ['C5', 'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5'];
const BAR_B = ['D5', 'G5', 'A5', 'D6', 'C6', 'A5', 'G5', 'E5'];
const PATTERN = new Array(LOOP_STEPS).fill(null);
[...BAR_A, ...BAR_B].forEach((n, i) => { PATTERN[i * 2] = { n, v: i % 4 === 0 ? 0.65 : 0.4 }; });

function pluckBuffer(ctx, freq, dur = 1.7, damp = 0.997) {
  const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / freq)), len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  for (let i = 0; i < N; i++) ring[i] = (ring[i] + ring[(i + 1) % N]) * 0.5;   // смягчаем «щипок»
  let idx = 0, peak = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx], nxt = ring[(idx + 1) % N];
    d[i] = cur; peak = Math.max(peak, Math.abs(cur));
    ring[idx] = (cur + nxt) * 0.5 * damp; idx = (idx + 1) % N;
  }
  const k = peak > 0 ? 0.9 / peak : 1, fade = Math.min(2000, len);
  for (let i = 0; i < len; i++) d[i] *= k * (i > len - fade ? (len - i) / fade : 1);
  return buf;
}

export class EyelashesSound extends Channel {
  constructor(ctx, opts) { super(ctx, { ...opts, level: LEVELS.eyelashes, send: REVERB_SENDS.eyelashes }); this.cache = new Map(); }
  _buf(f) { let b = this.cache.get(f); if (!b) { b = pluckBuffer(this.ctx, f); this.cache.set(f, b); } return b; }
  schedule(step, t) {
    const ev = PATTERN[step % LOOP_STEPS];
    if (!ev) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this._buf(noteFreq(ev.n));
    const g = this.ctx.createGain(); g.gain.value = ev.v;
    src.connect(g); g.connect(this.out); src.start(t);
    cleanup(src, g);
  }
  dispose() { this.cache.clear(); super.dispose(); }
}
