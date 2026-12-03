import Hotspot from './Hotspot.jsx';
import { HOTSPOTS } from '../../state/characterState.js';
export default function Nose({ active, onToggle }) {
  return <Hotspot rect={HOTSPOTS.nose} label="Нос — бас" active={active} onClick={onToggle} z={4} />;
}
