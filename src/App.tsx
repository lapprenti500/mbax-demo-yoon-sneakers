import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initStage, type Engine } from './stage/engine';
import { AnimatePresence } from 'motion/react';
import { MotionModeContext, useMotionModeState } from './lib/motionMode';
import { MotionSwitch } from './components/MotionSwitch';
import { NumberTicker } from './components/NumberTicker';
import { SHOES, START, FREE_SHIPPING, fcfa } from './stage/data';
import { SizeModal } from './components/SizeModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { Checkout } from './components/Checkout';
import { CreditChip, MbaxModal } from './components/MbaxCredit';

const HexDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <symbol id="hexS" viewBox="0 0 100 112">
        <path d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z" fill="#fff" stroke="#3A1D0E" strokeWidth="8" strokeLinejoin="round" />
      </symbol>
    </defs>
  </svg>
);
const Hx = () => (
  <svg className="hx">
    <use href="#hexS" />
  </svg>
);

type Modal = null | 'size' | 'size-add' | 'cart' | 'checkout' | 'mbax';

export default function App() {
  const stageRef = useRef<HTMLElement>(null);
  const engine = useRef<Engine | null>(null);
  const [index, setIndex] = useState(START);
  const [size, setSize] = useState<number | null>(null);
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modal, setModal] = useState<Modal>(null);
  const [motionMode, setMotionMode] = useMotionModeState();
  const modalRef = useRef<Modal>(null);
  modalRef.current = modal;

  const shoe = SHOES[index];
  const count = cart.reduce((n, it) => n + it.qty, 0);
  const total = cart.reduce((n, it) => n + it.qty * SHOES[it.shoe].price, 0);
  const progress = Math.min(1, total / FREE_SHIPPING);

  const addItem = useCallback((i: number, s: number) => {
    setCart((c) => {
      const k = c.findIndex((it) => it.shoe === i && it.size === s);
      if (k >= 0) return c.map((it, j) => (j === k ? { ...it, qty: it.qty + 1 } : it));
      return [...c, { shoe: i, size: s, qty: 1 }];
    });
  }, []);

  const indexRef = useRef(index);
  indexRef.current = index;
  const sizeRef = useRef(size);
  sizeRef.current = size;

  const addToBag = useCallback(() => {
    const s = sizeRef.current;
    if (!s) { setModal('size-add'); return; }
    const i = indexRef.current;
    engine.current?.fly(() => addItem(i, s));
  }, [addItem]);

  const toggleFav = useCallback(() => {
    const key = SHOES[indexRef.current].key;
    setFavs((f) => { const n = new Set(f); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  }, []);

  const handlers = useRef({ addToBag, toggleFav });
  handlers.current = { addToBag, toggleFav };

  useEffect(() => {
    const el = stageRef.current!;
    const e = initStage(el, {
      onIndex: setIndex,
      isLocked: () => modalRef.current !== null,
      onKey: (k) => {
        if (k === 'x') setModal('size');
        else if (k === 'y') handlers.current.toggleFav();
        else handlers.current.addToBag();
      },
    }, motionMode);
    engine.current = e;
    setIndex(START);
    return () => e.destroy();
  }, [motionMode]);

  useEffect(() => {
    if (modal) engine.current?.stopAuto();
  }, [modal]);

  const fav = favs.has(shoe.key);
  const fill = useMemo(() => (total === 0 ? '14%' : `${Math.max(14, progress * 100)}%`), [total, progress]);

  return (
    <MotionModeContext.Provider value={motionMode}>
      <HexDefs />
      <main className="stage pre" id="stage" ref={stageRef}>
        <div className="acct tl px" data-d="8">
          <span className="hex"><Hx /><span className="av" id="avatar" /></span>
          <div><div className="lbl">Points fidélité</div><div className="num">2 230</div></div>
          <span className="gold">GOLD</span>
        </div>

        <div className="topc px" data-d="7">
          <a className="brand" href="#" aria-label="YOON Running, accueil" onClick={(e) => e.preventDefault()}>
            YOON<span>RUNNING</span>
          </a>
          <button type="button" className="cartbtn" onClick={() => setModal('cart')} aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
            Panier<b key={count} className="cartcount">{count}</b>
          </button>
        </div>

        <div className="mbrand" aria-hidden="true">YOON<span>RUNNING</span></div>

        <div className="prod tr px" data-d="8">
          <div className="cat">SNEAKERS</div>
          <div className="plist">
            <div className="row head">
              <span className="hex"><Hx /><b className="sw"><span id="modelNum">06</span></b></span>
              <div>
                <div className="t"><span className="sw"><span id="modelName">Aero Drift</span></span></div>
                <div className="s">RUNNING · <span className="sw"><span id="cwName">BRAISE</span></span></div>
              </div>
            </div>
            <div className="row f">
              <span className="hex"><Hx /><svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 18h10a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.1 9.1 4.5 4.5 0 0 0 7 18z" /></svg></span>
              <div><div className="t">Semelle Plushfoam</div><div className="s">AMORTI</div></div>
            </div>
            <div className="row f">
              <span className="hex"><Hx /><svg className="ico" viewBox="0 0 24 24" fill="currentColor"><g>{[[6, 6], [12, 6], [18, 6], [9, 9], [15, 9], [6, 12], [12, 12], [18, 12], [9, 15], [15, 15], [6, 18], [12, 18], [18, 18]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" />)}</g></svg></span>
              <div><div className="t">Maille respirante</div><div className="s">TIGE</div></div>
            </div>
            <div className="row f">
              <span className="hex"><Hx /><svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" fill="currentColor" /><path d="M5 19l8-8" stroke="#fff" /></svg></span>
              <div><div className="t">Lacets recyclés</div><div className="s">ÉCO</div></div>
            </div>
          </div>
        </div>

        <div className="hero">
          <div className="giant c px" id="giant" aria-label="Aero Drift" data-d="14" />
          <div className="shadow c" id="shadow" />
          <div className="shoeWrap c" id="shoeWrap"><div className="shoeFloat" id="shoeFloat" /></div>
        </div>

        <div className="sel c px" data-d="5" role="group" aria-label="Coloris">
          <button type="button" className="arrow" id="prev" aria-label="Coloris précédent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg></button>
          <div className="rail" id="rail"><div className="track" id="track"><div className="pill" id="pill"><span className="glyph"><i /></span><span className="lab">Coloris</span></div></div></div>
          <button type="button" className="arrow" id="next" aria-label="Coloris suivant"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>

        <p className="desc bl px" data-d="6">Tige en maille ultra-légère sur semelle en mousse sculptée.<br />Pensée pour les longues sorties et la ville au quotidien.</p>

        <div className="ship bc px" data-d="6">
          <span className="hex cube"><svg className="hx" viewBox="0 0 100 112" style={{ filter: 'none' }}><path d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z" fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" /></svg><svg viewBox="0 0 24 24" style={{ width: '56%', height: '56%' }}><path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z" fill="#3A1D0E" /><path d="M3.8 7.4L12 12l8.2-4.6M12 12v9.2" stroke="#F6A35C" strokeWidth="1.3" fill="none" /><path d="M8 5.2l8.3 4.6" stroke="#fff" strokeWidth="1.2" /></svg></span>
          <div className="bar" role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuemin={0} aria-valuemax={FREE_SHIPPING} aria-valuenow={Math.min(total, FREE_SHIPPING)}>
            <div className="fill" style={{ ['--p' as string]: fill }} />
            <span className="amt"><NumberTicker value={Math.min(total, FREE_SHIPPING)} format={(v) => (v < 500 ? '0' : `${Math.round(v / 1000)}k`)} /> / <em>60k F</em></span>
          </div>
          <span className="free"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7" /><circle cx="6" cy="17" r="1.8" fill="#fff" /><circle cx="16.5" cy="17" r="1.8" fill="#fff" /></svg><span>{progress >= 1 ? 'livraison offerte !' : 'livraison offerte'}</span></span>
        </div>

        <div className="acts">
          <button type="button" className="act a-size bl px" data-d="6" onClick={() => setModal('size')}><span className="key">X</span>{size ? `Pointure ${size}` : 'Choisir la pointure'}</button>
          <button type="button" className="act a-wish bc px" data-d="6" onClick={toggleFav} aria-pressed={fav}><span className="key">{fav ? '♥' : 'Y'}</span>{fav ? 'Dans vos favoris' : 'Favoris'}</button>
          <button type="button" className="act a-bag br px" data-d="6" id="bagBtn" onClick={addToBag} aria-label={`Ajouter au panier, ${fcfa(shoe.price)}`}><span className="key" id="bagKey">B<span className="badge" id="badge" style={{ transform: count ? 'scale(1)' : 'scale(0)' }}>{count}</span></span>Ajouter<span className="price">{fcfa(shoe.price)}</span></button>
        </div>

        <CreditChip onOpen={() => setModal('mbax')} />
        <MotionSwitch mode={motionMode} onChange={setMotionMode} />
      </main>

      <AnimatePresence>
      {(modal === 'size' || modal === 'size-add') && (
        <SizeModal
          key="size"
          shoe={shoe}
          size={size}
          adding={modal === 'size-add'}
          onClose={() => setModal(null)}
          onPick={(s) => {
            setSize(s);
            const adding = modal === 'size-add';
            setModal(null);
            if (adding) { const i = index; requestAnimationFrame(() => engine.current?.fly(() => addItem(i, s))); }
          }}
        />
      )}
      {modal === 'cart' && (
        <CartDrawer
          key="cart"
          items={cart}
          setItems={setCart}
          onClose={() => setModal(null)}
          onCheckout={() => setModal('checkout')}
        />
      )}
      {modal === 'mbax' && <MbaxModal key="mbax" onClose={() => setModal(null)} />}
      {modal === 'checkout' && (
        <Checkout key="checkout" items={cart} onClose={() => setModal(null)} onBack={() => setModal('cart')} onPaid={() => setCart([])} />
      )}
      </AnimatePresence>
    </MotionModeContext.Provider>
  );
}
