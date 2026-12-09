import type { Dispatch, SetStateAction } from 'react';
import { SHOES, FREE_SHIPPING, SHIPPING_FEE, fcfa } from '../stage/data';
import { Modal, CloseButton } from './Modal';
import { ShoeThumb } from './ShoeThumb';
import { CreditBanner } from './MbaxCredit';
import { WhatsAppOrder } from './WhatsAppOrder';

export type CartItem = { shoe: number; size: number; qty: number };

export const totals = (items: CartItem[]) => {
  const sub = items.reduce((n, it) => n + it.qty * SHOES[it.shoe].price, 0);
  const ship = sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  return { sub, ship, total: sub + ship };
};

type Props = { items: CartItem[]; setItems: Dispatch<SetStateAction<CartItem[]>>; onClose: () => void; onCheckout: () => void };

export function CartDrawer({ items, setItems, onClose, onCheckout }: Props) {
  const { sub, ship, total } = totals(items);
  const change = (k: number, d: number) =>
    setItems((c) => c.flatMap((it, j) => (j !== k ? [it] : it.qty + d <= 0 ? [] : [{ ...it, qty: it.qty + d }])));
  return (
    <Modal label="Votre panier" onClose={onClose} side>
      <div className="flex items-center justify-between border-b border-black/10 p-5">
        <h2 className="text-2xl font-bold">Votre panier</h2>
        <CloseButton onClick={onClose} />
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-lg font-semibold">Votre panier est vide.</p>
            <p className="mt-1 text-black/65">Choisissez un coloris et une pointure, puis « Ajouter au panier ».</p>
            <button type="button" onClick={onClose} className="mt-5 rounded-full bg-[var(--esp)] px-5 py-3 font-semibold text-[var(--gold)]">Voir les coloris</button>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((it, k) => {
              const s = SHOES[it.shoe];
              return (
                <li key={`${it.shoe}-${it.size}`} className="flex gap-3 rounded-2xl border border-black/10 p-3">
                  <ShoeThumb index={it.shoe} className="size-20" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{s.model}</p>
                    <p className="text-sm text-black/65">Coloris {s.name} · Pointure {it.size}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-black/15">
                        <button type="button" onClick={() => change(k, -1)} aria-label={`Retirer une paire de ${s.model}`} className="grid size-8 place-items-center text-lg">−</button>
                        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{it.qty}</span>
                        <button type="button" onClick={() => change(k, 1)} aria-label={`Ajouter une paire de ${s.model}`} className="grid size-8 place-items-center text-lg">+</button>
                      </div>
                      <span className="font-semibold">{fcfa(s.price * it.qty)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-6"><CreditBanner /></div>
      </div>
      {items.length > 0 && (
        <div className="space-y-3 border-t border-black/10 p-5">
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-black/65">Sous-total</dt><dd>{fcfa(sub)}</dd></div>
            <div className="flex justify-between"><dt className="text-black/65">Livraison</dt><dd>{ship ? fcfa(ship) : 'Offerte'}</dd></div>
            {ship > 0 && <p className="text-xs text-black/65">Livraison offerte dès {fcfa(FREE_SHIPPING)}.</p>}
            <div className="flex justify-between pt-1 text-base font-bold"><dt>Total</dt><dd>{fcfa(total)}</dd></div>
          </dl>
          <button type="button" onClick={onCheckout} className="w-full rounded-full bg-[var(--esp)] px-5 py-3.5 font-bold text-[var(--gold)] transition hover:brightness-110">
            Payer avec Wave ou Orange Money
          </button>
          <WhatsAppOrder items={items} />
        </div>
      )}
    </Modal>
  );
}
