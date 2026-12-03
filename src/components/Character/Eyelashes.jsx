import Hotspot from './Hotspot.jsx';
import { HOTSPOTS } from '../../state/characterState.js';
export default function Eyelashes({ active, onToggle }) {
  return (<>
    <Hotspot rect={HOTSPOTS.lashesL} label="Левые ресницы — струны" active={active} onClick={onToggle} z={1} className="lashes" />
    <Hotspot rect={HOTSPOTS.lashesR} label="Правые ресницы — струны" active={active} onClick={onToggle} z={1} className="lashes" />
  </>);
}
