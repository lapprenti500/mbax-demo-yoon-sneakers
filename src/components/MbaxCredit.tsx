import logo from '../assets/mbax-logo.svg';
import { MBAX, waLink, AGENCY_MESSAGE } from '../lib/mbax';
import { Modal, CloseButton } from './Modal';

/* Pastille « Site réalisé par Mbax Digital » en bas de la scène. */
export function CreditChip({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" className="credit" onClick={onOpen} aria-label="Site réalisé par Mbax Digital : voir les coordonnées de l'agence">
      <img src={logo} alt="Mbax Digital" width={52} height={18} />
      <span>Site réalisé par <b>Mbax Digital</b></span>
      <span className="dot" aria-hidden="true" />
      <span>{MBAX.whatsappDisplay}</span>
    </button>
  );
}

/* Bandeau compact repris dans le panier et le paiement. */
export function CreditBanner() {
  return (
    <div className="rounded-2xl bg-[#204041] p-4 text-sm text-white">
      <div className="flex items-center gap-3">
        <span className="shrink-0 rounded-lg bg-white px-2 py-1"><img src={logo} alt="Mbax Digital" width={64} height={23} className="h-5 w-auto" /></span>
        <p className="font-semibold">Boutique de démonstration conçue par Mbax Digital</p>
      </div>
      <p className="mt-2 text-white/75">Aucun paiement réel n'est effectué. Vous voulez la même pour votre marque ?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={waLink(AGENCY_MESSAGE)} target="_blank" rel="noopener" className="rounded-full bg-[#EDBE23] px-3 py-1.5 font-semibold text-[#151515] transition hover:brightness-105">WhatsApp {MBAX.whatsappDisplay}</a>
        <a href={MBAX.site} target="_blank" rel="noopener" className="rounded-full border border-white/40 px-3 py-1.5 font-semibold transition hover:bg-white/10">{MBAX.siteLabel}</a>
      </div>
    </div>
  );
}

/* Fenêtre « À propos de ce site » : toutes les coordonnées de l'agence. */
export function MbaxModal({ onClose }: { onClose: () => void }) {
  const rows: Array<[string, string, string]> = [
    ['WhatsApp', MBAX.whatsappDisplay, `https://wa.me/${MBAX.whatsapp}`],
    ['Téléphone', MBAX.secondaryDisplay, `tel:+${MBAX.secondary}`],
    ['E-mail', MBAX.email, `mailto:${MBAX.email}`],
    ['Telegram', '@mbaxdigital', MBAX.telegram],
    ['Site web', MBAX.siteLabel, MBAX.site],
    ['Réalisations', 'mbaxdigital.com/realisations', MBAX.portfolio],
  ];
  return (
    <Modal label="À propos de ce site : Mbax Digital" onClose={onClose}>
      <div className="flex items-start justify-between gap-4 bg-[#204041] p-6 text-white">
        <div>
          <span className="inline-block rounded-xl bg-white px-3 py-2"><img src={logo} alt="Mbax Digital" width={120} height={43} className="h-8 w-auto" /></span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#EDBE23]">Conception et développement</p>
          <h2 className="mt-1 text-2xl font-bold leading-tight">Cette boutique a été créée par Mbax Digital</h2>
        </div>
        <CloseButton onClick={onClose} dark />
      </div>
      <div className="p-6">
        <p className="leading-relaxed text-black/75">
          YOON Running est une marque fictive : ce site est une démonstration de ce que notre agence construit pour ses clients. Sélecteur de coloris animé, pointures, panier, paiement Wave et Orange Money, commande sur WhatsApp : nous pouvons faire la même chose pour vos produits.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          {MBAX.services.map((s) => <li key={s} className="rounded-full bg-black/5 px-3 py-1 font-medium">{s}</li>)}
        </ul>
        <dl className="mt-5 divide-y divide-black/10 rounded-2xl border border-black/10">
          {rows.map(([k, v, href]) => (
            <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-black/65">{k}</dt>
              <dd><a href={href} target="_blank" rel="noopener" className="font-semibold underline-offset-4 hover:underline">{v}</a></dd>
            </div>
          ))}
        </dl>
        <a href={waLink(AGENCY_MESSAGE)} target="_blank" rel="noopener" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 font-bold text-white transition hover:brightness-105">
          Demander un site comme celui-ci sur WhatsApp
        </a>
      </div>
    </Modal>
  );
}
