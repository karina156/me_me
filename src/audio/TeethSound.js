// Зубы — десять независимых нотных каналов (калимба/маримба-тембр), пентатоника до-мажор.
import { Channel } from './Channel.js';
import { noteFreq, TEETH_NOTES, TEETH_PATTERNS, LEVELS, REVERB_SENDS, LOOP_STEPS } from './AudioConfig.js';
import { percEnv, cleanup } from './voices.js';

const PARTIALS = [[1, 0.6, 1.9], [2, 0.18, 0.9], [4, 0.06, 0.35]];

class ToothChannel extends Channel {
  constructor(ctx, opts, index) {
    super(ctx, { ...opts, level: 1, send: 0 });
    this.freq = noteFreq(TEETH_NOTES[index]);
    this.steps = new Set(TEETH_PATTERNS[index]);
    this.vel = index < 5 ? 0.55 : 0.75;   // низкий ряд чуть громче — выравнивание на слух
  }
  schedule(step, t) {
    if (!this.steps.has(step % LOOP_STEPS)) return;
    for (const [r, g, d] of PARTIALS) {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = this.freq * r;
      const env = percEnv(this.ctx, this.out, t, 0.004, this.vel * g * 0.55, d);
      o.connect(env); o.start(t); o.stop(t + d + 0.05); cleanup(o, env);
    }
  }
}

export class TeethSound {
  constructor(ctx, { dest, reverbIn }) {
    this.bus = ctx.createGain(); this.bus.gain.value = LEVELS.teeth; this.bus.connect(dest);
    this.send = ctx.createGain(); this.send.gain.value = REVERB_SENDS.teeth;
    this.bus.connect(this.send); this.send.connect(reverbIn);
    this.teeth = TEETH_NOTES.map((_, i) => new ToothChannel(ctx, { dest: this.bus }, i));
  }
  setTooth(i, on) { this.teeth[i].setActive(on); }
  get active() { return this.teeth.some((t) => t.active); }
  schedule(step, t) { for (const tooth of this.teeth) if (tooth.active) tooth.schedule(step, t); }
  dispose() { this.teeth.forEach((t) => t.dispose()); this.bus.disconnect(); this.send.disconnect(); }
}
