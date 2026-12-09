import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE, TITLE, EDITED, GITHUB, SECTIONS, PREVIEWS, REFS, projects, toolGroups } from './data/wiki.jsx';
import { MobileCtx, Logo, Icon, Art, Chevron } from './parts.jsx';
import Article from './Article.jsx';
import Talk from './Talk.jsx';
import History from './History.jsx';
import { TALK_TOC } from './Talk.jsx';

// Hira's portfolio as an encyclopedia article (desktop skin with sidebars;
// on phones, the mobile skin with collapsing sections).
// URL: ?page=talk | ?page=history, ?demo (plays previews, dark mode and sorting by itself).

const PAGES = ['article', 'talk', 'history'];
const params = () => new URLSearchParams(location.search);
const pageFromUrl = () => (PAGES.includes(params().get('page')) ? params().get('page') : 'article');
const DEMO = params().has('demo');

const MOBILE_Q = '(max-width: 720px)';
const useMedia = q => {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
};

// Programming "languages" for the language button: the ones in the portfolio
const LANGS = [
  ['English', 'en', true],
  ['Python', 'py'],
  ['JavaScript', 'js'],
  ['Dart', 'dart'],
  ['Java', 'java'],
];

export default function Wiki() {
  const [page, setPage] = useState(pageFromUrl);
  const [color, setColor] = useState('light');      // light | dark | auto
  const [size, setSize] = useState('standard');     // small | standard | large
  const [appearOpen, setAppearOpen] = useState(true); // pinned panel shown (wide screens)
  const [toast, setToast] = useState('');
  const [preview, setPreview] = useState(null);     // { kind: 'page' | 'ref', key, x, y, below }
  const mobile = useMedia(MOBILE_Q);
  const wide = useMedia('(min-width: 1200px)');
  const prefersDark = useMedia('(prefers-color-scheme: dark)');
  const dark = color === 'dark' || (color === 'auto' && prefersDark);
  const rootRef = useRef(null);

  // pages are client-side, with real URLs (back/forward work)
  const go = useCallback((p, hash = '') => {
    const q = p === 'article' ? '' : `?page=${p}`;
    history.pushState(null, '', (q || location.pathname) + hash);
    setPage(p);
    // let collapsed sections (phone layout) open for the target
    if (hash) setTimeout(() => dispatchEvent(new HashChangeEvent('hashchange')), 0);
    setPreview(null);
    if (!hash) window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    const on = () => setPage(pageFromUrl());
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);

  useEffect(() => {
    document.title = `${{ article: TITLE, talk: 'Talk:' + TITLE, history: TITLE + ': Revision history' }[page]} · ${SITE.name} · Hira Designs`;
  }, [page]);
  useEffect(() => {
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101418' : '#f8f9fa');
  }, [dark]);

  const say = useCallback(msg => setToast(msg), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // ---- page previews (hover a link or a citation) ----
  const timers = useRef({});
  const showFor = useCallback(el => {
    const r = el.getBoundingClientRect();
    const key = el.dataset.pv || el.dataset.ref;
    const kind = el.dataset.pv ? 'page' : 'ref';
    const w = kind === 'page' ? 320 : 300;
    const x = Math.max(8, Math.min(r.left + scrollX - 12, document.documentElement.clientWidth - w - 8));
    const below = r.top < 360 || kind === 'ref';
    setPreview({ kind, key, x, y: below ? r.bottom + scrollY + 6 : r.top + scrollY - 6, below, w });
  }, []);
  const hide = useCallback(() => setPreview(null), []);
  useEffect(() => {
    if (mobile || DEMO) return;
    const root = rootRef.current;
    const over = e => {
      const el = e.target.closest?.('[data-pv], [data-ref]');
      if (e.target.closest?.('.preview')) { clearTimeout(timers.current.hide); return; }
      if (!el) return;
      clearTimeout(timers.current.hide);
      clearTimeout(timers.current.show);
      timers.current.show = setTimeout(() => showFor(el), 380);
    };
    const out = e => {
      if (!e.target.closest?.('[data-pv], [data-ref], .preview')) return;
      clearTimeout(timers.current.show);
      timers.current.hide = setTimeout(hide, 260);
    };
    const focus = e => { if (e.target.matches?.('[data-pv], [data-ref]')) showFor(e.target); };
    const blur = e => { if (e.target.matches?.('[data-pv], [data-ref]')) hide(); };
    const key = e => { if (e.key === 'Escape') hide(); };
    root.addEventListener('mouseover', over);
    root.addEventListener('mouseout', out);
    root.addEventListener('focusin', focus);
    root.addEventListener('focusout', blur);
    addEventListener('keydown', key);
    return () => {
      root.removeEventListener('mouseover', over);
      root.removeEventListener('mouseout', out);
      root.removeEventListener('focusin', focus);
      root.removeEventListener('focusout', blur);
      removeEventListener('keydown', key);
      clearTimeout(timers.current.show);
      clearTimeout(timers.current.hide);
    };
  }, [mobile, showFor, hide]);

  // ---- demo: a cursor that hovers links, cites, switches to dark and sorts the table ----
  const [cursor, setCursor] = useState(null);
  useEffect(() => {
    if (!DEMO || mobile || page !== 'article') return;
    let alive = true;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const at = sel => document.querySelector(sel);
    const moveTo = async (el, ms = 900) => {
      if (!el || !alive) return;
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      await wait(r.top < 0 || r.bottom > innerHeight ? 500 : 0);
      const r2 = el.getBoundingClientRect();
      setCursor({ x: r2.left + scrollX + Math.min(r2.width * 0.4, 30), y: r2.top + scrollY + r2.height * 0.6, ms, down: false });
      await wait(ms + 80);
    };
    const click = async el => {
      setCursor(c => c && { ...c, down: true });
      await wait(160);
      if (alive) el?.click();
      setCursor(c => c && { ...c, down: false });
    };
    const hover = async (sel, hold = 2600) => {
      const el = at(sel);
      await moveTo(el);
      if (!alive || !el) return;
      showFor(el);
      await wait(hold);
      setPreview(null);
      await wait(300);
    };
    (async () => {
      setCursor({ x: 700, y: 60, ms: 0, down: false });
      await wait(900);
      while (alive) {
        await hover('.article p [data-pv="PANDA"]');
        await hover('.article p sup [data-ref="1"]', 2200);
        await hover('.infobox [data-pv="Quest"]');
        await moveTo(at('[data-appear="color-dark"]'));
        await click(at('[data-appear="color-dark"]'));
        await wait(900);
        await hover('.article p [data-pv="Islamabad"]', 2400);
        await moveTo(at('[data-appear="size-large"]'));
        await click(at('[data-appear="size-large"]'));
        await wait(1600);
        await moveTo(at('[data-appear="size-standard"]'));
        await click(at('[data-appear="size-standard"]'));
        await wait(500);
        await moveTo(at('[data-appear="color-light"]'));
        await click(at('[data-appear="color-light"]'));
        await wait(900);
        const year = at('.wikitable.sortable thead th:nth-child(2) button');
        await moveTo(year, 1200);
        await click(year);
        await wait(1400);
        await click(year);
        await wait(1400);
        const proj = at('.wikitable.sortable thead th:nth-child(1) button');
        await moveTo(proj, 700);
        await click(proj);
        await wait(1400);
        await moveTo(at('.wk-head .logo'), 1400);
        await wait(800);
      }
    })();
    return () => { alive = false; setCursor(null); setPreview(null); };
  }, [mobile, page, showFor]);

  const appearance = <Appearance color={color} setColor={setColor} size={size} setSize={setSize} />;

  return (
    <MobileCtx.Provider value={mobile}>
      <div ref={rootRef} className={`wk ${mobile ? 'is-mobile' : 'is-desktop'}`} data-theme={dark ? 'dark' : 'light'} data-size={size} data-page={page}>
        <a className="skip" href="#content">Jump to content</a>
        <Header mobile={mobile} go={go} say={say} appearance={wide && appearOpen ? null : appearance} color={color} setColor={setColor} />

        <div className={`wk-page${page === 'history' ? ' no-toc' : ''}${wide && appearOpen && !mobile ? ' has-tools' : ''}`}>
          {!mobile && page !== 'history' && <Toc page={page} />}

          <main id="content" className="wk-main">
            {mobile && <MobileTabs page={page} go={go} />}
            <div className="title-row">
              <h1>{page === 'talk' ? <><span className="ns">Talk:</span>{TITLE}</> : page === 'history' ? <>{TITLE}: Revision history</> : TITLE}</h1>
              {!mobile && <Languages say={say} />}
            </div>
            {mobile
              ? <MobileActions page={page} go={go} say={say} />
              : <Tabs page={page} go={go} say={say} />}
            {page === 'article' && <div className="tagline">From {SITE.name}, the free portfolio</div>}
            <div className="wk-body">
              {page === 'article' && <Article />}
              {page === 'talk' && <Talk />}
              {page === 'history' && <History />}
            </div>
            {mobile && (
              <button type="button" className="last-edited" onClick={() => go('history')}>
                <span>Last edited on {EDITED} by <b>Hira</b></span><Chevron />
              </button>
            )}
          </main>

          <Footer mobile={mobile} go={go} />

          {wide && appearOpen && !mobile && (
            <aside className="wk-tools" aria-label="Appearance">
              <div className="tools-head"><span>Appearance</span><button type="button" className="hide-btn" onClick={() => setAppearOpen(false)}>hide</button></div>
              {appearance}
            </aside>
          )}
        </div>

        {preview && <Preview p={preview} onEnter={() => clearTimeout(timers.current.hide)} onLeave={() => { timers.current.hide = setTimeout(hide, 260); }} />}
        {cursor && <div className={'demo-cursor' + (cursor.down ? ' down' : '')} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, transitionDuration: cursor.ms + 'ms' }} aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 2.5l14 10.2-6.3 1.1 3.6 6.8-2.9 1.5-3.6-6.9L5 19.6z" fill="#202122" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        </div>}
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </MobileCtx.Provider>
  );
}

// ---------------------------------------------------------------------------

function Header({ mobile, go, say, appearance, color, setColor }) {
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [appear, setAppear] = useState(false);
  const random = () => {
    const s = SECTIONS[Math.floor(Math.random() * (SECTIONS.length - 3))];
    setMenu(false);
    go('article', '#' + s.id);
    requestAnimationFrame(() => document.getElementById(s.id)?.scrollIntoView({ block: 'start' }));
  };
  const items = [
    ['book', 'Main page', () => { setMenu(false); go('article'); }],
    ['talk', 'Talk page', () => { setMenu(false); go('talk'); }],
    ['history', 'Revision history', () => { setMenu(false); go('history'); }],
    ['shuffle', 'Random section', random],
    ['board', 'All designs', null, '/'],
    ['user', 'Contact Hira', null, GITHUB],
  ];
  return (
    <header className="wk-head">
      <button type="button" className="icon-btn" aria-label="Main menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}><Icon name="menu" /></button>
      <Logo compact={false} />
      {(!mobile || searching) && <Search mobile={mobile} go={go} onClose={() => setSearching(false)} />}
      <div className="head-right">
        {mobile ? (
          <>
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearching(true)}><Icon name="search" /></button>
            <button type="button" className="icon-btn" aria-label="Log in" onClick={() => say('Accounts are closed. Hirapedia has exactly one editor.')}><Icon name="user" /></button>
          </>
        ) : (
          <>
            {appearance && (
              <div className="dd">
                <button type="button" className="icon-btn" aria-label="Appearance" aria-expanded={appear} onClick={() => setAppear(a => !a)}><Icon name="sun" /></button>
                {appear && <div className="dd-menu right appear-dd"><div className="dd-title">Appearance</div>{appearance}</div>}
              </div>
            )}
            <a className="hire" href={GITHUB} target="_blank" rel="noopener noreferrer">Hire me</a>
            <button type="button" className="text-btn" onClick={() => say('Accounts are closed. Hirapedia has exactly one editor.')}>Create account</button>
            <button type="button" className="text-btn" onClick={() => say('Only Hira can log in here.')}>Log in</button>
          </>
        )}
      </div>
      {menu && (
        <>
          <div className="scrim" onClick={() => setMenu(false)} />
          <nav className={mobile ? 'drawer' : 'dd-menu main-menu'} aria-label="Main menu">
            <div className="dd-title">Main menu</div>
            <ul>
              {items.map(([ic, label, fn, href]) => (
                <li key={label}>
                  {href
                    ? <a href={href} target="_blank" rel="noopener noreferrer"><Icon name={ic} />{label}</a>
                    : <button type="button" onClick={fn}><Icon name={ic} />{label}</button>}
                </li>
              ))}
              {mobile && (
                <li>
                  <button type="button" onClick={() => setColor(color === 'dark' ? 'light' : 'dark')} aria-pressed={color === 'dark'}>
                    <Icon name="sun" />Dark mode<span className={'switch' + (color === 'dark' ? ' on' : '')} aria-hidden="true" />
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}

// Type-ahead search over the article's sections, projects and pages.
function Search({ mobile, go, onClose }) {
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => { if (mobile) inputRef.current?.focus(); }, [mobile]);
  const index = useMemo(() => [
    { title: TITLE, desc: 'Software engineer', page: 'article', hash: '', img: 'docs' },
    { title: 'Talk:' + TITLE, desc: 'Talk page', page: 'talk', hash: '', img: 'docs' },
    { title: TITLE + ': Revision history', desc: 'Every edit, oldest 2020', page: 'history', hash: '', img: 'docs' },
    ...SECTIONS.flatMap(s => [s, ...(s.sub || [])]).map(s => ({ title: `${TITLE} § ${s.title}`, desc: 'Section', page: 'article', hash: '#' + s.id, img: 'docs' })),
    ...projects.map(p => ({ title: p.title, desc: p.field + (p.when !== '—' ? ', ' + p.when : ''), page: 'article', hash: '#Projects', img: PREVIEWS[{ PANDA: 'PANDA', 'Rate My Dost': 'RMD', 'Voice AI Agent': 'Voice' }[p.title]]?.img || 'docs' })),
    ...toolGroups.map(g => ({ title: g.label, desc: g.items.join(', '), page: 'article', hash: '#Quest', img: 'quest' })),
  ], []);
  const words = q.trim().toLowerCase();
  const hits = words ? index.filter(i => (i.title + ' ' + i.desc).toLowerCase().includes(words)).slice(0, 7) : [];
  const open = focus && words;
  const pick = h => {
    if (!h) return;
    setQ('');
    inputRef.current?.blur();
    onClose();
    go(h.page, h.hash);
    if (h.hash) requestAnimationFrame(() => document.getElementById(h.hash.slice(1))?.scrollIntoView({ block: 'start' }));
  };
  return (
    <form className={'search' + (mobile ? ' overlay' : '')} role="search" onSubmit={e => { e.preventDefault(); pick(hits[sel]); }}>
      <div className="search-box">
        <Icon name="search" />
        <input
          ref={inputRef}
          type="search"
          placeholder={`Search ${SITE.name}`}
          aria-label={`Search ${SITE.name}`}
          role="combobox"
          aria-expanded={!!open}
          aria-controls="search-list"
          aria-activedescendant={open && hits[sel] ? `sr-${sel}` : undefined}
          value={q}
          onChange={e => { setQ(e.target.value); setSel(0); setFocus(true); }}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, hits.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
            if (e.key === 'Escape') { setQ(''); onClose(); }
          }}
        />
        {mobile && <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}><Icon name="close" /></button>}
      </div>
      <button type="submit" className="btn search-go">Search</button>
      {open && (
        <ul className="suggest" id="search-list" role="listbox">
          {hits.map((h, i) => (
            <li key={h.title} id={`sr-${i}`} role="option" aria-selected={i === sel} className={i === sel ? 'sel' : ''} onMouseDown={e => { e.preventDefault(); pick(h); }} onMouseEnter={() => setSel(i)}>
              <Art name={h.img} className="suggest-img" />
              <span><b>{h.title}</b><small>{h.desc}</small></span>
            </li>
          ))}
          {!hits.length && <li className="none">No results for “{q}”. Try “PANDA” or “RAG”.</li>}
          <li className="suggest-foot"><Icon name="search" />Search for pages containing <b>{q}</b></li>
        </ul>
      )}
    </form>
  );
}

function Tabs({ page, go, say }) {
  const [tools, setTools] = useState(false);
  const tab = (p, label) => (
    <a href={p === 'article' ? '?' : `?page=${p}`} className={page === p || (p === 'article' && page === 'history') ? 'sel' : ''} aria-current={page === p ? 'page' : undefined}
      onClick={e => { e.preventDefault(); go(p); }}>{label}</a>
  );
  return (
    <div className="tabs">
      <nav className="tabs-left" aria-label="Namespaces">
        {tab('article', 'Article')}
        {tab('talk', 'Talk')}
      </nav>
      <nav className="tabs-right" aria-label="Views">
        <a href="?" className={page !== 'history' ? 'sel' : ''} onClick={e => { e.preventDefault(); go(page === 'history' ? 'article' : page); }}>Read</a>
        <a href="#" onClick={e => { e.preventDefault(); say('This page is protected: only Hira can edit it. Try the Talk page.'); }}>View source</a>
        <a href="?page=history" className={page === 'history' ? 'sel' : ''} onClick={e => { e.preventDefault(); go('history'); }}>View history</a>
        <div className="dd">
          <button type="button" className="tab-btn" aria-expanded={tools} onClick={() => setTools(t => !t)}>Tools <Chevron /></button>
          {tools && (
            <div className="dd-menu right">
              <div className="dd-title">Tools</div>
              <ul>
                <li><button type="button" onClick={() => { setTools(false); navigator.clipboard?.writeText(location.href).then(() => say('Permanent link copied.'), () => say(location.href)); }}>Copy permanent link</button></li>
                <li><button type="button" onClick={() => { setTools(false); print(); }}>Printable version</button></li>
                <li><button type="button" onClick={() => { setTools(false); say(`Cite as: Sajid, H. "${TITLE}". ${SITE.name}. ${EDITED}.`); }}>Cite this page</button></li>
                <li><a href="/" target="_blank" rel="noopener noreferrer">All designs ↗</a></li>
              </ul>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

function MobileTabs({ page, go }) {
  return (
    <nav className="m-tabs" aria-label="Namespaces">
      {[['article', 'Article'], ['talk', 'Talk']].map(([p, l]) => (
        <a key={p} href={p === 'article' ? '?' : `?page=${p}`} className={page === p || (p === 'article' && page === 'history') ? 'sel' : ''} onClick={e => { e.preventDefault(); go(p); }}>{l}</a>
      ))}
    </nav>
  );
}

function MobileActions({ page, go, say }) {
  return (
    <div className="m-actions">
      <button type="button" className="icon-btn" aria-label="Language" onClick={() => say('Also available in: ' + LANGS.slice(1).map(l => l[0]).join(', '))}><Icon name="lang" /></button>
      <span className="spacer" />
      <button type="button" className="icon-btn" aria-label="Watch" onClick={() => say('Added to your watchlist. You will be notified of new projects.')}><Icon name="star" /></button>
      <button type="button" className="icon-btn" aria-label="History" aria-pressed={page === 'history'} onClick={() => go(page === 'history' ? 'article' : 'history')}><Icon name="history" /></button>
      <button type="button" className="icon-btn" aria-label="Edit" onClick={() => say('This page is protected: only Hira can edit it.')}><Icon name="edit" /></button>
    </div>
  );
}

function Languages({ say }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="dd">
      <button type="button" className="lang-btn" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <Icon name="lang" /> {LANGS.length - 1} languages <Chevron />
      </button>
      {open && (
        <div className="dd-menu right langs">
          <div className="dd-title">Languages she speaks</div>
          <ul>
            {LANGS.map(([name, code, cur]) => (
              <li key={code}><button type="button" onClick={() => { setOpen(false); if (!cur) say(`${name} edition: see § Projects.`); }} className={cur ? 'cur' : ''}>{name}{cur && <small> (this one)</small>}</button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Appearance({ color, setColor, size, setSize }) {
  const group = (name, label, value, set, opts) => (
    <fieldset className="appear">
      <legend>{label}</legend>
      {opts.map(([v, l]) => (
        <label key={v}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => set(v)} data-appear={`${name}-${v}`} />
          {l}
        </label>
      ))}
    </fieldset>
  );
  return (
    <div className="appear-panel">
      {group('size', 'Text', size, setSize, [['small', 'Small'], ['standard', 'Standard'], ['large', 'Large']])}
      {group('color', 'Color (beta)', color, setColor, [['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']])}
    </div>
  );
}

// Contents sidebar with the section you're reading highlighted.
function Toc({ page }) {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState('');
  const [closed, setClosed] = useState({});
  const items = page === 'talk' ? TALK_TOC : SECTIONS;
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const hs = [...document.querySelectorAll('.wk-body h2[id], .wk-body h3[id]')];
        let cur = '';
        for (const h of hs) if (h.getBoundingClientRect().top < 140) cur = h.id;
        setActive(cur);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [page]);
  if (hidden) {
    return (
      <div className="wk-toc collapsed">
        <button type="button" className="icon-btn" aria-label="Show contents" onClick={() => setHidden(false)}><Icon name="menu" /></button>
      </div>
    );
  }
  return (
    <nav className="wk-toc" aria-label="Contents">
      <div className="toc-inner">
        <div className="tools-head"><span>Contents</span><button type="button" className="hide-btn" onClick={() => setHidden(true)}>hide</button></div>
        <ul>
          <li className={!active ? 'active' : ''}><a href="#" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }}>(Top)</a></li>
          {items.map(s => {
            const subActive = s.sub?.some(t => t.id === active);
            return (
              <li key={s.id} className={active === s.id || subActive ? 'active' : ''}>
                {s.sub && (
                  <button type="button" className={'toc-tog' + (closed[s.id] ? '' : ' open')} aria-label={`Toggle ${s.title} subsection`} aria-expanded={!closed[s.id]} onClick={() => setClosed(c => ({ ...c, [s.id]: !c[s.id] }))}><Chevron /></button>
                )}
                <a href={'#' + s.id}>{s.title}</a>
                {s.sub && !closed[s.id] && (
                  <ul>{s.sub.map(t => <li key={t.id} className={active === t.id ? 'active' : ''}><a href={'#' + t.id}>{t.title}</a></li>)}</ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

function Preview({ p, onEnter, onLeave }) {
  const style = { left: p.x, top: p.y, width: p.w };
  if (p.kind === 'ref') {
    const r = REFS[Number(p.key) - 1];
    return (
      <div className={'preview ref-pv' + (p.below ? ' below' : ' above')} style={style} onMouseEnter={onEnter} onMouseLeave={onLeave} role="tooltip">
        <div className="pv-label">Reference [{p.key}]</div>
        <div className="pv-ref">{r?.text}</div>
      </div>
    );
  }
  const d = PREVIEWS[p.key];
  return (
    <div className={'preview' + (p.below ? ' below' : ' above')} style={style} onMouseEnter={onEnter} onMouseLeave={onLeave} role="tooltip">
      <Art name={d.img} className="pv-img" />
      <div className="pv-text">
        <b className="pv-title">{d.title}</b>
        <small className="pv-desc">{d.desc}</small>
        <p>{d.text}</p>
      </div>
    </div>
  );
}

function Footer({ mobile, go }) {
  return (
    <footer className="wk-foot">
      {!mobile && <p>This page was last edited on {EDITED}.</p>}
      <p>Text is available under the <a href="#" onClick={e => e.preventDefault()}>Hire-Me License</a>; additional terms may apply. {SITE.name} is a portfolio design by Hira Sajid and is not affiliated with the Wikimedia Foundation.</p>
      <ul className="foot-links">
        <li><a href="?" onClick={e => { e.preventDefault(); go('article'); }}>About {SITE.name}</a></li>
        <li><a href={GITHUB} target="_blank" rel="noopener noreferrer">Contact</a></li>
        <li><a href="/" target="_blank" rel="noopener noreferrer">Hira Designs</a></li>
        <li><a href="?page=history" onClick={e => { e.preventDefault(); go('history'); }}>Revision history</a></li>
      </ul>
      <div className="foot-marks"><Logo compact /><span className="pw">Powered by<br /><b>paper &amp; glue</b></span></div>
    </footer>
  );
}

