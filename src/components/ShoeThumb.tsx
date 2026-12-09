import { useEffect, useRef } from 'react';
import { SHOES } from '../stage/data';
import { thumbFit } from '../stage/engine';

/* Vignette d'une basket (cadrée dans sa planche d'images d'origine) sur un fond teinté. */
export function ShoeThumb({ index, className = '' }: { index: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.textContent = '';
    el.appendChild(thumbFit(SHOES[index]));
    el.querySelectorAll('img').forEach((i) => { i.style.position = 'absolute'; i.style.display = 'block'; i.style.maxWidth = 'none'; });
  }, [index]);
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl bg-[#F2EEEA] ${className}`}>
      <span ref={ref} className="block w-[84%]" />
    </span>
  );
}
