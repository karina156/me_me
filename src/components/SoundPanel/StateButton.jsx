import { ctl } from '../../assets/manifest.js';

/** Кнопка с картинками состояний (Default / Hover / Pressed / Disabled / Active / Muted).
 *  Размер задаёт Default; остальные картинки центрируются и сохраняют относительный размер (обводка hover выходит за рамку). */
export default function StateButton({ images, widthCqw, label, disabled, muted, pressed, onClick }) {
  const base = images.default[1];
  const def = muted && images.muted ? images.muted : images.default;
  const layer = (cls, [name, w]) => (
    <img className={cls} src={ctl(name)} alt="" draggable="false" style={{ width: `${(w / base) * 100}%` }} />
  );
  return (
    <button type="button" className="sb" style={{ width: `${widthCqw}cqw` }} aria-label={label}
      aria-pressed={pressed} disabled={disabled} data-muted={!!muted} onClick={onClick}>
      {layer('sb-def', def)}
      {images.hover && layer('sb-hov', images.hover)}
      {images.pressed && layer('sb-prs', images.pressed)}
      {images.disabled && layer('sb-dis', images.disabled)}
    </button>
  );
}
