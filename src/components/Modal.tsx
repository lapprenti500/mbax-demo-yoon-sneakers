import { useEffect, useRef, type ReactNode } from 'react';

type Props = { label: string; onClose: () => void; children: ReactNode; side?: boolean };

/* Fenêtre (ou tiroir latéral) accessible : Échap ferme, le focus entre dans la fenêtre. */
export function Modal({ label, onClose, children, side }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex" role="presentation">
      <div className="absolute inset-0 bg-black/45 motion-safe:animate-[fade_.25s_ease-out]" onClick={onClose} aria-hidden="true" />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={
          side
            ? 'relative ml-auto flex h-full w-full max-w-md flex-col bg-white text-[#151515] shadow-2xl outline-none motion-safe:animate-[slidein_.35s_cubic-bezier(.22,1,.36,1)]'
            : 'relative m-auto flex max-h-[92svh] w-[min(92vw,30rem)] flex-col overflow-y-auto rounded-3xl bg-white text-[#151515] shadow-2xl outline-none motion-safe:animate-[pop_.35s_cubic-bezier(.22,1,.36,1)]'
        }
      >
        {children}
      </div>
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
