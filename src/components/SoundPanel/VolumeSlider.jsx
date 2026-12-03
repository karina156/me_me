import { ctl, SLIDER_LEVELS } from '../../assets/manifest.js';
import { VOLUME } from '../../audio/AudioConfig.js';

// Картинка ползунка показывает ближайший из 5 нарисованных уровней; управляет им прозрачный <input type="range"> (0–100, любое значение).
export default function VolumeSlider({ volume, muted, onChange }) {
  const level = SLIDER_LEVELS.reduce((b, l) => (Math.abs(l - volume) < Math.abs(b - volume) ? l : b), 0);
  return (
    <div className="slider" data-muted={muted}>
      <img src={ctl(`volume_slider_${level}`)} alt="" draggable="false" />
      <input type="range" min={VOLUME.min} max={VOLUME.max} step={1} value={volume} aria-label="Громкость"
        aria-valuetext={`${volume}%`} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
