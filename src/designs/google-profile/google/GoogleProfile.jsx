import { useCallback, useEffect, useRef, useState } from 'react';
import portrait from '../assets/hira.jpg.jpg';
import gradPhoto from '../assets/hira-grad.jpeg';
import { aboutData, projectsData, experienceData, researchData, certificationsData, volunteeringData, hobbySitesData } from '../data/portfolioData';
import { findEgg, suggestions } from './eggs';
import { track } from '../analytics/posthog';

const GITHUB = 'https://github.com/hsajid-cs';
const DEFAULT_QUERY = 'hira sajid';

// Education lives inside experienceData; find it by title (see .claude/portfolio-content/decisions.md).
const degree = experienceData.entries.find(e => /computer science/i.test(e.title));
const [quest, zoomiez] = experienceData.entries.filter(e => e !== degree);
const intro = aboutData.entries[0].body;
const panda = researchData.entries[0];
const [crafts, designs] = hobbySitesData.entries;
const ext = { target: '_blank', rel: 'noopener noreferrer' };

// Accent colour per project card (dot + top stripe).
const projectAccent = {
  'Voice AI Agent': ['#ff8fb8', '#5a1631'],
  'PANDA': ['#9d8cff', '#1d1450'],
  'Rate My Dost': ['#ffc94d', '#4a3400'],
  'AgriTech Lens': ['#6fd4a0', '#0b3a22'],
  'MoodWave': ['#7ab8ff', '#0c2c52'],
  'Pact AI': ['#ff9f7a', '#4d1d0b'],
  'Satiate': ['#d29cff', '#3c1155'],
};
const accentOf = title => projectAccent[title] || ['#8ab4f8', '#10264f'];

const yearOf = meta => (meta.match(/\d{4}(\s*–\s*\w+)?/) || [''])[0];
const sentences = text => text.split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean);

// Photos for the collage and the full-screen viewer.
const photos = [
  { src: portrait, alt: 'Hira Sajid smiling', pos: '50% 25%',
    source: 'Wikipedia', fav: 'W', title: 'Hira Sajid - Wikipedia', visit: '#about' },
  { src: gradPhoto, alt: 'Hira at her NUST graduation in a cap and gown, holding sunflowers', pos: '50% 22%',
    source: "hira's camera roll", fav: '♡', title: 'Graduation day: BS Computer Science at NUST (and a lot of sunflowers)', visit: '#work' },
];

const peopleAlsoAsk = [
  { q: 'What does Hira Sajid do?', a: `She's a ${quest.title} at Quest, building AI workflows, RAG features, API integrations and deployed services.` },
  { q: 'Where did Hira Sajid study?', a: `${degree.title} at NUST, Islamabad, with a ${degree.gpa} GPA and a class rank of ${degree.classRank}.` },
  { q: 'What is PANDA?', a: panda.body },
  { q: 'Is Hira Sajid open to new projects?', a: "Always happy to hear about one. GitHub is the quickest way to find her." },
];

const infoRows = [
  ['Works at', <><a href="#work">Quest</a> ({quest.meta.split('·')[1].trim()})</>],
  ['Education', <><a href="#work">NUST</a>, BS Computer Science</>],
  ['Previously', <><a href="#work">Zoomiez.io</a>, AI Intern (2025)</>],
  ['Research', <a href="#research">PANDA: EEG-based infant pain detection</a>],
  ['Certifications', certificationsData.entries.map(c => c.title).join(', ')],
  ['Based in', 'Islamabad, Pakistan'],
  ['Hobbies', <>Event decor, <a href={crafts.link} {...ext}>paper & glue crafts</a>, <a href={designs.link} {...ext}>design</a></>],
];

const tabs = [['all', 'All'], ['projects', 'Projects'], ['work', 'Work'], ['research', 'Research'], ['images', 'Images'], ['more', 'More']];

/* ---------- icons ---------- */
const I = {
  search: <path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z" />,
  close: <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />,
  mic: <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V22h2v-3.1a7 7 0 0 0 6-6.9h-1.7z" />,
  lens: <path d="M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 5h3V3H5a2 2 0 0 0-2 2v3h2V5zm0 14v-3H3v3a2 2 0 0 0 2 2h3v-2H5zm14 0h-3v2h3a2 2 0 0 0 2-2v-3h-2v3zm0-16h-3v2h3v3h2V5a2 2 0 0 0-2-2z" />,
  share: <path d="M18 16a3 3 0 0 0-2 .8l-7.1-4.1a3 3 0 0 0 0-1.4L16 7.2A3 3 0 1 0 15 5a3 3 0 0 0 .1.7L8 9.8a3 3 0 1 0 0 4.4l7.1 4.1a3 3 0 1 0 2.9-2.3z" />,
  apps: <path d="M6 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0-6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm4-8a2 2 0 1 0 4 0 2 2 0 0 0-4 0zm-4 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  down: <path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z" />,
  right: <path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z" />,
  dots: <path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />,
  image: <path d="M19 5v14H5V5h14m0-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-4.9 8.9-3 3.9L9 13.1 6 17h12l-3.9-5.1z" />,
  github: <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />,
  bookmark: <path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2zm0 15-5-2.2L7 18V5h10v13z" />,
  bookmarkOn: <path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z" />,
  cap: <path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z" />,
  work: <path d="M20 7h-4V5l-2-2h-4L8 5v2H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zm-6 0h-4V5h4v2z" />,
  link: <path d="M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8v2zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z" />,
};
const Icon = ({ name, size = 24 }) => <svg className="ic" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{I[name]}</svg>;

/* ---------- small pieces ---------- */
function Logo() {
  return <a className="g-logo" href="#top" aria-label="Back to top">
    {['H', 'i', 'r', 'a'].map((c, i) => <span key={i} className={'l' + i}>{c}</span>)}
    <span className="l-spark" aria-hidden="true">✦</span>
  </a>;
}

function Bubble({ label, children, expandable, extra }) {
  const [open, setOpen] = useState(false);
  return <div className={'bubble' + (open ? ' open' : '')}>
    <div className="bubble-head">
      <span>{label}</span>
      {expandable && <button type="button" className="icon-btn sm" aria-expanded={open} aria-label={(open ? 'Collapse ' : 'Expand ') + label} onClick={() => setOpen(o => !o)}><Icon name="down" size={20} /></button>}
    </div>
    {children}
    {expandable && open && <div className="bubble-extra">{extra}</div>}
  </div>;
}

function ProjectCarousel({ onPick, picked }) {
  const track = useRef(null);
  const [atEnd, setAtEnd] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  }, []);
  useEffect(() => {
    const observer = new ResizeObserver(update);
    observer.observe(track.current);
    update();
    return () => observer.disconnect();
  }, [update]);
  const scroll = dir => track.current.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' });

  return <div className="carousel">
    {!atStart && <button type="button" className="car-arrow left" aria-label="Previous projects" onClick={() => scroll(-1)}><Icon name="right" /></button>}
    <div className="car-track" ref={track} onScroll={update}>
      {projectsData.entries.map(p => {
        const [accent, ink] = accentOf(p.title);
        const category = p.meta.split('·')[0].trim();
        return <button type="button" key={p.title}
          className={'pcard' + (picked === p.title ? ' picked' : '')} style={{ '--accent': accent }}
          aria-expanded={picked === p.title} onClick={() => onPick(p.title)}>
          <span className="pc-top">
            <span className="pc-dot" style={{ background: accent, color: ink }}>{p.title.charAt(0)}</span>
            <span className="pc-cat">{category}</span>
            <span className="pc-year">{yearOf(p.meta) || '2026'}</span>
          </span>
          <span className="pc-title">{p.title}</span>
          <span className="pc-body">{p.body}</span>
          <span className="pc-tags">{p.tags?.slice(0, 4).map(t => <span key={t} className="chip">{t}</span>)}</span>
          <span className="pc-foot">{p.link ? 'Live site · details' : 'Details'} <Icon name="right" size={16} /></span>
        </button>;
      })}
    </div>
    {!atEnd && <button type="button" className="car-arrow" aria-label="More projects" onClick={() => scroll(1)}><Icon name="right" /></button>}
  </div>;
}

function ProjectDetail({ title, onClose }) {
  const p = projectsData.entries.find(e => e.title === title);
  if (!p) return null;
  return <div className="proj-detail" role="region" aria-label={p.title + ' details'}>
    <div className="pd-head">
      <div>
        <h3>{p.title}</h3>
        <p className="muted">{p.meta}</p>
      </div>
      <button type="button" className="icon-btn" aria-label="Close details" onClick={onClose}><Icon name="close" size={20} /></button>
    </div>
    <p>{p.body}</p>
    <div className="chips">{p.tags?.map(t => <span key={t} className="chip">{t}</span>)}</div>
    {p.link && <a className="pd-link" href={p.link} target="_blank" rel="noopener noreferrer">Visit site <Icon name="right" size={18} /></a>}
  </div>;
}

function Job({ job, logo, tone, expandAll }) {
  const [company, dates, place] = job.meta.split('·').map(s => s.trim());
  const points = job.highlights || sentences(job.body);
  const [open, setOpen] = useState(expandAll);
  const shown = open ? points : points.slice(0, 3);
  return <article className="job">
    <div className="job-rail" aria-hidden="true"><span className={'job-logo ' + tone}>{logo}</span></div>
    <div className="job-main">
      <h3>{job.title}</h3>
      <p className="job-meta"><b>{company}</b> · {dates}{place ? ' · ' + place : ''}</p>
      {job.highlights && <p className="job-summary">{job.body}</p>}
      <ul className="job-points">{shown.map(h => <li key={h}>{h}</li>)}</ul>
      {points.length > 3 && <button type="button" className="link-btn sm" onClick={() => setOpen(o => !o)}>
        {open ? 'Show less' : `Show ${points.length - 3} more`}
      </button>}
      {job.toolGroups && <div className="tool-groups">
        {job.toolGroups.map(g => <div key={g.label} className="tool-row">
          <span className="tool-label">{g.label}</span>
          <span className="chips">{g.items.map(t => <span key={t} className="chip">{t}</span>)}</span>
        </div>)}
      </div>}
    </div>
  </article>;
}

function WorkTimeline() {
  return <section id="work" className="work" aria-labelledby="work-h">
    <h2 id="work-h">Work experience</h2>
    <Job job={quest} logo="Q" tone="q" expandAll />
    <Job job={zoomiez} logo="Z" tone="z" expandAll />
    <article className="job">
      <div className="job-rail" aria-hidden="true"><span className="job-logo n"><Icon name="cap" size={22} /></span></div>
      <div className="job-main">
        <h3>{degree.title}</h3>
        <p className="job-meta"><b>NUST</b> · Islamabad</p>
        <div className="edu-stats">
          <span><b>{degree.gpa}</b> GPA</span>
          <span><b>{degree.classRank}</b> class rank</span>
        </div>
        <p className="job-summary">{degree.body}</p>
      </div>
    </article>
  </section>;
}

// Image preview like a search engine's image panel: docked on the right on desktop, full-screen sheet on phones.
function PhotoViewer({ index, setIndex, onClose, onToast }) {
  const [previousFocus] = useState(() => document.activeElement);
  const [saved, setSaved] = useState({});
  const [size, setSize] = useState({});
  const touchX = useRef(null);
  const panel = useRef(null);
  const photo = photos[index];
  const go = d => setIndex(i => (i + d + photos.length) % photos.length);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab' && window.matchMedia('(max-width: 760px)').matches) {
        const controls = [...panel.current.querySelectorAll('button, a[href]')].filter(el => el.getClientRects().length);
        const first = controls[0], last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    // Phones get a full-screen sheet, so stop the page scrolling behind it.
    const phone = window.matchMedia('(max-width: 760px)').matches;
    const prev = document.body.style.overflow;
    if (phone) document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); };
  }, []);

  const visit = () => {
    onClose();
    setTimeout(() => document.querySelector(photo.visit)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return <div className="viewer" role="dialog" aria-label={'Image preview: ' + photo.title}>
    <div className="v-panel" ref={panel}>
      <div className="v-head">
        <span className="v-fav" aria-hidden="true">{photo.fav}</span>
        <span className="v-src">{photo.source}</span>
        <button type="button" className="icon-btn v-btn hide-sm" aria-label="Previous image" onClick={() => go(-1)}><span className="flip"><Icon name="right" /></span></button>
        <button type="button" className="icon-btn v-btn hide-sm" aria-label="Next image" onClick={() => go(1)}><Icon name="right" /></button>
        <button type="button" className="icon-btn v-btn" aria-label="More options" onClick={() => onToast('options: none. vibes: many ♡')}><Icon name="dots" /></button>
        <button type="button" className="icon-btn v-btn" aria-label="Close preview" onClick={onClose} autoFocus><Icon name="close" /></button>
      </div>

      <div className="v-scroll">
        <div className="v-stage"
          onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={e => {
            const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}>
          <img key={photo.src} src={photo.src} alt={photo.alt}
            onLoad={e => { const { naturalWidth: w, naturalHeight: h } = e.currentTarget; setSize(v => ({ ...v, [index]: w + ' × ' + h })); }} />
          <button type="button" className="v-lens" aria-label="Search inside image" onClick={() => onToast('lens says: 100% hira ♡')}><Icon name="lens" size={22} /></button>
          {size[index] && <span className="v-size">{size[index]}</span>}
        </div>

        <div className="v-dots" aria-hidden="true">{photos.map((p, i) => <span key={p.src} className={i === index ? 'on' : ''} />)}</div>

        <div className="v-title-row">
          <p className="v-title">{photo.title}</p>
          <button type="button" className="v-visit" onClick={visit}>Visit <Icon name="right" size={18} /></button>
        </div>

        <div className="v-actions">
          <button type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(window.location.href); onToast('link copied ♡'); }
            catch { onToast('Could not copy the link. Copy it from the address bar.'); }
          }}>
            <Icon name="share" size={18} /> Share
          </button>
          <button type="button" aria-pressed={!!saved[index]} onClick={() => {
            onToast(saved[index] ? 'removed from saved' : 'saved ♡');
            setSaved(v => ({ ...v, [index]: !v[index] }));
          }}>
            <Icon name={saved[index] ? 'bookmarkOn' : 'bookmark'} size={18} /> {saved[index] ? 'Saved' : 'Save'}
          </button>
        </div>

        <p className="v-more">More images of hira</p>
        <div className="v-thumbs">
          {photos.map((p, i) => <button type="button" key={p.src} className={i === index ? 'cur' : ''} aria-label={'Show ' + p.title} onClick={() => setIndex(i)}>
            <img src={p.src} alt="" style={{ objectPosition: p.pos }} />
          </button>)}
        </div>
      </div>
    </div>
  </div>;
}

function Result({ site, crumb, href, title, icon, children, thumb, extra }) {
  const external = href?.startsWith('http');
  return <div className="result">
    <div className="r-main">
      <div className="r-source">
        <span className="r-fav">{icon}</span>
        <span className="r-site-wrap">
          <span className="r-site">{site}</span>
          <span className="r-crumb">{crumb}</span>
        </span>
        <span className="r-dots" aria-hidden="true"><Icon name="dots" size={18} /></span>
      </div>
      <a className="r-title" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{title}</a>
      <div className="r-snippet">{children}</div>
      {extra}
    </div>
    {thumb && <div className="r-thumb">{thumb}</div>}
  </div>;
}

function Wikiish({ onPhoto }) {
  const [more, setMore] = useState(false);
  return <Result site="Wikipedia" crumb="https://en.wikipedia.org › wiki › Hira_Sajid" href="#about" title="Hira Sajid"
    icon={<span className="fav-w">W</span>}
    thumb={<button type="button" className="thumb-btn" aria-label="Open photo" onClick={onPhoto}><img src={portrait} alt="" /></button>}>
    <p>
      Hira Sajid is <b>a Pakistani software engineer and machine learning tinkerer</b>. She currently works at Quest and
      studied computer science at NUST, where she researched EEG-based infant pain detection{more ? '. ' : ' ... '}
      {more ? intro.charAt(0).toUpperCase() + intro.slice(1) + ' ' : null}
      <button type="button" className="link-btn" onClick={() => setMore(m => !m)}>{more ? 'Show less' : 'Read more'}</button>
    </p>
  </Result>;
}

function PeopleAlsoAsk() {
  const [open, setOpen] = useState(-1);
  return <section className="paa" aria-labelledby="paa-h">
    <h2 id="paa-h">People also ask</h2>
    {peopleAlsoAsk.map((item, i) => <div key={item.q} className={'paa-item' + (open === i ? ' open' : '')}>
      <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
        <span>{item.q}</span>
        <span className="paa-chev"><Icon name="down" size={20} /></span>
      </button>
      {open === i && <p className="paa-a">{item.a}</p>}
    </div>)}
  </section>;
}

function AnswerBanner({ banner, onSearch }) {
  const [coin, setCoin] = useState(() => (Math.random() < 0.5 ? 'Heads' : 'Tails'));
  const [spin, setSpin] = useState(0);
  if (!banner) return null;
  if (banner.kind === 'didyoumean') {
    return <p className="dym">Did you mean: <button type="button" className="link-btn" onClick={() => onSearch(banner.text)}><i>{banner.text}</i></button></p>;
  }
  if (banner.kind === 'coin') {
    return <div className="answer coin-box">
      <span className={'coin' + (spin ? ' spinning' : '')} key={spin}>{coin === 'Heads' ? 'H' : '✦'}</span>
      <div>
        <p className="answer-big">{coin}</p>
        <button type="button" className="pill-btn" onClick={() => { setCoin(Math.random() < 0.5 ? 'Heads' : 'Tails'); setSpin(s => s + 1); }}>Flip again</button>
      </div>
    </div>;
  }
  if (banner.kind === 'hire') {
    return <div className="answer">
      <p className="muted">Is Hira hireable?</p>
      <p className="answer-big">Yes ♡</p>
      <p className="muted">Very much so. Say hi on <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
    </div>;
  }
  return null;
}

function Hearts({ burst }) {
  if (!burst) return null;
  return <div className="hearts" aria-hidden="true" key={burst}>
    {Array.from({ length: 22 }, (_, i) => <span key={i} style={{ '--x': Math.random() * 100 + 'vw', '--d': (Math.random() * 1.2) + 's', '--s': 0.8 + Math.random() * 1.2 }}>{i % 3 ? '♥' : '♡'}</span>)}
  </div>;
}

/* ---------- page ---------- */
export default function GoogleProfile() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [submitted, setSubmitted] = useState(DEFAULT_QUERY);
  const [fx, setFx] = useState('');
  const [banner, setBanner] = useState(null);
  const [hearts, setHearts] = useState(0);
  const [focused, setFocused] = useState(false);
  const [picked, setPicked] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [tab, setTab] = useState('all');
  const [toast, setToast] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef(null);
  const pageRef = useRef(null);
  const effectFrame = useRef(0);
  const effectTimer = useRef(0);
  useEffect(() => () => { cancelAnimationFrame(effectFrame.current); clearTimeout(effectTimer.current); }, []);
  const upside = fx === 'fx-upside';

  // Upside down, the page scrolls inside its own flipped box. Reverse the
  // wheel so scrolling down still moves the content up on screen.
  useEffect(() => {
    const el = pageRef.current;
    if (!upside || !el) return;
    const onWheel = e => { e.preventDefault(); el.scrollTop -= e.deltaY; };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [upside]);

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.title = submitted + ' - Search';
  }, [submitted]);

  useEffect(() => {
    if (viewer !== null) track('photo_viewed', { photo: photos[viewer]?.title });
  }, [viewer]);

  const runSearch = raw => {
    cancelAnimationFrame(effectFrame.current);
    clearTimeout(effectTimer.current);
    const q = (raw ?? query).trim() || DEFAULT_QUERY;
    setQuery(q);
    setSubmitted(q);
    setFocused(false);
    inputRef.current?.blur();
    setBanner(null);
    setFx('');

    const egg = findEgg(q);
    if (egg) {
      track('search', { query: q, result: 'easter_egg', egg: egg.fx || egg.banner?.kind });
      // Re-apply on the next frame so the same egg can run twice in a row.
      effectFrame.current = requestAnimationFrame(() => {
        if (egg.fx) setFx(egg.fx);
        if (egg.fx && egg.once) effectTimer.current = setTimeout(() => setFx(''), egg.ms);
        if (egg.banner?.kind === 'hearts') setHearts(Date.now());
        else if (egg.banner) setBanner(egg.banner);
      });
      toTop();
      return;
    }

    const lower = q.toLowerCase();
    const project = projectsData.entries.find(p => lower.includes(p.title.toLowerCase()) || p.title.toLowerCase().includes(lower));
    if (project) {
      track('search', { query: q, result: 'project', project: project.title });
      setPicked(project.title);
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const section = ['project', 'work', 'research', 'about'].find(k => lower.includes(k));
    if (section) {
      const id = section === 'project' ? 'projects' : section;
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    track('search', { query: q, result: section ? 'section' : 'none', section });
    if (!lower.includes('hira')) setBanner({ kind: 'showingFor', text: q });
  };

  // Hira Designs addition: ?q=<search> starts the page in that state, so the
  // whiteboard can show easter-egg variants as their own frames.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) runSearch(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTab = id => {
    setTab(id);
    track('tab_selected', { tab: id });
    if (id === 'images') return setViewer(0);
    if (id === 'all') return toTop();
    if (id === 'more') return setToast("that's everything, promise ♡");
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filtered = suggestions.filter(s => s.includes(query.toLowerCase().trim()) && s !== query.toLowerCase().trim()).slice(0, 7);

  return <>
    <a className="skip-link" href="#main">Skip to results</a>
    <div className={'gp ' + fx} id="top" ref={pageRef} onScroll={upside ? e => setScrolled(e.currentTarget.scrollTop > 4) : undefined}>
      <header className={'g-header' + (scrolled ? ' scrolled' : '')}>
        <div className="g-bar">
          <Logo />
          <form className={'g-search' + (focused && filtered.length ? ' open' : '')} role="search" onSubmit={e => { e.preventDefault(); runSearch(); }}>
            <span className="s-lead"><Icon name="search" size={20} /></span>
            <input ref={inputRef} value={query} aria-label="Search" autoComplete="off" spellCheck="false"
              onChange={e => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onKeyDown={e => e.key === 'Escape' && inputRef.current.blur()} />
            {query && <button type="button" className="icon-btn s-clear" aria-label="Clear" onClick={() => { setQuery(''); inputRef.current.focus(); }}><Icon name="close" /></button>}
            <span className="s-sep" aria-hidden="true" />
            <button type="button" className="icon-btn s-mic" aria-label="Search by voice" onClick={() => setToast("listening... (not really, but hi ♡)")}><Icon name="mic" /></button>
            <button type="button" className="icon-btn s-lens" aria-label="Search by image" onClick={() => setToast('that looks like a cute portfolio to me')}><Icon name="lens" /></button>
            {focused && filtered.length > 0 && <ul className="suggest" role="listbox">
              {filtered.map(s => <li key={s} role="option" aria-selected="false">
                <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => runSearch(s)}>
                  <Icon name="search" size={18} /> <span>{s}</span>
                </button>
              </li>)}
            </ul>}
          </form>
          <div className="g-actions">
            <button type="button" className="icon-btn hide-sm" aria-label="Share" onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              setToast('link copied ♡');
            }}><Icon name="share" /></button>
            <a className="icon-btn hide-sm" href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="apps" /></a>
            <span className="avatar" aria-hidden="true">H</span>
          </div>
        </div>
        <nav className="g-tabs" aria-label="Sections">
          {tabs.map(([id, label]) => <button type="button" key={id} className={tab === id ? 'active' : ''} aria-current={tab === id ? 'true' : undefined} onClick={() => goTab(id)}>{label}</button>)}
        </nav>
      </header>

      <main id="main" className="g-main">
        {banner?.kind === 'showingFor' && <p className="dym">Showing results for <b><i>hira sajid</i></b><br /><span className="muted">Search instead for </span><span className="fake-link">{banner.text}</span><span className="muted"> (everything here is about hira anyway)</span></p>}
        <AnswerBanner banner={banner} onSearch={runSearch} />

        <section className="kp-head">
          <div>
            <h1>Hira Sajid</h1>
            <p className="muted">Software engineer <span className="sparkle" aria-hidden="true">✦</span></p>
          </div>
          <span className="r-dots" aria-hidden="true"><Icon name="dots" size={20} /></span>
        </section>

        <section className="hero" aria-label="Highlights">
          <div className="collage" id="images">
            <button type="button" className="tile t-main" aria-label="Open photo: hira" onClick={() => setViewer(0)}>
              <img src={portrait} alt="Hira Sajid" />
              <span className="tile-cap">Source: hira's camera roll</span>
            </button>
            <button type="button" className="tile t-grad" aria-label="Open photo: graduation day" onClick={() => setViewer(1)}>
              <img src={gradPhoto} alt="Hira at her graduation" />
            </button>
            <div className="tile t-sticker">
              <span className="sticker-hi">hi, i'm hira</span>
              <span className="sticker-sub">i build ai things ♡</span>
              <button type="button" className="img-btn" aria-label="View all photos" onClick={() => setViewer(0)}><Icon name="image" size={20} /></button>
            </div>
          </div>

          <a className="news-card" href="#research">
            <span className="news-thumb">
              <span className="eeg" aria-hidden="true">
                <svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 30 L20 30 L28 12 L36 48 L44 22 L52 36 L60 30 L90 30 L98 6 L106 54 L114 26 L122 32 L140 30 L150 18 L158 42 L166 30 L200 30" /></svg>
              </span>
              <span className="news-time">▶ 87.3%</span>
            </span>
            <span className="news-body">
              <span className="news-src"><span className="dot-ic">🐼</span> Research · NUST</span>
              <span className="news-title">PANDA: teaching models to notice when newborns are in pain</span>
              <span className="news-snip">12,000+ EEG samples, CNNs vs transformers vs classical ML, <b>one custom architecture on top</b>.</span>
              <span className="news-date">2024 – present</span>
            </span>
          </a>

          <div className="bubbles">
            <Bubble label="GPA">
              <p className="big">{degree.gpa}</p>
              <p className="sub">Class rank {degree.classRank}</p>
            </Bubble>
            <Bubble label="Works at" expandable extra={<p className="sub">Before that: {zoomiez.title} at Zoomiez.io, summer 2025.</p>}>
              <p className="b-text">Quest, as a Jr. Software Engineer</p>
              <div className="b-faces"><span className="face f1">Q</span><span className="face f2">Z<em>+1</em></span></div>
            </Bubble>
            <a className="bubble wide" href={projectsData.entries[2].link} target="_blank" rel="noopener noreferrer">
              <span className="wide-text">
                <span className="news-src"><span className="dot-ic">★</span> <span className="src-url">ratemydost.hirasajid.dev</span></span>
                <span className="wide-title">Rate My Dost is live: rank your friends, lovingly</span>
                <span className="news-date">2025</span>
              </span>
              <span className="wide-art" aria-hidden="true">★</span>
            </a>
          </div>
        </section>

        <hr className="g-rule" />

        <div className="cols">
          <aside className="col-side" id="about" aria-label="About">
            <h2>About</h2>
            <p className="about-text">{intro.charAt(0).toUpperCase() + intro.slice(1)} <a href="#about">Wikipedia</a></p>
            <dl className="info">
              {infoRows.map(([k, v]) => <div key={k} className="info-row"><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="feedback">Feedback</p>
            <hr className="g-rule thin" />
            <h2>Profiles</h2>
            <div className="profiles">
              <a href={GITHUB} target="_blank" rel="noopener noreferrer"><span className="prof-ic gh"><Icon name="github" size={28} /></span>GitHub</a>
              <a href={projectsData.entries[2].link} target="_blank" rel="noopener noreferrer"><span className="prof-ic rmd">★</span>Rate My Dost</a>
              <a href={crafts.link} {...ext}><span className="prof-ic crafts">✂</span>Crafts</a>
              <a href={designs.link} {...ext}><span className="prof-ic designs">✎</span>Designs</a>
              <a href="#work"><span className="prof-ic cv"><Icon name="link" size={26} /></span>Résumé</a>
            </div>
            <hr className="g-rule thin" />
            <h2>Things she's also into</h2>
            <div className="chips">
              {volunteeringData.entries.slice(0, 5).map(v => <span key={v.title} className="chip soft">{v.title.split('—')[0].trim()} · {v.title.split('—')[1]?.trim()}</span>)}
            </div>
          </aside>

          <div className="col-main">
            <section id="projects" aria-labelledby="proj-h">
              <h2 id="proj-h">Projects</h2>
              <ProjectCarousel picked={picked} onPick={t => { if (picked !== t) track('project_opened', { project: t }); setPicked(p => (p === t ? null : t)); }} />
              {picked && <ProjectDetail title={picked} onClose={() => setPicked(null)} />}
            </section>

            <WorkTimeline />

            <Wikiish onPhoto={() => setViewer(0)} />
            <PeopleAlsoAsk />

            <Result site="GitHub" crumb="https://github.com › hsajid-cs" href={GITHUB} title="hsajid-cs (Hira Sajid) · GitHub"
              icon={<Icon name="github" size={18} />}>
              <p>Code for PANDA, AgriTech Lens, MoodWave, Pact AI and more. <b>Mostly Python</b>, some React, a little Dart.</p>
            </Result>

            {hobbySitesData.entries.map(h =>
              <Result key={h.host} site={h.title} crumb={'https://' + h.host} href={h.link}
                title={`${h.title} · Hira Sajid${h.live ? '' : ' (coming soon)'}`}
                icon={<span className={'fav-letter ' + h.title.toLowerCase()}>{h.title === 'Crafts' ? '✂' : '✎'}</span>}
                extra={h.tags && <div className="chips">{h.tags.map(t => <span key={t} className="chip">{t}</span>)}</div>}>
                <p>{!h.live && <span className="muted">Coming soon — </span>}{h.body}</p>
              </Result>)}

            <div id="research" className="anchor" />
            <Result site="Research" crumb="nust › seecs › panda" href="#research" title={panda.title}
              icon={<span className="fav-letter r">🐼</span>}>
              <p><span className="muted">{panda.meta} — </span>{panda.body}</p>
            </Result>

            <section className="related" aria-labelledby="rel-h">
              <h2 id="rel-h">Try searching for</h2>
              <div className="related-grid">
                {['is hira hireable', 'askew', 'do a barrel roll', 'hira in 2003', 'flip a coin', 'hearts'].map(s =>
                  <button type="button" key={s} className="related-pill" onClick={() => runSearch(s)}><Icon name="search" size={18} /> {s}</button>)}
              </div>
            </section>

            <nav className="pager" aria-label="Pages">
              <span className="pager-logo" aria-hidden="true">H<span className="pi">i</span><span className="pi">i</span><span className="pi">i</span>ra</span>
              <div className="pager-nums">
                <span className="cur">1</span>
                {[2, 3, 4].map(n => <button type="button" key={n} onClick={() => setToast(`there's no page ${n}. this is all of me ♡`)}>{n}</button>)}
                <button type="button" className="next" onClick={() => setToast('no next page. hire me instead? ♡')}>Next</button>
              </div>
            </nav>
          </div>
        </div>
      </main>

      <footer className="g-foot">
        <p><span className="foot-dot" aria-hidden="true" /> Islamabad, Pakistan <span className="muted">· Based on where she lives · </span><button type="button" className="link-btn" onClick={() => setToast('location updated to: her desk')}>Update location</button></p>
        <p className="muted">© 2026 Hira Sajid · not actually a search engine</p>
      </footer>
    </div>

    {viewer !== null && <PhotoViewer index={viewer} setIndex={setViewer} onClose={() => setViewer(null)} onToast={setToast} />}
    <Hearts burst={hearts} />
    <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">{toast}</div>
  </>;
}
