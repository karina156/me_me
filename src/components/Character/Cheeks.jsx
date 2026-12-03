import Hotspot from './Hotspot.jsx';
import { HOTSPOTS } from '../../state/characterState.js';
export default function Cheeks({ active, onToggle }) {
  return (<>
    <Hotspot rect={HOTSPOTS.cheekL} label="Левая щека — перкуссия" active={active} onClick={onToggle} z={2} className="cheek" />
    <Hotspot rect={HOTSPOTS.cheekR} label="Правая щека — перкуссия" active={active} onClick={onToggle} z={2} className="cheek" />
  </>);
}
