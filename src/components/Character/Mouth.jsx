import Hotspot from './Hotspot.jsx';
import { HOTSPOTS } from '../../state/characterState.js';
// Губы: включают/выключают голос. Пока рот закрыт — зона по губам, открыт — по всему открытому рту (зубы лежат выше).
export default function Mouth({ active, open, onToggle }) {
  return <Hotspot rect={open ? HOTSPOTS.mouthOpen : HOTSPOTS.mouthClosed} label="Рот — вокальный синтезатор"
    active={active} onClick={onToggle} z={2} className="mouth" />;
}
