// Единый AudioContext, общий Master, планировщик на общей сетке 16-х долей.
import { STEP, LOOKAHEAD, TICK_MS, FADE, VOLUME, volumeToGain, TEETH_NOTES } from './AudioConfig.js';
import { makeImpulse } from './voices.js';
import { AmbientMusic } from './AmbientMusic.js';
import { EyesSound } from './EyesSound.js';
import { EyelashesSound } from './EyelashesSound.js';
import { NoseSound } from './NoseSound.js';
import { MouthSound } from './MouthSound.js';
import { TeethSound } from './TeethSound.js';
import { CheeksSound } from './CheeksSound.js';

export const MODULE_IDS = ['eyes', 'eyelashes', 'nose', 'mouth', 'cheeks'];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.volume = VOLUME.default;
    this.muted = false;
    this.onStateChange = null;
    this._reset();
  }
  _reset() {
    this.modules = {};        // eyes, eyelashes, nose, mouth, cheeks
    this.teeth = null;
    this.ambient = null;
    this.timer = null;
    this.step = 0;
    this.nextTime = 0;
    this.ambientStarted = false;
    this.unlocked = false;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));

    // Master chain: master(volume) → mute → compressor → destination
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14; this.compressor.knee.value = 20;
    this.compressor.ratio.value = 4; this.compressor.attack.value = 0.005; this.compressor.release.value = 0.25;
    this.muteGain = ctx.createGain(); this.muteGain.gain.value = this.muted ? 0 : 1;
    this.master = ctx.createGain(); this.master.gain.value = volumeToGain(this.volume);
    this.master.connect(this.muteGain); this.muteGain.connect(this.compressor); this.compressor.connect(ctx.destination);
    this._appliedVolume = this.volume;

    // Общая реверберация
    this.reverbIn = ctx.createGain();
    const conv = ctx.createConvolver(); conv.buffer = makeImpulse(ctx);
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5500;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    this.reverbIn.connect(conv); conv.connect(tone); tone.connect(wet); wet.connect(this.master);
    this._reverbNodes = [this.reverbIn, conv, tone, wet];

    const o = { dest: this.master, reverbIn: this.reverbIn };
    this.ambient = new AmbientMusic(ctx, o);
    this.modules = {
      eyes: new EyesSound(ctx, o), eyelashes: new EyelashesSound(ctx, o), nose: new NoseSound(ctx, o),
      mouth: new MouthSound(ctx, o), cheeks: new CheeksSound(ctx, o),
    };
    this.teeth = new TeethSound(ctx, o);

    ctx.onstatechange = () => { this._onState(); };
    this._startScheduler();
    this._tryResume();      // автозапуск; если браузер блокирует — сработает unlock() по первому жесту
    this._onState();
  }

  isRunning() { return !!this.ctx && this.ctx.state === 'running'; }
  _onState() {
    if (!this.ctx) return;
    if (this.ctx.state === 'running') this._startAmbient();
    this.onStateChange && this.onStateChange(this.ctx.state);
  }
  _tryResume() {
    if (this.ctx && this.ctx.state !== 'running') {
      const p = this.ctx.resume();
      if (p && p.then) p.then(() => this._onState()).catch(() => {});
    }
  }
  /** Вызывать из обработчика жеста пользователя. */
  unlock() {
    if (!this.ctx) return;
    this._tryResume();
    if (!this.unlocked) {                       // iOS: «прогрев» тихим буфером внутри жеста
      try {
        const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
        s.buffer = b; s.connect(this.ctx.destination); s.start(0);
        this.unlocked = true;
      } catch (_) {}
    }
  }
  _startAmbient() {
    if (this.ambientStarted || !this.ambient) return;
    this.ambientStarted = true;
    this.ambient.setActive(true, FADE.ambientIn);   // плавный набор громкости, отдельный канал
  }

  // ── планировщик ───────────────────────────────────────────────
  _startScheduler() {
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this._tick(), TICK_MS);
  }
  _tick() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (this.nextTime < now - 0.05) {           // вкладка «спала»: пропускаем шаги, сохраняя фазу
      const skip = Math.ceil((now - this.nextTime) / STEP);
      this.step += skip; this.nextTime += skip * STEP;
    }
    while (this.nextTime < now + LOOKAHEAD) {
      const t = this.nextTime, s = this.step;
      if (this.ambient.active) this.ambient.schedule(s, t);
      for (const id of MODULE_IDS) { const m = this.modules[id]; if (m.active) m.schedule(s, t); }
      if (this.teeth.active) this.teeth.schedule(s, t);
      this.step++; this.nextTime += STEP;
    }
  }

  // ── управление ────────────────────────────────────────────────
  setModule(id, on) { const m = this.modules[id]; if (m) m.setActive(on); }
  setTooth(i, on) { if (this.teeth && i >= 0 && i < TEETH_NOTES.length) this.teeth.setTooth(i, on); }
  setVolume(v) {
    this.volume = v;
    if (!this.ctx || v === this._appliedVolume) return;
    this._appliedVolume = v;
    this.master.gain.setTargetAtTime(volumeToGain(v), this.ctx.currentTime, 0.03);
  }
  setMuted(m) {
    this.muted = m;
    if (!this.ctx) return;
    this.muteGain.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.02);   // состояния модулей не трогаем
  }
  /** Идемпотентно применяет состояние UI: уже играющие циклы не перезапускаются. */
  apply({ modules, teeth, volume, muted }) {
    if (!this.ctx) return;
    MODULE_IDS.forEach((id) => this.setModule(id, !!modules[id]));
    teeth.forEach((on, i) => this.setTooth(i, !!on));
    this.setVolume(volume);
    this.setMuted(muted);
  }

  dispose() {
    if (this.timer) clearInterval(this.timer);
    const ctx = this.ctx;
    if (ctx) {
      ctx.onstatechange = null;
      try { this.ambient && this.ambient.dispose(); } catch (_) {}
      Object.values(this.modules).forEach((m) => { try { m.dispose(); } catch (_) {} });
      try { this.teeth && this.teeth.dispose(); } catch (_) {}
      (this._reverbNodes || []).forEach((n) => { try { n.disconnect(); } catch (_) {} });
      [this.master, this.muteGain, this.compressor].forEach((n) => { try { n && n.disconnect(); } catch (_) {} });
      try { ctx.close(); } catch (_) {}
    }
    this.ctx = null;
    this._reset();
  }
}
