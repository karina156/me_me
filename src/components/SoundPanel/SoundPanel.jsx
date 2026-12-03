import { ctl, PANEL } from '../../assets/manifest.js';
import MuteButton from './MuteButton.jsx';
import VolumeMinus from './VolumeMinus.jsx';
import VolumePlus from './VolumePlus.jsx';
import VolumeSlider from './VolumeSlider.jsx';

// Только: звук вкл/выкл, громкость −, громкость +, ползунок. Без Play/Stop/Record/Reset.
export default function SoundPanel({ sound }) {
  const { state, toggleMute, stepVolume, setVolume } = sound;
  return (
    <footer className="sound-panel" style={{ aspectRatio: `${PANEL.w} / ${PANEL.h}` }}>
      <img className="panel-bg" src={ctl(PANEL.name)} alt="" draggable="false" />
      <div className="panel-controls">
        <MuteButton muted={state.muted} onToggle={toggleMute} />
        <VolumeMinus volume={state.volume} onStep={stepVolume} />
        <VolumeSlider volume={state.volume} muted={state.muted} onChange={setVolume} />
        <VolumePlus volume={state.volume} onStep={stepVolume} />
      </div>
    </footer>
  );
}
