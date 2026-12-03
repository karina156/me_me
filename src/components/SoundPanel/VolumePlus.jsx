import StateButton from './StateButton.jsx';
import { BUTTONS, PANEL } from '../../assets/manifest.js';
import { VOLUME } from '../../audio/AudioConfig.js';
export default function VolumePlus({ volume, onStep, scale = 0.85 }) {
  return <StateButton images={BUTTONS.plus} widthCqw={(BUTTONS.plus.default[1] / PANEL.w) * 100 * scale}
    label="Громче" disabled={volume >= VOLUME.max} onClick={() => onStep(1)} />;
}
