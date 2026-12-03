import { BACKGROUNDS } from '../../state/characterState.js';
import { backgroundSrc } from '../../assets/manifest.js';

// Все фоны смонтированы и предзагружены; переключается только прозрачность → синтезатор не затрагивается.
export default function Background({ index }) {
  return (
    <div className="bg-stack" aria-hidden="true">
      {BACKGROUNDS.map((name, i) => (
        <img key={name} className="bg-img" data-on={i === index} src={backgroundSrc(name)} alt="" draggable="false" />
      ))}
    </div>
  );
}

export function BackgroundSwitcher({ index, onSelect }) {
  return (
    <div className="bg-switcher" role="group" aria-label="Фон">
      {BACKGROUNDS.map((name, i) => (
        <button key={name} type="button" className="bg-dot" aria-pressed={i === index} aria-label={`Фон ${i + 1}`}
          style={{ backgroundImage: `url(${backgroundSrc(name)})` }} onClick={() => onSelect(i)} />
      ))}
    </div>
  );
}
