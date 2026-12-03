import StateButton from './StateButton.jsx';
import { BUTTONS, PANEL } from '../../assets/manifest.js';
export default function MuteButton({ muted, onToggle, scale = 0.85 }) {
  return <StateButton images={BUTTONS.mute} widthCqw={(BUTTONS.mute.default[1] / PANEL.w) * 100 * scale}
    label={muted ? 'Включить звук' : 'Выключить звук'} muted={muted} pressed={muted} onClick={onToggle} />;
}
