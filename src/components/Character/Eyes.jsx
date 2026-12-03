import Hotspot from './Hotspot.jsx';
import { HOTSPOTS } from '../../state/characterState.js';
export default function Eyes({ active, onToggle }) {
  return (<>
    <Hotspot rect={HOTSPOTS.eyeL} label="Левый глаз — колокольчики" active={active} onClick={onToggle} z={3} />
    <Hotspot rect={HOTSPOTS.eyeR} label="Правый глаз — колокольчики" active={active} onClick={onToggle} z={3} />
  </>);
}
