import { useEffect, useReducer } from 'react';
import { audioReducer, initialAudioState, isMouthOpen } from '../state/audioState.js';

/** React-состояние — единственный источник правды; движок получает его идемпотентно (визуал и звук не расходятся). */
export function useSoundModules(engine, ready) {
  const [state, dispatch] = useReducer(audioReducer, initialAudioState);
  useEffect(() => { if (ready) engine.apply(state); }, [engine, ready, state]);
  return {
    state,
    mouthOpen: isMouthOpen(state),
    toggleModule: (id) => dispatch({ type: 'toggleModule', id }),
    toggleTooth: (index) => dispatch({ type: 'toggleTooth', index }),
    setVolume: (value) => dispatch({ type: 'setVolume', value }),
    stepVolume: (dir) => dispatch({ type: 'stepVolume', dir }),
    toggleMute: () => dispatch({ type: 'toggleMute' }),
  };
}
