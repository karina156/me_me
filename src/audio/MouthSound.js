// Рот — вокальный синтезатор: пила + вибрато через три формантных полосовых фильтра (гласные плавно «перетекают»)
import { Channel } from './Channel.js';
import { noteFreq, buildPattern, STEP, LEVELS, REVERB_SENDS, LOOP_STEPS } from './AudioConfig.js';
import { sustEnv, cleanup } from './voices.js';

const VOWELS = { a: [800, 1150, 2900], o: [450, 800, 2830], e: [400, 1700, 2600], u: [325, 700, 2530], i: [270, 2140, 3010] };
const PATTERN = buildPattern([
  { s: 0, n: 'E4', len: 6, v: ['a', 'o'] }, { s: 6, n: 'G4', len: 2, v: ['o', 'e'] },
  { s: 8, n: 'A4', len: 6, v: ['a', 'e'] }, { s: 14, n: 'G4', len: 2, v: ['e', 'u'] },
  { s: 16, n: 'E4', len: 4, v: ['o', 'a'] }, { s: 20, n: 'D4', len: 4, v: ['a', 'i'] },
  { s: 24, n: 'C4', len: 6, v: ['o', 'u'] }, { s: 30, n: 'D4', len: 2, v: ['u', 'e'] },
], LOOP_STEPS);

export class MouthSound extends Channel {
  constructor(ctx, opts) { super(ctx, { ...opts, level: LEVELS.mouth, send: REVERB_SENDS.mouth }); }
  schedule(step, t) {
    const ev = PATTERN[step % LOOP_STEPS];
    if (!ev) return;
    const ctx = this.ctx, f = noteFreq(ev.n), dur = ev.len * STEP;
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 9;
    const mix = ctx.createGain(); mix.gain.value = 0.5;
    o1.connect(mix); o2.connect(mix);
    const vib = ctx.createOscillator(); vib.frequency.value = 5.3;
    const vibG = ctx.createGain(); vibG.gain.value = 14;           // ±14 центов
    vib.connect(vibG); vibG.connect(o1.detune); vibG.connect(o2.detune);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    const env = sustEnv(ctx, lp, t, 0.05, 0.5, dur, 0.12);
    lp.connect(this.out);
    const nodes = [mix, vibG, lp, env];
    [0, 1, 2].forEach((i) => {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = [8, 10, 12][i];
      bp.frequency.setValueAtTime(VOWELS[ev.v[0]][i], t);
      bp.frequency.linearRampToValueAtTime(VOWELS[ev.v[1]][i], t + dur);
      const fg = ctx.createGain(); fg.gain.value = [1, 0.6, 0.3][i] * 2.2;
      mix.connect(bp); bp.connect(fg); fg.connect(env);
      nodes.push(bp, fg);
    });
    const end = t + dur + 0.25;
    [o1, o2, vib].forEach((o) => { o.start(t); o.stop(end); });
    cleanup(o1, ...nodes); cleanup(o2); cleanup(vib);
  }
}
