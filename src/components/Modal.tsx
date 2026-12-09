import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useMotionMode } from '../lib/motionMode';

type Props = { label: string; onClose: () => void; children: ReactNode; side?: boolean };

const spring = { type: 'spring', stiffness: 380, damping: 36, mass: 0.9 } as const;

/* Fenêtre (ou tiroir latéral) accessible : Échap ferme, le focus entre dans la fenêtre.
   Entrée et sortie animées (ressort) ; en mode doux, simple fondu. */
export function Modal({ label, onClose, children, side }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const soft = useMotionMode() === 'soft';
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, []);

  const panel = soft
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
    : side
      ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: spring }
      : { initial: { opacity: 0, y: 24, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 16, scale: 0.97 }, transition: spring };

  return (
    <div className="fixed inset-0 z-[60] flex" role="presentation">
      <motion.div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      />
      <motion.div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        {...panel}
        className={
          side
            ? 'relative ml-auto flex h-full w-full max-w-md flex-col bg-white text-[#151515] shadow-2xl outline-none'
            : 'relative m-auto flex max-h-[92svh] w-[min(92vw,30rem)] flex-col overflow-y-auto rounded-3xl bg-white text-[#151515] shadow-2xl outline-none'
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

export function CloseButton({ onClick, dark }: { onClick: () => void; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Fermer"
      className={`grid size-10 shrink-0 place-items-center rounded-full text-2xl leading-none transition ${dark ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-black/5 hover:bg-black/10'}`}
    >
      ×
    </button>
  );
}
