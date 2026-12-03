// Дымовой тест аудио-логики без браузера: подставляем «универсальную» заглушку AudioContext
// и прогоняем планировщик при всех включённых модулях. Проверяет отсутствие исключений и независимость каналов.
const store = new WeakMap();
function mk() {
  const target = function () {};
  const p = new Proxy(target, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'then') return undefined;
      const m = store.get(t) || store.set(t, {}).get(t);
      if (k === 'getChannelData') return () => new Float32Array(m.len || 1);
      if (k in m) return m[k];
      if (k === 'value') return 0;
      return (m[k] = mk());
    },
    set(t, k, v) { (store.get(t) || store.set(t, {}).get(t))[k] = v; return true; },
    apply(t, th, args) { return mk(); },
  });
  return p;
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'suspended'; this.destination = mk(); this.closed = false; }
  createBuffer(c, len) { const b = mk(); b.len = len; store.get(b) ; const m = {}; return new Proxy({}, { get: (_, k) => k === 'getChannelData' ? () => new Float32Array(len) : mk() }); }
  resume() { if (!FakeCtx.allowed) return Promise.resolve(); this.state = 'running'; this.onstatechange && this.onstatechange(); return Promise.resolve(); }
  close() { this.closed = true; }
  createGain() { return mk(); } createOscillator() { return mk(); } createBiquadFilter() { return mk(); }
  createBufferSource() { return mk(); } createConvolver() { return mk(); } createDynamicsCompressor() { return mk(); }
}
FakeCtx.allowed = false; // браузер блокирует автозапуск
globalThis.window = { AudioContext: FakeCtx };
const { AudioEngine } = await import('../src/audio/AudioEngine.js');

const e = new AudioEngine();
e.init();
const log = [];
if (e.ctx.state !== 'suspended') throw new Error('ожидалось suspended до жеста');
if (e.ambientStarted) throw new Error('ambient не должен стартовать до разрешения браузера');
FakeCtx.allowed = true; // первый жест пользователя
e.unlock();
await new Promise((r) => setTimeout(r, 10));
if (!e.ambientStarted || !e.ambient.active) throw new Error('ambient должен стартовать после жеста');

const adv = (sec) => { for (let i = 0; i < sec / 0.025; i++) { e.ctx.currentTime += 0.025; e._tick(); } };
adv(1);
e.apply({ modules: { eyes: true, eyelashes: true, nose: true, mouth: true, cheeks: true }, teeth: Array(10).fill(true), volume: 70, muted: false });
const before = Object.values(e.modules).map((m) => m.out);
adv(6);
// независимость: выключаем нос — остальные активны, узлы не пересозданы
e.apply({ modules: { eyes: true, eyelashes: true, nose: false, mouth: true, cheeks: true }, teeth: Array(10).fill(true), volume: 40, muted: true });
adv(2);
if (e.modules.nose.active || !e.modules.eyes.active || !e.teeth.active || !e.ambient.active) throw new Error('нарушена независимость каналов');
if (Object.values(e.modules).map((m) => m.out).some((o, i) => o !== before[i])) throw new Error('каналы пересозданы');
if (e.muted !== true || !e.modules.mouth.active) throw new Error('mute не должен сбрасывать состояния');
e.apply({ modules: { eyes: false, eyelashes: false, nose: false, mouth: false, cheeks: false }, teeth: Array(10).fill(false), volume: 0, muted: false });
adv(2);
e.dispose();
if (e.ctx !== null) throw new Error('dispose');
e.init(); e.dispose();   // повторная инициализация (React StrictMode)
console.log('audio smoke test: OK');
