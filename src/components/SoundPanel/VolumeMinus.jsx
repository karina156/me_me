import StateButton from './StateButton.jsx';
import { BUTTONS, PANEL } from '../../assets/manifest.js';
import { VOLUME } from '../../audio/AudioConfig.js';
export default function VolumeMinus({ volume, onStep, scale = 0.85 }) {
  return <StateButton images={BUTTONS.minus} widthCqw={(BUTTONS.minus.default[1] / PANEL.w) * 100 * scale}
    label="Тише" disabled={volume <= VOLUME.min} onClick={() => onStep(-1)} />;
}
