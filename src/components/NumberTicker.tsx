import { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';

/* Compteur animé, adapté du « Number Ticker » de fancycomponents.dev (21st.dev) :
   il glisse de l'ancienne valeur vers la nouvelle à chaque changement. */
export function NumberTicker({ value, format, duration = 0.9, className }: { value: number; format: (n: number) => string; duration?: number; className?: string }) {
  const count = useMotionValue(value);
  const text = useTransform(count, (v) => format(v));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const c = animate(count, value, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, count, duration]);
  return <motion.span className={className}>{text}</motion.span>;
}
