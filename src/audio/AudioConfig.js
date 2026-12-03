// Единый музыкальный конфиг. Все модули играют на одной сетке 16-х долей, в до-мажорной пентатонике.
export const TEMPO = 96;                    // BPM
export const STEP = 60 / TEMPO / 4;         // длительность 1/16 в секундах (≈0.156 c)
export const LOOKAHEAD = 0.18;              // горизонт планирования, c
export const TICK_MS = 25;                  // период таймера планировщика
export const LOOP_STEPS = 32;               // 2 такта — общий размер фразы (ambient — 64)

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteFreq(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error('Bad note: ' + name);
  const s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const midi = 12 * (parseInt(m[3], 10) + 1) + s;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Независимая громкость каналов (на уровне аудиоконфигурации)
export const LEVELS = {
  ambient: 0.20, eyes: 0.55, eyelashes: 0.50, nose: 0.75, mouth: 0.50, teeth: 0.70, cheeks: 0.60,
};
// Доля сигнала, уходящая в общий ревербератор
export const REVERB_SENDS = {
  ambient: 0.9, eyes: 0.55, eyelashes: 0.4, nose: 0.0, mouth: 0.45, teeth: 0.35, cheeks: 0.12,
};
export const FADE = { in: 0.06, out: 0.30, ambientIn: 5 };

// Зубы: верхний ряд 0–4, нижний 5–9
export const TEETH_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C4', 'D4', 'E4', 'G4', 'A4'];
// Ритм каждого зуба в 32-шаговой фразе (разные позиции → гармоничная «россыпь»)
export const TEETH_PATTERNS = [
  [0, 10, 20], [4, 14, 26], [2, 12, 18, 28], [6, 16, 24], [8, 22, 30],
  [0, 16],     [8, 24],     [4, 20],         [12, 28],     [2, 18],
];

export const VOLUME = { default: 70, step: 10, min: 0, max: 100 };
export const volumeToGain = (v) => Math.pow(Math.min(1, Math.max(0, v / 100)), 1.6) * 0.9;

export function buildPattern(events, len) {
  const arr = new Array(len).fill(null);
  events.forEach((e) => { arr[e.s] = e; });
  return arr;
}
