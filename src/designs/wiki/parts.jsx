import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { PREVIEWS, REFS, refNo, SITE } from './data/wiki.jsx';

// Is the page in its phone layout? (sections collapse, no side columns)
export const MobileCtx = createContext(false);

// A link with a page preview. Internal targets are anchors in the article,
// outside ones open the real encyclopedia in a new tab.
export function WLink({ to, children }) {
  const p = PREVIEWS[to];
  const ext = /^https?:/.test(p.to);
  return (
    <a className="wl" href={p.to} data-pv={to} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children || p.title}
    </a>
  );
}

// A red link: a page that doesn't exist (yet).
export const RedLink = ({ children }) => (
  <a className="wl red" href="#" title={`${children} (page does not exist)`} onClick={e => e.preventDefault()}>{children}</a>
);

// Citation: [n], jumps to the reference and previews it on hover.
export function Ref({ id }) {
  const n = refNo(id);
  return <sup className="ref"><a href={`#cite_note-${n}`} data-ref={n}>[{n}]</a></sup>;
}

export function RefList() {
  const back = n => e => {
    e.preventDefault();
    const first = document.querySelector(`[data-ref="${n}"]`);
    first?.scrollIntoView({ block: 'center' });
    first?.focus();
  };
  return (
    <ol className="refs">
      {REFS.map((r, i) => (
        <li key={r.id} id={`cite_note-${i + 1}`}>
          <a className="ref-back" href="#" onClick={back(i + 1)} aria-label="Jump up to the citation">^</a>{' '}
          <span className="ref-text">{r.text}</span>
        </li>
      ))}
    </ol>
  );
}

// h2 section. On phones it collapses, like the mobile site.
export function Section({ id, title, children, open: startOpen = false }) {
  const mobile = useContext(MobileCtx);
  const [open, setOpen] = useState(startOpen);
  const ref = useRef(null);
  // a link or search result pointing into a collapsed section opens it
  useEffect(() => {
    if (!mobile) return;
    const on = () => {
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target || !ref.current?.contains(target)) return;
      setOpen(true);
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    };
    on();
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, [mobile]);
  const shown = !mobile || open;
  return (
    <section ref={ref} className={'sec' + (shown ? ' open' : '')} aria-labelledby={id}>
      <h2 id={id}>
        {mobile
          ? <button type="button" className="sec-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <Chevron />{title}
            </button>
          : title}
      </h2>
      <div className="sec-body" hidden={!shown}>{children}</div>
    </section>
  );
}

export const H3 = ({ id, children }) => <h3 id={id}>{children}</h3>;

// Our own mark: a globe of meridians around a serif H. Not the encyclopedia's puzzle globe.
export function Logo({ compact }) {
  return (
    <a className={'logo' + (compact ? ' compact' : '')} href="?" aria-label={`${SITE.name}, ${SITE.tagline}`}>
      <svg className="logo-mark" viewBox="0 0 50 50" aria-hidden="true">
        <defs>
          <radialGradient id="lg" cx="38%" cy="32%" r="70%">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.7" stopColor="#d9dde3" />
            <stop offset="1" stopColor="#9aa1ab" />
          </radialGradient>
        </defs>
        <circle cx="25" cy="25" r="23" fill="url(#lg)" />
        <g fill="none" stroke="#72777d" strokeWidth="0.9" opacity="0.75">
          <ellipse cx="25" cy="25" rx="10" ry="23" />
          <ellipse cx="25" cy="25" rx="18" ry="23" />
          <path d="M3 18h44M2 25h46M3 32h44" />
        </g>
        <text x="25" y="33" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="24" fill="#202122">H</text>
      </svg>
      {!compact && (
        <span className="logo-words">
          <span className="logo-name">{SITE.name}</span>
          <span className="logo-tag">{SITE.tagline}</span>
        </span>
      )}
    </a>
  );
}

// Small flat pictures for page previews and thumbnails.
const ART = {
  eeg: ['#e8f0ff', <g key="a" fill="none" stroke="#3366cc" strokeWidth="2.2" strokeLinejoin="round"><path d="M6 22l8 0 4-10 5 20 5-16 4 8 6-4 6 2 8 0 4-6 6 12 4-6h8" /><path d="M6 44l10 0 3-5 5 9 6-12 4 6 7 0 5-7 5 9 4-3 9 0" opacity=".55" /></g>],
  quest: ['#f3ecff', <g key="a"><circle cx="40" cy="32" r="18" fill="#7a4cff" /><circle cx="40" cy="32" r="9" fill="#f3ecff" /><path d="M46 38l10 10" stroke="#7a4cff" strokeWidth="6" strokeLinecap="round" /></g>],
  nust: ['#eef6ee', <g key="a" fill="#2f6f3e"><path d="M18 26l22-12 22 12z" /><rect x="20" y="28" width="5" height="20" /><rect x="30" y="28" width="5" height="20" /><rect x="45" y="28" width="5" height="20" /><rect x="55" y="28" width="5" height="20" /><rect x="16" y="49" width="48" height="4" /></g>],
  ocr: ['#fff6e5', <g key="a"><rect x="24" y="10" width="32" height="42" rx="2" fill="#fff" stroke="#c28a00" strokeWidth="2" /><path d="M30 20h20M30 27h20M30 34h14M30 41h18" stroke="#c28a00" strokeWidth="2.4" /><path d="M14 30h52" stroke="#d73333" strokeWidth="1.6" strokeDasharray="3 2" /></g>],
  vote: ['#e6f6f4', <g key="a" fill="#14866d"><rect x="16" y="34" width="10" height="16" rx="1" /><rect x="30" y="22" width="10" height="28" rx="1" /><rect x="44" y="28" width="10" height="22" rx="1" /><path d="M58 18l5 -6 5 6z" /></g>],
  voice: ['#fdeef2', <g key="a"><rect x="33" y="12" width="14" height="24" rx="7" fill="#d1336b" /><path d="M26 30a14 14 0 0 0 28 0M40 44v8M32 52h16" fill="none" stroke="#d1336b" strokeWidth="2.6" strokeLinecap="round" /></g>],
  paper: ['#fff1e6', <g key="a"><path d="M12 42l28-26 8 16z" fill="#f08c3c" /><path d="M40 16l28 26-20-10z" fill="#ffb27a" /><path d="M12 42l36-10 20 10z" fill="#e06a1a" /></g>],
  city: ['#eaf3fb', <g key="a"><path d="M0 40l18-18 14 12 14-16 20 22H0z" fill="#9cc3a0" /><rect x="0" y="40" width="80" height="24" fill="#cfe0ee" /><path d="M24 40v-10h4v10M50 40V24l6-6 6 6v16" fill="#6b8fb3" /></g>],
  docs: ['#f1f3f6', <g key="a"><rect x="20" y="18" width="30" height="36" rx="2" fill="#c8ccd1" /><rect x="26" y="12" width="30" height="36" rx="2" fill="#fff" stroke="#72777d" strokeWidth="1.6" /><path d="M31 21h20M31 27h20M31 33h12" stroke="#3366cc" strokeWidth="2.2" /></g>],
};
export function Art({ name, className }) {
  const [bg, g] = ART[name] || ART.docs;
  return (
    <svg className={className} viewBox="0 0 80 64" style={{ background: bg }} aria-hidden="true">
      <rect width="80" height="64" fill={bg} />
      {g}
    </svg>
  );
}

export const Chevron = () => (
  <svg className="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);

// 20px stroke icons for the header and tabs
const P = {
  menu: 'M3 5h14M3 10h14M3 15h14',
  search: 'M8.5 3.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM12.2 12.2L17 17',
  lang: 'M10 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zM2.5 10h15M10 2.5c2.2 2.2 3 4.6 3 7.5s-.8 5.3-3 7.5c-2.2-2.2-3-4.6-3-7.5s.8-5.3 3-7.5z',
  star: 'M10 2.8l2.2 4.6 5 .6-3.7 3.5 1 5-4.5-2.5-4.5 2.5 1-5L2.8 8l5-.6z',
  edit: 'M3.5 16.5l1-4L13 4a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2l-8.5 8.5zM11.5 5.5l3 3',
  user: 'M10 3a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 10 3zM3.5 17c.6-3.2 3.2-5 6.5-5s5.9 1.8 6.5 5',
  dots: 'M4 10h.01M10 10h.01M16 10h.01',
  close: 'M5 5l10 10M15 5L5 15',
  sun: 'M10 6.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4',
  history: 'M3 10a7 7 0 1 0 2-5M3 3v3.5h3.5M10 6v4.5l3 2',
  talk: 'M3 4h14v9H8l-4 3.5V13H3z',
  book: 'M3 4.5c2.5-1 5-1 7 .5 2-1.5 4.5-1.5 7-.5V16c-2.5-1-5-1-7 .5-2-1.5-4.5-1.5-7-.5zM10 5v11.5',
  board: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',
  shuffle: 'M3 6h3c4 0 5 8 9 8h2M14.5 11.5L17 14l-2.5 2.5M3 14h3c1.4 0 2.4-1 3.2-2.3M11 6.3C11.7 6.1 12.4 6 13 6h4M14.5 3.5L17 6l-2.5 2.5',
};
export const Icon = ({ name, label }) => (
  <svg className="ic" viewBox="0 0 20 20" aria-hidden={label ? undefined : 'true'} role={label ? 'img' : undefined} aria-label={label}>
    <path d={P[name]} fill="none" stroke="currentColor" strokeWidth={name === 'dots' ? 3 : 1.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
