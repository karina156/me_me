
import { LAYER, LAYERS, STAGE, layerKey } from '../../state/characterState.js';
import { characterSrc } from '../../assets/manifest.js';
import FaceInteraction from './FaceInteraction.jsx';
import VisualEffects from '../Effects/VisualEffects.jsx';

const pct = (v, total) => `${(v / total) * 100}%`;

export default function Character({ sound }) {
  const { state, mouthOpen } = sound;

  const key = layerKey({
    eyes: state.modules.eyes,
    nose: state.modules.nose,
    mouthOpen,
  });

  return (
    <div className="character-scene">
      {Object.entries(LAYERS).map(([k, l]) => (
        <img
          key={k}
          className="layer-img"
          data-on={k === key}
          src={characterSrc(l.file)}
          alt=""
          draggable="false"
        />
      ))}

      <div
        className="character"
        style={{
          left: pct(LAYER.x, STAGE.w),
          top: pct(LAYER.y, STAGE.h),
          width: pct(LAYER.w, STAGE.w),
          height: pct(LAYER.h, STAGE.h),
        }}
      >
        <VisualEffects state={state} mouthOpen={mouthOpen} />
        <FaceInteraction sound={sound} />
      </div>
    </div>
  );
}
