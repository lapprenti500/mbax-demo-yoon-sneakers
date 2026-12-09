import { SIZES, fcfa, type Shoe } from '../stage/data';
import { Modal, CloseButton } from './Modal';

const CM: Record<number, string> = { 38: '24', 39: '24,7', 40: '25,3', 41: '26', 42: '26,7', 43: '27,3', 44: '28', 45: '28,7', 46: '29,3' };

type Props = { shoe: Shoe; size: number | null; adding: boolean; onClose: () => void; onPick: (s: number) => void };

export function SizeModal({ shoe, size, adding, onClose, onPick }: Props) {
  return (
    <Modal label="Choisir la pointure" onClose={onClose}>
      <div className="flex items-start justify-between gap-4 p-6 pb-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/65">{shoe.model} · {shoe.name}</p>
          <h2 className="mt-1 text-2xl font-bold">{adding ? 'Quelle pointure ?' : 'Guide des tailles'}</h2>
          <p className="mt-1 text-sm text-black/65">Pointures EU. Coupe standard : prenez votre taille habituelle.</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="grid grid-cols-3 gap-2 p-6 pt-4">
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            aria-pressed={size === s}
            className={`rounded-2xl border-2 px-3 py-3 text-left transition motion-safe:hover:-translate-y-0.5 ${size === s ? 'border-[var(--esp)] bg-[var(--esp)] text-white' : 'border-black/10 hover:border-black/40'}`}
          >
            <span className="block text-lg font-bold">{s}</span>
            <span className={`block text-xs ${size === s ? 'text-white/75' : 'text-black/65'}`}>{CM[s]} cm</span>
          </button>
        ))}
      </div>
      <p className="px-6 pb-6 text-sm text-black/65">
        {adding ? `Choisissez une pointure pour ajouter la ${shoe.model} (${fcfa(shoe.price)}) au panier.` : 'Mesurez votre pied du talon au plus long orteil, puis choisissez la longueur juste au-dessus.'}
      </p>
    </Modal>
  );
}
