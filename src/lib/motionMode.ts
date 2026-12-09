import { createContext, useContext, useEffect, useState } from 'react';
import type { MotionMode } from '../stage/engine';

const KEY = 'yoon-motion';

/* Par défaut on suit la préférence du système (« réduire les animations » → mode doux),
   mais le visiteur peut choisir lui-même avec l'interrupteur « Animations ». */
export function useMotionModeState() {
  const [mode, setMode] = useState<MotionMode>(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === 'full' || saved === 'soft') return saved;
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'soft' : 'full';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('soft', mode === 'soft');
  }, [mode]);
  const choose = (m: MotionMode) => { localStorage.setItem(KEY, m); setMode(m); };
  return [mode, choose] as const;
}

export const MotionModeContext = createContext<MotionMode>('full');
export const useMotionMode = () => useContext(MotionModeContext);
