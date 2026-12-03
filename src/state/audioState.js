import { VOLUME } from '../audio/AudioConfig.js';

export const initialAudioState = {
  modules: { eyes: false, eyelashes: false, nose: false, mouth: false, cheeks: false },
  teeth: Array(10).fill(false),
  volume: VOLUME.default,
  muted: false,
};

const clamp = (v) => Math.min(VOLUME.max, Math.max(VOLUME.min, Math.round(v)));

export function audioReducer(s, a) {
  switch (a.type) {
    case 'toggleModule': return { ...s, modules: { ...s.modules, [a.id]: !s.modules[a.id] } };
    case 'toggleTooth': return { ...s, teeth: s.teeth.map((v, i) => (i === a.index ? !v : v)) };
    case 'setVolume': return { ...s, volume: clamp(a.value) };
    case 'stepVolume': return { ...s, volume: clamp(s.volume + a.dir * VOLUME.step) };
    case 'toggleMute': return { ...s, muted: !s.muted };
    default: return s;
  }
}
// Рот открыт, пока играет голос ИЛИ хотя бы один зуб — зубы остаются видимыми и независимыми от голоса.
export const isMouthOpen = (s) => s.modules.mouth || s.teeth.some(Boolean);
