import { useEffect, useRef, useState, type FormEvent } from 'react';
import { fcfa } from '../stage/data';
import { Modal, CloseButton } from './Modal';
import { CreditBanner } from './MbaxCredit';
import { totals, type CartItem } from './CartDrawer';
import { WhatsAppOrder } from './WhatsAppOrder';

type Method = 'wave' | 'om';
const METHODS: Record<Method, { label: string; color: string; ink: string; hint: string }> = {
  wave: { label: 'Wave', color: '#1DC8FF', ink: '#0B2A4A', hint: 'Une demande de paiement s’affiche dans votre application Wave.' },
  om: { label: 'Orange Money', color: '#FF7900', ink: '#151515', hint: 'Composez #144# puis validez avec votre code secret Orange Money.' },
};

type Props = { items: CartItem[]; onClose: () => void; onBack: () => void; onPaid: () => void };

/* Paiement mobile money SIMULÉ : aucune donnée n'est envoyée, aucun paiement n'est effectué. */
export function Checkout({ items, onClose, onBack, onPaid }: Props) {
  const [method, setMethod] = useState<Method>('wave');
  const [step, setStep] = useState<'form' | 'pending' | 'done'>('form');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [order] = useState(() => 'YN-' + Math.floor(100000 + Math.random() * 900000));
  const [snapshot] = useState(items);
  const { sub, ship, total } = totals(snapshot);
  const m = METHODS[method];
  const paid = useRef(onPaid);
  paid.current = onPaid;

  useEffect(() => {
    if (step !== 'pending') return;
    const t = setTimeout(() => { setStep('done'); paid.current(); }, 2600);
    return () => clearTimeout(t);
  }, [step]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '').replace(/^221/, '');
    if (!/^7[05678]\d{7}$/.test(digits)) { setError('Entrez un numéro sénégalais à 9 chiffres (ex. 77 123 45 67).'); return; }
    setError('');
    setStep('pending');
  };

  return (
    <Modal label="Paiement" onClose={onClose}>
      <div className="flex items-center justify-between gap-4 p-6 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/65">Paiement simulé · démo</p>
          <h2 className="mt-1 text-2xl font-bold">{step === 'done' ? 'Commande confirmée' : 'Paiement mobile'}</h2>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      {step === 'form' && (
        <form onSubmit={submit} className="space-y-4 px-6 pb-6">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Moyen de paiement</legend>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(METHODS) as Method[]).map((k) => (
                <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 p-3 transition ${method === k ? 'border-[#151515]' : 'border-black/10 hover:border-black/30'}`}>
                  <input type="radio" name="method" value={k} checked={method === k} onChange={() => setMethod(k)} className="sr-only" />
                  <span className="grid size-9 place-items-center rounded-xl text-sm font-black" style={{ background: METHODS[k].color, color: METHODS[k].ink }} aria-hidden="true">
                    {k === 'wave' ? 'W' : 'OM'}
                  </span>
                  <span className="font-semibold">{METHODS[k].label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-semibold">Numéro {m.label}</label>
            <div className="flex items-center rounded-2xl border-2 border-black/10 focus-within:border-[#151515]">
              <span className="pl-4 pr-2 text-black/65">+221</span>
              <input id="phone" inputMode="tel" autoComplete="tel-national" placeholder="77 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-2xl bg-transparent py-3 pr-4 outline-none" aria-invalid={!!error} aria-describedby={error ? 'phone-err' : undefined} />
            </div>
            {error && <p id="phone-err" className="mt-1 text-sm text-red-700">{error}</p>}
          </div>
          <div>
            <label htmlFor="addr" className="mb-1 block text-sm font-semibold">Adresse de livraison</label>
            <input id="addr" autoComplete="street-address" placeholder="Quartier, rue, point de repère" className="w-full rounded-2xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[#151515]" />
          </div>
          <dl className="space-y-1 rounded-2xl bg-black/[0.04] p-4 text-sm">
            <div className="flex justify-between"><dt className="text-black/65">Sous-total</dt><dd>{fcfa(sub)}</dd></div>
            <div className="flex justify-between"><dt className="text-black/65">Livraison</dt><dd>{ship ? fcfa(ship) : 'Offerte'}</dd></div>
            <div className="flex justify-between pt-1 text-base font-bold"><dt>À payer</dt><dd>{fcfa(total)}</dd></div>
          </dl>
          <button type="submit" className="w-full rounded-full px-5 py-3.5 font-bold transition hover:brightness-105" style={{ background: m.color, color: m.ink }}>
            Payer {fcfa(total)} avec {m.label}
          </button>
          <WhatsAppOrder items={snapshot} />
          <button type="button" onClick={onBack} className="w-full text-sm font-semibold text-black/65 underline-offset-4 hover:underline">← Retour au panier</button>
          <CreditBanner />
        </form>
      )}

      {step === 'pending' && (
        <div className="px-6 pb-8 text-center" role="status" aria-live="polite">
          <div className="mx-auto mt-4 size-14 rounded-full border-4 border-black/10 motion-safe:animate-spin" style={{ borderTopColor: m.color }} aria-hidden="true" />
          <p className="mt-5 text-lg font-semibold">Confirmez le paiement de {fcfa(total)}</p>
          <p className="mt-1 text-black/65">{m.hint}</p>
          <p className="mt-4 text-xs text-black/65">Simulation : rien n'est débité, la confirmation arrive toute seule.</p>
        </div>
      )}

      {step === 'done' && (
        <div className="space-y-4 px-6 pb-6">
          <div className="rounded-2xl bg-[#E8F7EE] p-5 text-center">
            <p className="text-4xl" aria-hidden="true">✓</p>
            <p className="mt-2 text-lg font-bold">Merci ! Commande {order}</p>
            <p className="mt-1 text-sm text-black/70">Paiement {m.label} de {fcfa(total)} reçu (simulation). Vous recevrez la confirmation de livraison par SMS.</p>
          </div>
          <CreditBanner />
          <button type="button" onClick={onClose} className="w-full rounded-full bg-[var(--esp)] px-5 py-3.5 font-bold text-[var(--gold)]">Continuer mes achats</button>
        </div>
      )}
    </Modal>
  );
}
