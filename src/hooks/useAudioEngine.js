import { useEffect, useRef, useState } from 'react';
import { AudioEngine } from '../audio/AudioEngine.js';

/** Один AudioEngine (один AudioContext) на приложение. Разблокировка по первому жесту пользователя. */
export function useAudioEngine() {
  const ref = useRef(null);
  if (!ref.current) ref.current = new AudioEngine();
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const e = ref.current;
    e.init();                                   // идемпотентно, переживает двойной запуск StrictMode
    e.onStateChange = (s) => setRunning(s === 'running');
    setRunning(e.isRunning());
    setReady(true);
    const unlock = () => e.unlock();
    const evs = ['pointerdown', 'touchend', 'keydown', 'click'];
    evs.forEach((n) => window.addEventListener(n, unlock, { passive: true }));
    return () => {
      evs.forEach((n) => window.removeEventListener(n, unlock));
      e.onStateChange = null;
      e.dispose();
      setReady(false);
    };
  }, []);

  return { engine: ref.current, ready, running };
}
