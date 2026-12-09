import { motion } from 'motion/react';
import type { MotionMode } from '../stage/engine';

/* Interrupteur « Animations », adapté du « Framer Motion Switch » d'Aceternity UI (21st.dev) :
   le curseur s'étire pendant qu'il glisse. */
export function MotionSwitch({ mode, onChange }: { mode: MotionMode; onChange: (m: MotionMode) => void }) {
  const on = mode === 'full';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(on ? 'soft' : 'full')}
      className="motionsw"
      title={on ? 'Réduire les animations' : 'Activer toutes les animations'}
    >
      <span className={`track ${on ? 'is-on' : ''}`} aria-hidden="true">
        <motion.span
          key={String(on)}
          className="knob"
          initial={{ x: on ? 0 : 18 }}
          animate={{ x: on ? 18 : 0, width: [16, 24, 16], height: [16, 9, 16] }}
          transition={{ duration: 0.32, delay: 0.05 }}
        />
      </span>
      <span>Animations</span>
    </button>
  );
}
