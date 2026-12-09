/* Moteur de la scène : portage TypeScript du design MotionSites « Sneaker Colourway Selector ».
   Il pilote directement le DOM (thème animé, changement de coloris, molette, parallaxe, intro,
   envol de la basket vers le panier) ; React garde l'état du panier, de la pointure et des fenêtres. */
import { SHOES, THEMES, START, type Shoe } from './data';

/* full : toutes les animations du design ; soft : fondus et couleurs seulement (aucun mouvement). */
export type MotionMode = 'full' | 'soft';

export type EngineCallbacks = {
  onIndex: (i: number) => void;
  onKey: (key: 'x' | 'y' | 'b') => void;
  isLocked: () => boolean;
};

export type Engine = {
  go: (i: number) => void;
  fly: (onLanded: () => void) => void;
  stopAuto: () => void;
  destroy: () => void;
};

const HF = (u: string, w: number) =>
  'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u) + '&w=' + w + '&q=85';
const mainW = (s: Shoe) => (s.sheet ? 3504 : 1600);
export const thumbW = (s: Shoe) => (s.sheet ? 1600 : 420);
const softOut = 'cubic-bezier(.22,1,.36,1)';
const SMALL = '(max-width:820px), (max-aspect-ratio:1/1)';

type Fit = HTMLDivElement & { _ar: number };

/* image placée pour que la basket (son cadre alpha) remplisse sa boîte */
export function fitImg(s: Shoe, w: number, boxAr?: number): Fit {
  const fit = document.createElement('div') as Fit;
  fit.className = 'fit';
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.src = HF(s.url, w);
  const [x0, y0, x1, y1] = s.bbox, bw = x1 - x0, bh = y1 - y0;
  img.style.width = 100 / bw + '%';
  img.style.left = (-x0 / bw) * 100 + '%';
  img.style.top = (-y0 / bh) * 100 + '%';
  img.style.height = 100 / bh + '%';
  fit.appendChild(img);
  fit._ar = (bw * s.w) / (bh * s.h);
  if (boxAr) {
    const ar = fit._ar;
    if (ar >= boxAr) {
      const h = (boxAr / ar) * 100;
      Object.assign(fit.style, { left: '0', width: '100%', height: h + '%', top: 100 - h + '%' });
    } else {
      const wd = (ar / boxAr) * 100;
      Object.assign(fit.style, { top: '0', height: '100%', width: wd + '%', left: (100 - wd) / 2 + '%' });
    }
  }
  return fit;
}

/* vignette carrée (panier, avatar) */
export function thumbFit(s: Shoe): HTMLDivElement {
  const f = fitImg(s, thumbW(s));
  f.style.paddingTop = 100 / f._ar + '%';
  f.style.position = 'relative';
  return f;
}

export function initStage(stage: HTMLElement, cb: EngineCallbacks, mode: MotionMode): Engine {
  const $ = (id: string) => stage.querySelector('#' + id) as HTMLElement;
  const reduce = mode === 'soft';
  const smallMQ = matchMedia(SMALL);
  const offs: Array<() => void> = [];
  const on = <K extends keyof WindowEventMap>(t: Window | HTMLElement, ev: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
    t.addEventListener(ev, fn as EventListener, o);
    offs.push(() => t.removeEventListener(ev, fn as EventListener, o));
  };
  const timers: number[] = [];
  let dead = false;

  function applyTheme(i: number, instant?: boolean) {
    const t = THEMES[SHOES[i].key];
    const r = document.documentElement;
    if (instant) r.classList.add('notr');
    for (const k in t) r.style.setProperty('--' + k, t[k]);
    const m = document.querySelector('meta[name=theme-color]') as HTMLMetaElement | null;
    if (m) m.content = t.bgA;
    if (instant) { void r.offsetWidth; r.classList.remove('notr'); }
  }

  /* nom géant : lettres masquées une par une */
  const giant = $('giant');
  const modelOf = (i: number) => SHOES[i].model;
  let chars: HTMLElement[] = [];
  let refEm = 0;
  const wordsEm = (el: HTMLElement) => el.offsetWidth / parseFloat(getComputedStyle(el).fontSize);
  function fitGiant() {
    if (!refEm) return;
    giant.style.setProperty('--gk', '1');
    giant.style.setProperty('--gk', Math.min(1, refEm / wordsEm(giant)).toFixed(4));
  }
  function buildGiant(name: string) {
    giant.textContent = '';
    giant.setAttribute('aria-label', name);
    name.split(' ').forEach((word, wi) => {
      if (wi) { const s = document.createElement('span'); s.className = 'sp'; giant.appendChild(s); }
      const w = document.createElement('span');
      w.className = 'w';
      [...word].forEach((ch) => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; w.appendChild(c); });
      giant.appendChild(w);
    });
    chars = [...giant.querySelectorAll<HTMLElement>('.ch')];
    fitGiant();
  }
  function measureRef() {
    const k = giant.cloneNode(false) as HTMLElement;
    k.removeAttribute('id');
    k.style.cssText = 'visibility:hidden;--gk:1';
    'Aero Drift'.split(' ').forEach((w, wi) => {
      if (wi) { const sp = document.createElement('span'); sp.className = 'sp'; k.appendChild(sp); }
      const e = document.createElement('span'); e.className = 'w'; e.textContent = w; k.appendChild(e);
    });
    giant.parentNode!.appendChild(k);
    refEm = wordsEm(k);
    k.remove();
  }
  on(window, 'resize', () => fitGiant());
  buildGiant(modelOf(START)); measureRef(); fitGiant();
  document.fonts.ready.then(() => { if (!dead) { measureRef(); fitGiant(); } });

  let giantTok = 0;
  function swapGiant(name: string) {
    const tok = ++giantTok, old = chars, outStep = 16, outDur = 320;
    old.forEach((c, k) => {
      const y = getComputedStyle(c).transform;
      c.getAnimations().forEach((a) => a.cancel());
      c.animate([{ transform: y === 'none' ? 'translateY(0)' : y }, { transform: 'translateY(105%)' }], { duration: outDur, delay: k * outStep, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    });
    timers.push(window.setTimeout(() => {
      if (tok !== giantTok || dead) return;
      buildGiant(name);
      chars.forEach((c, k) => c.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 820, delay: k * 34, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }, outDur + old.length * outStep));
  }
  function slideText(el: HTMLElement, text: string) {
    el.getAnimations().forEach((a) => a.cancel());
    const a = el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => {
      el.textContent = text; a.cancel();
      el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: softOut });
    };
  }
  const num = (i: number) => String(i + 1).padStart(2, '0');
  function setLabels(i: number) {
    $('modelName').textContent = modelOf(i);
    $('modelNum').textContent = num(i);
    $('cwName').textContent = SHOES[i].name.toUpperCase();
    document.title = modelOf(i) + ' — YOON Running';
  }
  function setAvatar(i: number) { const a = $('avatar'); a.textContent = ''; a.appendChild(thumbFit(SHOES[i])); }

  /* baskets de la scène : un calque par coloris */
  const float = $('shoeFloat');
  float.textContent = '';
  const boxAr = SHOES.reduce((m, s) => Math.max(m, ((s.bbox[2] - s.bbox[0]) * s.w) / ((s.bbox[3] - s.bbox[1]) * s.h)), 0);
  const layers = SHOES.map((s, i) => {
    const d = document.createElement('div');
    d.className = 'shoe';
    d.appendChild(fitImg(s, mainW(s), boxAr));
    d.style.opacity = i === START ? '1' : '0';
    float.appendChild(d);
    return d;
  });
  $('shoeWrap').style.height = 'calc(var(--sw) / ' + boxAr.toFixed(4) + ')';

  /* vignettes */
  const track = $('track');
  track.querySelectorAll('.th').forEach((n) => n.remove());
  const thumbs = SHOES.map((s, i) => {
    const b = document.createElement('button');
    b.className = 'th';
    b.type = 'button';
    b.setAttribute('aria-label', 'Coloris ' + s.name);
    const disc = document.createElement('span'); disc.className = 'disc';
    const mini = document.createElement('span'); mini.className = 'mini';
    mini.appendChild(thumbFit(s));
    disc.appendChild(mini); b.appendChild(disc);
    if (s.isNew) { const dot = document.createElement('span'); dot.className = 'dot'; b.appendChild(dot); }
    b.addEventListener('click', () => { stopAuto(); go(i); });
    track.appendChild(b);
    return b;
  });
  setAvatar(START);

  const pill = $('pill');
  const rail = $('rail');
  function placeRail(i: number, animate: boolean) {
    const t = thumbs[i];
    const cs = getComputedStyle(rail), view = rail.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const max = Math.max(0, track.scrollWidth - view);
    const off = Math.min(max, Math.max(0, t.offsetLeft + t.offsetWidth / 2 - view / 2));
    if (!animate) { track.style.transition = 'none'; track.style.transform = `translateX(${-off}px)`; void track.offsetWidth; track.style.transition = ''; }
    else track.style.transform = `translateX(${-off}px)`;
  }
  function placePill(i: number, animate: boolean) {
    const t = thumbs[i];
    placeRail(i, animate);
    const x = t.offsetLeft + t.offsetWidth / 2 - pill.offsetWidth / 2;
    if (animate && reduce) pill.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
    if (animate && !reduce) pill.animate([{ transform: getComputedStyle(pill).transform }, { transform: `translateX(${x}px)` }], { duration: 750, easing: softOut, fill: 'forwards' });
    pill.style.transform = `translateX(${x}px)`;
  }

  /* ---------- changement de coloris ---------- */
  const OUT_MS = 380, IN_MS = 820;
  const ready = (el: HTMLElement) => {
    const img = el.querySelector('img');
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  };
  let cur = START, busy = false, queued: number | null = null, target = START;
  const setOn = (i: number) => thumbs.forEach((t, k) => t.classList.toggle('on', k === i));
  function go(i: number) {
    i = (i + SHOES.length) % SHOES.length; target = i;
    if (i === cur && !busy) return;
    if (i === cur) { queued = null; return; }
    if (busy) { queued = i; return; }
    busy = true;
    const dir = i > cur ? 1 : -1, from = layers[cur], to = layers[i];
    cur = i;
    cb.onIndex(i);
    setOn(i); placePill(i, true); applyTheme(i); setAvatar(i);
    if (reduce) {
      to.style.opacity = '0';
      ready(to).then(() => {
        if (dead) return;
        /* fondu enchaîné : l'ancienne paire reste visible jusqu'à ce que la nouvelle soit prête */
        from.getAnimations().forEach((a) => a.cancel());
        from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
        from.style.opacity = '0';
        const a = to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'both' });
        a.onfinish = () => { to.style.opacity = '1'; a.cancel(); busy = false; if (queued !== null) { const q = queued; queued = null; go(q); } };
      });
      const fadeSwap = (el: HTMLElement, fn: () => void) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => {
          fn(); (e.target as Animation).cancel();
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
        };
      };
      fadeSwap(giant, () => buildGiant(modelOf(i)));
      fadeSwap($('cwName'), () => { $('cwName').textContent = SHOES[i].name.toUpperCase(); });
      fadeSwap($('modelName'), () => { $('modelName').textContent = modelOf(i); });
      fadeSwap($('modelNum'), () => { $('modelNum').textContent = num(i); });
      document.title = modelOf(i) + ' — YOON Running';
      return;
    }
    from.animate([{ transform: 'translateX(0) rotate(0deg)', opacity: 1 }, { transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 }], { duration: OUT_MS, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }).onfinish = () => { from.style.opacity = '0'; from.getAnimations().forEach((a) => a.cancel()); };
    to.style.opacity = '0';
    ready(to).then(() => { if (!dead) enter(); });
    const enter = () => {
    const inA = to.animate([{ transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 }, { transform: 'translateX(0) rotate(0deg)', opacity: 1 }], { duration: IN_MS, delay: OUT_MS, easing: softOut, fill: 'both' });
    inA.onfinish = () => { to.style.opacity = '1'; inA.cancel(); busy = false; if (queued !== null) { const q = queued; queued = null; go(q); } };
    };
    swapGiant(modelOf(i));
    slideText($('cwName'), SHOES[i].name.toUpperCase());
    slideText($('modelName'), modelOf(i));
    slideText($('modelNum'), num(i));
    document.title = modelOf(i) + ' — YOON Running';
    $('shadow').animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.45 }, { opacity: 1 }], { duration: 1100, easing: 'ease-in-out' });
  }
  function nudge(d: number) { const n = Math.min(SHOES.length - 1, Math.max(0, target + d)); if (n !== target) go(n); }
  on($('prev'), 'click', () => { stopAuto(); nudge(-1); });
  on($('next'), 'click', () => { stopAuto(); nudge(1); });
  on(window, 'keydown', (e) => {
    if (cb.isLocked() || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') { stopAuto(); nudge(1); }
    else if (e.key === 'ArrowLeft') { stopAuto(); nudge(-1); }
    else if (['x', 'y', 'b'].includes(e.key.toLowerCase())) { stopAuto(); cb.onKey(e.key.toLowerCase() as 'x' | 'y' | 'b'); }
  });
  /* balayage tactile */
  let sx: number | null = null, sy = 0;
  on(stage, 'pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  on(stage, 'pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); nudge(dx < 0 ? 1 : -1); }
  });

  /* ---------- molette / pavé tactile : une basket par geste ---------- */
  const STEP_GAP = 1200;
  let wLast = 0, wDir = 0, wHist: number[] = [], wArmed = true, lastReq = -1e9, wQueued = 0, wTimer: number | null = null;
  function stepTo(dir: number) {
    const next = Math.min(SHOES.length - 1, Math.max(0, target + dir));
    if (next === target) return;
    target = next; lastReq = performance.now(); go(next);
  }
  function requestStep(dir: number) {
    const now = performance.now(), wait = lastReq + STEP_GAP - now;
    if (wait <= 0 && !wTimer) { stepTo(dir); return; }
    wQueued = dir;
    if (!wTimer) wTimer = window.setTimeout(() => { wTimer = null; const d = wQueued; wQueued = 0; if (d && !dead) stepTo(d); }, Math.max(0, wait));
  }
  on(window, 'wheel', (e) => {
    if (smallMQ.matches || cb.isLocked()) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
    const v = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * k;
    const a = Math.abs(v); if (a < 1) return;
    const dir = v > 0 ? 1 : -1, now = performance.now();
    stopAuto();
    if (now - wLast > 180 || dir !== wDir) { wHist = []; wArmed = true; wDir = dir; }
    wLast = now;
    if (wHist.length && a < wHist[wHist.length - 1] * 0.97) wArmed = true;
    const last4 = wHist.slice(-4), avg = last4.length ? last4.reduce((p, q) => p + q, 0) / last4.length : 0;
    const impulse = wArmed && (!wHist.length || a > avg * 1.35 + 2);
    const sustained = wHist.length >= 2 && a >= avg * 0.98 && a >= 8 && now - lastReq >= STEP_GAP;
    if (impulse) { wArmed = false; requestStep(dir); }
    else if (sustained) requestStep(dir);
    wHist.push(a); if (wHist.length > 12) wHist.shift();
  }, { passive: false });

  /* défilement automatique tant que le visiteur n'a rien touché */
  let auto: number | null = null;
  function startAuto() { if (reduce || dead) return; auto = window.setInterval(() => { if (!document.hidden && !cb.isLocked()) go(target + 1); }, 4200); }
  function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }

  /* ---------- la basket s'envole vers le bouton panier ---------- */
  function fly(onLanded: () => void) {
    stopAuto();
    const landed = () => {
      $('bagKey').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28,.8)' }, { transform: 'scale(.9,1.1)' }, { transform: 'scale(1)' }], { duration: reduce ? 0 : 520, easing: 'ease-out' });
      onLanded();
      const badge = $('badge');
      if (!reduce) badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 480, easing: softOut });
    };
    if (reduce) { landed(); return; }
    const src = $('shoeWrap').getBoundingClientRect(), key = $('bagKey').getBoundingClientRect();
    const fl = document.createElement('div');
    fl.className = 'flyer';
    fl.style.width = src.width + 'px'; fl.style.height = src.height + 'px';
    fl.appendChild(fitImg(SHOES[cur], mainW(SHOES[cur]), boxAr));
    document.body.appendChild(fl);
    const x0 = src.left, y0 = src.top, x1 = key.left + key.width / 2 - src.width / 2, y1 = key.top + key.height / 2 - src.height / 2;
    const cx = (x0 + x1) / 2 + (x1 - x0) * 0.1, cy = Math.min(y0, y1) - 160;
    const kf: Keyframe[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, mt = 1 - t;
      const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1, y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      kf.push({ transform: `translate(${x}px,${y}px) scale(${1 - 0.9 * t}) rotate(${-18 * t}deg)`, opacity: t > 0.92 ? 0 : 1 });
    }
    fl.animate(kf, { duration: 950, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' }).onfinish = () => { fl.remove(); landed(); };
  }

  /* ---------- parallaxe au survol + flottement (une seule boucle) ---------- */
  const pxEls = [...stage.querySelectorAll<HTMLElement>('.px')].map((el) => ({ el, d: +(el.dataset.d || 6) }));
  let mx = 0, my = 0, tx = 0, ty = 0;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduce) on(window, 'pointermove', (e) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; });
  const leave = () => { tx = 0; ty = 0; };
  document.documentElement.addEventListener('mouseleave', leave);
  offs.push(() => document.documentElement.removeEventListener('mouseleave', leave));
  const unit = () => Math.min(innerWidth / 1440, innerHeight / 900);
  let floatOn = false, ft0 = 0, raf = 0;
  const shadow = $('shadow');
  function loop(now: number) {
    if (cb.isLocked()) { tx = 0; ty = 0; }
    mx += (tx - mx) * 0.07; my += (ty - my) * 0.07;
    const u = unit(), small = smallMQ.matches;
    if (!small && !reduce) pxEls.forEach(({ el, d }) => { el.style.translate = `${(-mx * d * u).toFixed(2)}px ${(-my * d * 0.6 * u).toFixed(2)}px`; });
    else pxEls.forEach(({ el }) => { el.style.translate = ''; });
    const t = floatOn ? (now - ft0) / 1000 : 0;
    const bob = floatOn && !reduce ? Math.sin((t * Math.PI * 2) / 4.2) : 0;
    float.style.transform = `translate3d(${(mx * 8 * u).toFixed(2)}px, ${(bob * -7 * u).toFixed(2)}px, 0) rotateY(${(mx * 9).toFixed(2)}deg) rotateX(${(-my * 5).toFixed(2)}deg)`;
    shadow.style.scale = `${(1 + bob * 0.05).toFixed(3)} 1`;
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  /* ---------- intro au chargement ---------- */
  function intro() {
    applyTheme(START, true); setLabels(START);
    setOn(START); placePill(START, false);
    if (reduce) {
      const els = [giant, $('shoeWrap'), shadow, ...stage.querySelectorAll<HTMLElement>('.acct,.topc,.prod .cat,.row,.desc,.ship,.act,.th,.arrow,.pill,.credit')];
      stage.classList.remove('pre');
      els.forEach((el, k) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: Math.min(k, 12) * 40, easing: 'ease-out', fill: 'backwards' }));
      return;
    }
    const A: Animation[] = [];
    const fade = (el: Element | null, delay: number, dy = 14, dur = 800) => { if (el) A.push(el.animate([{ opacity: 0, transform: `translateY(${dy * unit()}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: softOut, fill: 'backwards' })); };
    chars.forEach((c, k) => A.push(c.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1000, delay: 120 + k * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })));
    A.push($('shoeWrap').animate([{ opacity: 0, transform: 'translate(-50%,-50%) translateY(-14%) scale(.94) rotate(-4deg)' }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: 'translate(-50%,-50%) translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 1500, delay: 380, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' }));
    A.push(shadow.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5,.6)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 1300, delay: 520, easing: softOut, fill: 'backwards' }));
    fade(stage.querySelector('.acct'), 650);
    fade(stage.querySelector('.topc'), 700);
    fade(stage.querySelector('.cat'), 720);
    stage.querySelectorAll('.row').forEach((r, k) => fade(r, 800 + k * 90, 12));
    fade(stage.querySelector('.desc'), 1000);
    fade(stage.querySelector('.ship'), 1080);
    fade(stage.querySelector('.credit'), 1300, 8);
    stage.querySelectorAll('.act').forEach((r, k) => fade(r, 1120 + k * 70, 10));
    const onY = smallMQ.matches ? -17 * (Math.min(innerWidth / 430, innerHeight / 860) / unit()) : -31;
    [$('prev'), ...thumbs, $('next')].forEach((t, k) => {
      const lift = t.classList.contains('on') ? `translateY(${onY * unit()}px) ` : '';
      A.push(t.animate([{ opacity: 0, transform: lift + 'scale(.55)' }, { opacity: 1, transform: lift + 'scale(1)' }], { duration: 700, delay: 760 + k * 55, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }));
    });
    A.push(pill.animate([{ opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 999px)' }], { duration: 700, delay: 980, easing: softOut, fill: 'backwards' }));
    stage.classList.remove('pre');
    Promise.all(A.map((a) => a.finished)).then(() => { if (dead) return; floatOn = true; ft0 = performance.now(); startAuto(); }).catch(() => {});
  }
  layers.forEach((l) => { const img = l.querySelector('img'); if (img) { img.loading = 'eager'; img.fetchPriority = 'low'; } });
  let started = false;
  const begin = () => { if (started || dead) return; started = true; intro(); };
  const imgs = [...stage.querySelectorAll('img')].slice(0, 4).map((i) => i.decode().catch(() => {}));
  Promise.race([Promise.all([document.fonts.ready, ...imgs]), new Promise((r) => setTimeout(r, 2500))]).then(begin);
  timers.push(window.setTimeout(begin, 4000));
  on(window, 'resize', () => placePill(cur, false));

  return {
    go: (i) => { stopAuto(); go(i); },
    fly,
    stopAuto,
    destroy: () => {
      dead = true;
      stopAuto();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      if (wTimer) clearTimeout(wTimer);
      offs.forEach((f) => f());
    },
  };
}
