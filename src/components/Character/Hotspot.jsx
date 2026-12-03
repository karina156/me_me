import { LAYER } from '../../state/characterState.js';

export const rectStyle = ({ x, y, w, h }) => ({
  left: `${(x / LAYER.w) * 100}%`, top: `${(y / LAYER.h) * 100}%`,
  width: `${(w / LAYER.w) * 100}%`, height: `${(h / LAYER.h) * 100}%`,
});

export default function Hotspot({ rect, label, active, onClick, z = 1, className = '', children }) {
  return (
    <button type="button" className={`hotspot ${className}`} aria-label={label} aria-pressed={!!active}
      data-active={!!active} style={{ ...rectStyle(rect), zIndex: z }} onClick={onClick}>
      {children}
    </button>
  );
}
