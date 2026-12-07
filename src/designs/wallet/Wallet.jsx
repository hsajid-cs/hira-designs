import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import portrait from './assets/hira.jpg.jpg';
import { CardFace, CardBack, Barcode } from './CardFaces';
import { cards, receipts, coins, hobbySites, owner } from './data/wallet';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PORTRAIT = new Set(['nust', 'quest']); // the alumni and employee cards are vertical, like the real ones
const shape = id => (PORTRAIT.has(id) ? 'portrait' : 'landscape');

// One screen, no side panel: everything happens in place.
// URL state, so the whiteboard can show each state as its own frame:
// ?card=<id> turns the carousel to that card, &side=back turns it over,
// ?receipt=<index> unrolls that receipt, ?demo plays the interactions on
// its own (the whiteboard's animated frames) until someone touches the page.
function initialState() {
  const p = new URLSearchParams(window.location.search);
  const cardIndex = Math.max(0, cards.findIndex(c => c.id === p.get('card')));
  const receipt = p.get('receipt') !== null ? receipts[Number(p.get('receipt'))]?.id ?? null : null;
  return { cardIndex, flipped: p.get('side') === 'back' ? { [cards[cardIndex].id]: true } : {}, receipt, demo: p.has('demo') && !reducedMotion() };
}

// Leans toward the pointer (desktop only).
function useTilt() {
  const ref = useRef(null);
  const onPointerMove = e => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    ref.current.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
    ref.current.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
    ref.current.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
  };
  const onPointerLeave = () => {
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };
  return { ref, onPointerMove, onPointerLeave };
}

// A card that turns over when tapped.
function FlipCard({ card, flipped, onFlip }) {
  const tilt = useTilt();
  const s = shape(card.id);
  return <button
    type="button"
    ref={tilt.ref}
    className={'flip ' + s + (flipped ? ' flipped' : '')}
    onClick={onFlip}
    onPointerMove={tilt.onPointerMove}
    onPointerLeave={tilt.onPointerLeave}
    aria-pressed={flipped}
    aria-label={`${card.label}. Showing the ${flipped ? 'back' : 'front'}; activate to turn it over.`}
  >
    <span className="flip-inner">
      <span className="side front" inert={flipped || undefined}><span className={'wcard ' + s}><CardFace id={card.id} /></span><span className="sheen" aria-hidden="true" /></span>
      <span className="side back" inert={!flipped || undefined}><span className={'wcard ' + s}><CardBack id={card.id} /></span><span className="sheen" aria-hidden="true" /></span>
    </span>
  </button>;
}

// ---------- card carousel: circular, the current card in the middle ----------

const wrap = (i, n) => ((i % n) + n) % n;

function Carousel({ start, initialFlipped, demo }) {
  const n = cards.length;
  const [index, setIndex] = useState(start);
  const [flipped, setFlipped] = useState(initialFlipped);
  const indexRef = useRef(index);
  indexRef.current = index;
  // the card that wraps around (left edge → right edge) travels hidden, behind the others
  const prevIndex = useRef(index);
  useEffect(() => { prevIndex.current = index; }, [index]);

  // demo: turn the card over, turn it back, move on to the next one; repeat
  const [playing, setPlaying] = useState(demo);
  useEffect(() => {
    if (!playing) return;
    let phase = 0;
    const t = setInterval(() => {
      phase = (phase + 1) % 3;
      const id = cards[indexRef.current].id;
      if (phase === 1) setFlipped(f => ({ ...f, [id]: true }));
      if (phase === 2) setFlipped(f => ({ ...f, [id]: false }));
      if (phase === 0) setIndex(i => wrap(i + 1, n));
    }, 1800);
    return () => clearInterval(t);
  }, [playing, n]);
  const takeOver = () => setPlaying(false); // someone is using it: stop the demo
  const drag = useRef(null);
  const swiped = useRef(false);

  const go = i => setIndex(wrap(i, n));

  // swipe sideways to turn the carousel; vertical scrolling still works (touch-action: pan-y)
  const onPointerDown = e => { drag.current = { x: e.clientX, y: e.clientY }; swiped.current = false; };
  const onPointerUp = e => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      swiped.current = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  };
  const onKeyDown = e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  };

  const card = cards[index];
  const isBack = !!flipped[card.id];

  return <section className="cards" aria-label="ID cards" aria-roledescription="carousel" onKeyDown={onKeyDown} onPointerDownCapture={takeOver} onKeyDownCapture={takeOver}>
    <div className="carousel" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null; }}>
      {cards.map((c, i) => {
        // position on the ring: 0 = middle, -1 = left, 1 = right (wraps around)
        const ring = at => { const o = wrap(i - at, n); return o > n / 2 ? o - n : o; };
        const o = ring(index);
        const wrapping = Math.abs(o - ring(prevIndex.current)) > 1;
        return <div
          key={c.id}
          className={'slide ' + shape(c.id) + (o === 0 ? ' on' : '') + (wrapping ? ' wrapping' : '')}
          style={{ '--o': o }}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${n}: ${c.label}`}
        >
          <FlipCard
            card={c}
            flipped={!!flipped[c.id]}
            onFlip={() => {
              if (swiped.current) { swiped.current = false; return; }
              if (o !== 0) { go(i); return; } // a side card turns the carousel first
              setFlipped(f => ({ ...f, [c.id]: !f[c.id] }));
            }}
          />
        </div>;
      })}
    </div>

    <div className="slide-caption" aria-live="polite">
      <strong>{card.label}</strong>
      <span><i aria-hidden="true">↻</i> {isBack ? 'Tap the card to see the front' : 'Tap the card to turn it over'}</span>
    </div>

    <div className="slide-nav">
      <button type="button" className="arrow" onClick={() => go(index - 1)} aria-label="Previous card">‹</button>
      <div className="dots">
        {cards.map((c, i) => <button key={c.id} type="button" className={i === index ? 'on' : ''} onClick={() => go(i)} aria-label={`Show ${c.label}`} aria-current={i === index ? 'true' : undefined} />)}
      </div>
      <button type="button" className="arrow" onClick={() => go(index + 1)} aria-label="Next card">›</button>
    </div>
  </section>;
}

// ---------- receipts (projects): tap to unroll in place ----------

function Receipt({ r, full }) {
  const [kind, year] = r.meta.split(' · ');
  const items = full ? r.tags || [] : (r.tags || []).slice(0, 3);
  return <div className={'receipt' + (full ? ' full' : '')}>
    <p className="r-shop">HIRA'S CODE SHOP</p>
    <p className="r-sub">Islamabad · no. {r.no}{year ? ' · ' + year : ''}</p>
    <hr />
    <p className="r-title">{r.title}</p>
    <p className="r-kind">{kind}</p>
    <hr />
    <ul className="r-items">
      {items.map(t => <li key={t}><span>1 × {t}</span><span>✓</span></li>)}
      {!full && r.tags?.length > 3 && <li className="r-more"><span>+ {r.tags.length - 3} more</span></li>}
    </ul>
    <hr />
    <p className="r-total"><span>TOTAL</span><span>{r.total}</span></p>
    {full && <>
      <hr />
      <p className="r-body">{r.body}</p>
      <Barcode text={r.title.toUpperCase()} className="r-code" />
      <p className="r-thanks">thank you for visiting ♥</p>
    </>}
  </div>;
}

function Receipts({ initialOpen }) {
  const [open, setOpen] = useState(initialOpen);
  const track = useRef(null);

  // bring the unrolled receipt into the scroller's view (sideways only)
  useLayoutEffect(() => {
    if (!open) return;
    const el = track.current;
    const item = el.querySelector(`[data-id="${open}"]`);
    if (item) el.scrollTo({ left: item.offsetLeft - el.firstElementChild.offsetLeft, behavior: 'auto' });
  }, [open]);

  return <div className="receipts" ref={track}>
    {receipts.map(r => {
      const full = open === r.id;
      return <div key={r.id} data-id={r.id} className={'receipt-item' + (full ? ' full' : '')}>
        <button
          type="button"
          className="receipt-btn"
          onClick={() => setOpen(full ? null : r.id)}
          aria-expanded={full}
          aria-label={`${r.title} receipt: ${r.total}. ${full ? 'Roll it back up' : 'Unroll it'}.`}
        >
          <Receipt r={r} full={full} />
        </button>
        {full && r.link && <a className="primary-btn" href={r.link} target="_blank" rel="noopener noreferrer">Open {r.title} ↗</a>}
      </div>;
    })}
  </div>;
}

// ---------- coins (milestones) ----------

function Coin({ coin, auto }) {
  const [own, setOwn] = useState(false);
  const flipped = auto ?? own; // during the demo the coins are flipped for you
  const setFlipped = setOwn;
  return <button
    type="button"
    className={`coin ${coin.metal}` + (flipped ? ' flipped' : '')}
    onClick={() => setFlipped(f => !f)}
    aria-pressed={flipped}
    aria-label={`${coin.value} ${coin.label}: ${coin.back}`}
  >
    <span className="coin-inner">
      <span className="coin-face"><b>{coin.value}</b><small>{coin.label}</small></span>
      <span className="coin-face coin-back"><small>{coin.back}</small></span>
    </span>
  </button>;
}

// demo: the coins flip one after another until someone taps one
function Coins({ demo }) {
  const [playing, setPlaying] = useState(demo);
  const [k, setK] = useState(-1);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setK(i => (i + 1) % coins.length), 1400);
    return () => clearInterval(t);
  }, [playing]);
  return <div className="coins" onPointerDownCapture={() => setPlaying(false)} onKeyDownCapture={() => setPlaying(false)}>
    {coins.map((c, i) => <Coin key={c.value + c.label} coin={c} auto={playing ? i === k : undefined} />)}
  </div>;
}

export default function Wallet() {
  const [initial] = useState(initialState);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  return <div className="wallet">
    <header className="topbar">
      <img className="avatar" src={portrait} alt="" />
      <div className="hello">
        <span>Welcome to my wallet</span>
        <strong>{owner.name}</strong>
      </div>
      <button type="button" className="bell" onClick={() => setToast('bell')} aria-label="Notifications (1 new)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20a2 2 0 004 0" /></svg>
        <i aria-hidden="true" />
      </button>
    </header>

    <main className="layout">
      <h2 className="group-title">Cards <span>{cards.length}</span></h2>
      <Carousel start={initial.cardIndex} initialFlipped={initial.flipped} demo={initial.demo} />

      <h2 className="group-title">Receipts <span>projects · {receipts.length} · tap to unroll</span></h2>
      <Receipts initialOpen={initial.receipt} />

      <h2 className="group-title">Coins <span>tap to flip</span></h2>
      <Coins demo={initial.demo} />

      <h2 className="group-title">Business card</h2>
      <div className="bizcard">
        <div className="biz-top">
          <strong>{owner.name}</strong>
          <span>{owner.role} · {owner.city}, {owner.country}</span>
        </div>
        <ul>
          <li><a href={owner.github} target="_blank" rel="noopener noreferrer"><b>GitHub</b> github.com/{owner.handle}</a></li>
          {hobbySites.map(s => <li key={s.host}><a href={s.link} target="_blank" rel="noopener noreferrer"><b>{s.title}</b> {s.host}{s.live ? '' : ' (soon)'}</a></li>)}
        </ul>
      </div>
    </main>

    <button type="button" className="fab" onClick={() => setToast('fab')}>
      <span aria-hidden="true">+</span> Add to Wallet
    </button>

    <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">
      {toast === 'fab' && <>Want Hira on your team? <a href={owner.github} target="_blank" rel="noopener noreferrer">Say hi on GitHub</a></>}
      {toast === 'bell' && <>New: this wallet just dropped ✨ Tap a card to turn it over.</>}
    </div>
  </div>;
}
