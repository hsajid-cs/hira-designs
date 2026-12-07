import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES } from './Slides.jsx';
import { YEAR } from './data/wrapped';

// Two ways to see the same slides:
// - scroll (default): every slide stacked down the page, revealed as it scrolls in.
// - story (?story, or the Play button): one slide at a time, like the real thing,
//   with progress bars that advance by themselves. Tap right/left, hold to pause.
// ?demo loops the story forever (the board's animated frame). ?slide=<n> starts there.

const SLIDE_MS = 6000;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The count-up numbers animate a registered integer (see .num-c in wrapped.css).
if (typeof window !== 'undefined' && window.CSS?.registerProperty) {
  try { CSS.registerProperty({ name: '--n', syntax: '<integer>', inherits: false, initialValue: '0' }); } catch { /* already registered (hot reload) */ }
  document.documentElement.classList.add('cnt');
}

function initial() {
  const p = new URLSearchParams(location.search);
  const n = parseInt(p.get('slide'), 10);
  return {
    story: p.has('story'),
    demo: p.has('demo'),
    index: Number.isFinite(n) ? Math.min(Math.max(n - 1, 0), SLIDES.length - 1) : 0,
  };
}

function setQuery(story) {
  const url = new URL(location.href);
  if (story) url.searchParams.set('story', ''); else { url.searchParams.delete('story'); url.searchParams.delete('slide'); url.searchParams.delete('demo'); }
  history.replaceState(null, '', url.pathname + url.search.replace(/=(&|$)/g, '$1'));
}

const vars = s => ({ '--bg': s.bg, '--fg': s.fg, '--ac': s.ac });

export default function Wrapped() {
  const [start] = useState(initial);
  const [story, setStory] = useState(start.story);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const share = useCallback(async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: `Hira's ${YEAR} Wrapped`, url }); return; }
      await navigator.clipboard.writeText(url);
      setToast('Link copied. Go on, post it.');
    } catch { setToast(url); }
  }, []);

  const open = () => { setStory(true); setQuery(true); };
  const close = () => { setStory(false); setQuery(false); };

  return (
    <>
      {story
        ? <Story start={start} onClose={close} onShare={share} />
        : <Scroll onPlay={open} onShare={share} />}
      <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">{toast}</div>
    </>
  );
}

function Mark() {
  return (
    <span className="mark">
      <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>Hira <b>Wrapped</b></span>
    </span>
  );
}

/* ---------- scroll mode ---------- */

function Scroll({ onPlay, onShare }) {
  const root = useRef(null);
  const [seen, setSeen] = useState(() => new Set());

  useEffect(() => {
    const els = [...root.current.querySelectorAll('.slide')];
    const io = new IntersectionObserver(entries => {
      const add = entries.filter(e => e.isIntersecting).map(e => Number(e.target.dataset.i));
      if (add.length) setSeen(s => new Set([...s, ...add]));
    }, { threshold: 0.2 });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="wr scroll" ref={root}>
      <header className="topbar">
        <Mark />
        <button type="button" className="topbar-play" onClick={onPlay}><span aria-hidden="true">▶</span> Play as story</button>
      </header>
      <main>
        {SLIDES.map((s, i) => (
          <section key={s.id} data-i={i} className={`slide s-${s.id}` + (seen.has(i) ? ' in' : '')} style={vars(s)} aria-label={s.name}>
            <s.Body onPlay={onPlay} onShare={onShare} />
          </section>
        ))}
      </main>
    </div>
  );
}

/* ---------- story mode ---------- */

function Story({ start, onClose, onShare }) {
  const [index, setIndex] = useState(start.index);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [ended, setEnded] = useState(false);
  const [auto] = useState(() => !reducedMotion());
  const hold = useRef(null);
  const wasHeld = useRef(false);
  const last = SLIDES.length - 1;

  const go = useCallback(i => {
    setEnded(false);
    setIndex(Math.min(Math.max(i, 0), last));
  }, [last]);
  const next = useCallback(() => {
    if (index < last) go(index + 1);
    else if (start.demo) go(0);
    else setEnded(true);
  }, [index, last, go, start.demo]);
  const prev = useCallback(() => go(index - 1), [index, go]);

  // the page itself doesn't scroll in story mode
  useEffect(() => {
    document.documentElement.classList.add('story-on');
    return () => document.documentElement.classList.remove('story-on');
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.target.closest?.('a, button') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ') { e.preventDefault(); setPaused(p => !p); }
      else if (e.key === 'Escape') onClose();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [next, prev, onClose]);

  // tap the left third to go back, anywhere else to go on; hold to pause
  const down = e => {
    if (e.target.closest('a, button')) return;
    wasHeld.current = false;
    clearTimeout(hold.current);
    hold.current = setTimeout(() => { wasHeld.current = true; setHeld(true); }, 220);
  };
  const up = e => {
    clearTimeout(hold.current);
    setHeld(false);
    if (e.target.closest('a, button') || wasHeld.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width / 3) prev(); else next();
  };
  const cancel = () => { clearTimeout(hold.current); setHeld(false); };
  useEffect(() => () => clearTimeout(hold.current), []);

  const stopped = paused || held || ended || !auto;
  const s = SLIDES[index];

  return (
    <div className={'wr story' + (stopped ? ' paused' : '') + (auto ? '' : ' still')} style={vars(s)}>
      <span className="story-blob b1" aria-hidden="true" />
      <span className="story-blob b2" aria-hidden="true" />
      <button type="button" className="nav prev" onClick={prev} disabled={index === 0} aria-label="Previous slide">‹</button>
      <div className="story-box" role="region" aria-roledescription="story" aria-label={`Hira's ${YEAR} Wrapped`}>
        <div className="bars" aria-hidden="true">
          {SLIDES.map((sl, i) => (
            <span key={sl.id} className={i < index ? 'done' : i === index ? 'now' : ''}>
              {i === index && <i key={index} style={{ '--dur': `${SLIDE_MS}ms` }} onAnimationEnd={next} />}
            </span>
          ))}
        </div>
        <div className="story-top">
          <Mark />
          <span className="story-btns">
            <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'} aria-pressed={paused} disabled={!auto}>
              {paused ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>}
            </button>
            <button type="button" onClick={onClose} aria-label="Close story">
              <svg className="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </span>
        </div>
        <div className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={cancel} onPointerLeave={cancel}>
          {SLIDES.map((sl, i) => (
            <section
              key={sl.id}
              className={`slide s-${sl.id}` + (i === index ? ' active in' : i < index ? ' past' : '')}
              style={vars(sl)}
              aria-label={`${sl.name}, ${i + 1} of ${SLIDES.length}`}
              aria-hidden={i !== index}
              inert={i !== index}
            >
              <sl.Body story onShare={onShare} onReplay={() => go(0)} />
            </section>
          ))}
        </div>
        <p className="sr" aria-live="polite">{s.name}, slide {index + 1} of {SLIDES.length}</p>
      </div>
      <button type="button" className="nav next" onClick={next} disabled={index === last && !start.demo} aria-label="Next slide">›</button>
    </div>
  );
}
