import { createContext, useContext, useEffect, useState } from 'react';
import type { MotionMode } from '../stage/engine';

const KEY = 'yoon-motion';

/* Animations complètes par défaut (choix du propriétaire de la démo), même si le système
   demande d'en réduire ; le visiteur peut passer en mode doux avec l'interrupteur « Animations ». */
export function useMotionModeState() {
  const [mode, setMode] = useState<MotionMode>(() => {
    const saved = localStorage.getItem(KEY);
    return saved === 'soft' ? 'soft' : 'full';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('soft', mode === 'soft');
  }, [mode]);
  const choose = (m: MotionMode) => { localStorage.setItem(KEY, m); setMode(m); };
  return [mode, choose] as const;
}

export const MotionModeContext = createContext<MotionMode>('full');
export const useMotionMode = () => useContext(MotionModeContext);
