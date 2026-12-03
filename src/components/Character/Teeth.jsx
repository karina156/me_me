import Hotspot from './Hotspot.jsx';
import { TEETH_RECTS } from '../../state/characterState.js';
import { TEETH_NOTES } from '../../audio/AudioConfig.js';

// Зубы сохраняют авторскую графику (слой «рот с зубами»): кнопки невидимы, активное состояние — подсветка поверх рисунка.
export default function Teeth({ teeth, onToggle }) {
  return TEETH_RECTS.map((rect, i) => (
    <Hotspot key={i} rect={rect} label={`Зуб ${TEETH_NOTES[i]}`} active={teeth[i]} onClick={() => onToggle(i)} z={6} className="tooth" />
  ));
}
