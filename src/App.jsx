import { useMemo } from 'react';
import { useAudioEngine } from './hooks/useAudioEngine.js';
import { useSoundModules } from './hooks/useSoundModules.js';
import Background from './components/Background/Background.jsx';
import Character from './components/Character/Character.jsx';
import SoundPanel from './components/SoundPanel/SoundPanel.jsx';

export default function App() {
  const { engine, ready, running } = useAudioEngine();
  const sound = useSoundModules(engine, ready);

  const debug = useMemo(
    () => new URLSearchParams(window.location.search).has('debug'),
    []
  );

  return (
    <div className={`app${debug ? ' debug' : ''}`}>
      <main className="viewport">
        <div className="stage">
          <Background index={0} />
          <Character sound={sound} />
        </div>

        {ready && !running && (
          <div className="unlock-hint">
            Нажмите в любое место — включится звук
          </div>
        )}
      </main>

      <SoundPanel sound={sound} />
    </div>
  );
}