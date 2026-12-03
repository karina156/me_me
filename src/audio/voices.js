// Мелкие помощники для построения голосов без щелчков (экспоненциальные огибающие, отключение узлов по окончании).
const FLOOR = 0.0001;

/** Ударная огибающая: быстрая атака, экспоненциальное затухание. Возвращает GainNode, уже подключённый к dest. */
export function percEnv(ctx, dest, t, attack, peak, dur) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(FLOOR, t);
  g.gain.linearRampToValueAtTime(Math.max(peak, FLOOR * 2), t + attack);
  g.gain.exponentialRampToValueAtTime(FLOOR, t + dur);
  g.connect(dest);
  return g;
}

/** Огибающая с удержанием: атака → sustain до t+dur → release. */
export function sustEnv(ctx, dest, t, attack, peak, dur, release) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(FLOOR, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + Math.max(attack, dur));
  g.gain.exponentialRampToValueAtTime(FLOOR, t + dur + release);
  g.connect(dest);
  return g;
}

/** Когда источник закончится — отсоединить все узлы (освобождение ресурсов). */
export function cleanup(src, ...nodes) {
  src.onended = () => {
    try { src.disconnect(); } catch (_) {}
    nodes.forEach((n) => { try { n.disconnect(); } catch (_) {} });
  };
}

export function makeNoise(ctx, seconds = 1) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export function makeImpulse(ctx, seconds = 2.6, decay = 3) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}
