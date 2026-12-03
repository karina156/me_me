import Eyes from './Eyes.jsx';
import Eyelashes from './Eyelashes.jsx';
import Nose from './Nose.jsx';
import Mouth from './Mouth.jsx';
import Teeth from './Teeth.jsx';
import Cheeks from './Cheeks.jsx';

export default function FaceInteraction({ sound }) {
  const { state, mouthOpen, toggleModule, toggleTooth } = sound;
  const m = state.modules;
  return (<>
    <Eyelashes active={m.eyelashes} onToggle={() => toggleModule('eyelashes')} />
    <Cheeks active={m.cheeks} onToggle={() => toggleModule('cheeks')} />
    <Mouth active={m.mouth} open={mouthOpen} onToggle={() => toggleModule('mouth')} />
    <Eyes active={m.eyes} onToggle={() => toggleModule('eyes')} />
    <Nose active={m.nose} onToggle={() => toggleModule('nose')} />
    {mouthOpen && <Teeth teeth={state.teeth} onToggle={toggleTooth} />}
  </>);
}
