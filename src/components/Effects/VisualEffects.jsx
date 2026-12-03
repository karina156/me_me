import { fx } from '../../assets/manifest.js';
import { LAYER } from '../../state/characterState.js';

// Декор привязан к состоянию модулей. Координаты — центры в пикселях слоя персонажа, w — ширина.
// Эффекты лежат вне интерактивных зон (pointer-events: none) и по краям лица.
const GROUPS = {
  eyes: [
    ['star_yellow', 130, 300, 70, 'float', 0], ['star_pink', 835, 295, 70, 'float', 0.6],
    ['bead_cyan', 230, 355, 34, 'twinkle', 0.2], ['bead_yellow', 700, 345, 34, 'twinkle', 0.8],
    ['bead_pink', 110, 470, 30, 'twinkle', 1.1], ['bead_orange', 850, 465, 30, 'twinkle', 0.4],
  ],
  eyelashes: [
    ['music_note_yellow', 110, 250, 52, 'rise', 0], ['music_note_pink', 300, 235, 44, 'rise', 0.9],
    ['music_note_blue', 680, 230, 52, 'rise', 1.7], ['music_note_purple', 860, 255, 52, 'rise', 0.5],
    ['sound_wave_purple', 130, 410, 56, 'pulse', 0.3], ['sound_wave_pink', 835, 410, 56, 'pulse', 0.9],
  ],
  nose: [
    ['sound_wave_pink', 345, 470, 72, 'pulse', 0], ['sound_wave_yellow', 600, 470, 72, 'pulse', 0.35],
  ],
  mouth: [
    ['heart_pink', 115, 770, 60, 'flash', 0], ['heart_cyan', 850, 770, 56, 'flash', 0.5],
    ['ladybug_01', 150, 965, 62, 'flash', 0.25], ['ladybug_02', 815, 955, 62, 'flash', 0.75],
  ],
  cheeks: [
    ['sound_wave_yellow', 240, 545, 72, 'pulse', 0], ['sound_wave_purple', 715, 545, 72, 'pulse', 0.3],
    ['heart_orange', 170, 610, 44, 'beat', 0.1], ['heart_purple', 790, 610, 44, 'beat', 0.1],
  ],
};

export default function VisualEffects({ state }) {
  return (
    <div className="fx-layer" aria-hidden="true">
      {Object.entries(GROUPS).map(([id, items]) => (
        <div key={id} className="fx-group" data-on={!!state.modules[id]}>
          {items.map(([name, cx, cy, w, anim, delay], i) => (
            <img key={i} className={`fx fx-${anim}`} src={fx(name)} alt="" draggable="false"
              style={{ left: `${(cx / LAYER.w) * 100}%`, top: `${(cy / LAYER.h) * 100}%`, width: `${(w / LAYER.w) * 100}%`, animationDelay: `${delay}s` }} />
          ))}
        </div>
      ))}
    </div>
  );
}
