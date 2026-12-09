// The Wrapped slides. Each slide is a body component; Wrapped.jsx wraps it in a
// <section class="slide"> with its colours, and decides when it's "in" (revealed).
// Elements with class "r" rise in one after another (their delay is --d).
import hira from './assets/hira.jpg';
import {
  owner, YEAR, questDays, questBlurb, topProjects, topProject, genres, toolCount,
  numbers, personality, album, sideQuests, crafts, links,
} from './data/wrapped';

const d = n => ({ '--d': `${n * 90}ms` });

// A number that counts up when its slide comes in (CSS @property, see wrapped.css).
// The real value is in the label for screen readers and in the snapshot.
// `plain` numbers (a year) don't count.
export function Num({ value, after = '', plain = false, className = '' }) {
  if (plain) return <span className={'num ' + className}>{value}{after}</span>;
  return (
    <span className={'num ' + className}>
      <span className="sr">{value.toLocaleString('en-US') + after}</span>
      <span className="num-c" style={{ '--to': value }} aria-hidden="true">
        {/* shown when the browser can't animate the counter (no CSS.registerProperty) */}
        <span className="num-f">{value.toLocaleString('en-US')}</span>
      </span>
      {after && <span aria-hidden="true">{after}</span>}
    </span>
  );
}

/* ---------- decoration ---------- */

export function Burst({ points = 12, className = '', style }) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const r = i % 2 ? 31 : 50;
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`);
  }
  return <svg className={'deco burst ' + className} style={style} viewBox="0 0 100 100" aria-hidden="true"><polygon points={pts.join(' ')} /></svg>;
}

export function Rings({ className = '', style, n = 5 }) {
  return (
    <svg className={'deco rings ' + className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <circle key={i} cx="50" cy="50" r={48 - i * (44 / n)} />)}
    </svg>
  );
}

export function Squiggle({ className = '', style }) {
  return (
    <svg className={'deco squiggle ' + className} style={style} viewBox="0 0 200 40" aria-hidden="true">
      <path d="M4 20 Q 16 2 29 20 T 54 20 T 79 20 T 104 20 T 129 20 T 154 20 T 179 20 T 196 20" />
    </svg>
  );
}

export function Pill({ className = '', style }) {
  return <span className={'deco pill ' + className} style={style} aria-hidden="true" />;
}

function Ticker({ text }) {
  const run = Array.from({ length: 6 }, () => text).join('  ✦  ') + '  ✦  ';
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-run"><span>{run}</span><span>{run}</span></div>
    </div>
  );
}

// Generated "album art" for a project. Five looks, picked by `art`.
const ART = [
  { bg: '#ff4f9a', a: '#c9f53b', b: '#1a1033' },
  { bg: '#6a3cff', a: '#ffd23f', b: '#ff4f9a' },
  { bg: '#c9f53b', a: '#1a1033', b: '#ff6b2b' },
  { bg: '#82d8ff', a: '#6a3cff', b: '#fff4e4' },
  { bg: '#ff6b2b', a: '#fff4e4', b: '#1a1033' },
];

export function Cover({ art = 0, label, className = '' }) {
  const c = ART[art % ART.length];
  const shapes = [
    // brainwaves
    <g key="0" fill="none" stroke={c.b} strokeWidth="4" strokeLinecap="round">
      <circle cx="70" cy="30" r="20" fill={c.a} stroke="none" />
      <path d="M6 64 l10 0 l6 -18 l8 34 l8 -26 l6 10 l10 0 l6 -14 l8 22 l8 -8 l18 0" />
    </g>,
    // phone call rings
    <g key="1">
      {[40, 30, 20].map((r, i) => <circle key={r} cx="50" cy="50" r={r} fill={i % 2 ? c.bg : c.a} />)}
      <circle cx="50" cy="50" r="10" fill={c.b} />
    </g>,
    // votes: bars
    <g key="2" fill={c.a}>
      {[28, 52, 40, 70, 58].map((h, i) => <rect key={i} x={10 + i * 17} y={90 - h} width="12" height={h} rx="6" fill={i === 3 ? c.b : c.a} />)}
    </g>,
    // audio waves
    <g key="3" fill="none" stroke={c.a} strokeWidth="5" strokeLinecap="round">
      <path d="M8 50 Q 21 20 34 50 T 60 50 T 86 50" />
      <path d="M8 70 Q 21 40 34 70 T 60 70 T 86 70" stroke={c.b} />
      <circle cx="78" cy="22" r="10" fill={c.b} stroke="none" />
    </g>,
    // leaf / lens
    <g key="4">
      <circle cx="50" cy="52" r="34" fill={c.a} />
      <path d="M50 22 C 74 36 74 70 50 86 C 26 70 26 36 50 22 Z" fill={c.b} />
      <path d="M50 30 L50 80" stroke={c.a} strokeWidth="3" />
    </g>,
  ];
  return (
    <svg className={'cover ' + className} viewBox="0 0 100 100" role="img" aria-label={label ? `${label} cover art` : undefined} aria-hidden={label ? undefined : 'true'}>
      <rect width="100" height="100" fill={c.bg} />
      {shapes[art % shapes.length]}
    </svg>
  );
}

/* ---------- slides ---------- */

function Intro({ onPlay, story }) {
  return (
    <>
      <Burst className="spin" style={{ '--x': '78%', '--y': '9%', '--s': '26cqw' }} />
      <Rings style={{ '--x': '-14%', '--y': '58%', '--s': '58cqw' }} />
      <div className="in-wrap">
        <div className="intro-copy">
          <p className="kicker r" style={d(0)}>{owner.name}</p>
          <h1 className="intro-title r" style={d(1)}>
            <span className="yr">{YEAR}</span>
            <span className="wr-word">Wrapped</span>
          </h1>
          <p className="lede r" style={d(2)}>my year in code, wrapped up. projects on repeat, top genres, and the numbers behind them.</p>
          {story
            ? <p className="hint r" style={d(3)}>tap to continue →</p>
            : <button className="play r" style={d(3)} onClick={onPlay} type="button"><span className="play-ic" aria-hidden="true">▶</span> Play my Wrapped</button>}
        </div>
        <figure className="intro-photo r" style={d(2)}>
          <img src={hira} alt={owner.name} width="800" height="800" />
          <Burst className="sticker spin-slow" points={10} />
          <span className="sticker-t">{owner.role}</span>
        </figure>
      </div>
      <Ticker text={`${YEAR} WRAPPED  ✦  HIRA SAJID  ✦  SOFTWARE ENGINEER`} />
    </>
  );
}

function Days() {
  const days = questDays();
  return (
    <>
      <Rings className="spin-slow" style={{ '--x': '52%', '--y': '-12%', '--s': '80cqw' }} n={7} />
      <div className="center">
        <p className="kicker r" style={d(0)}>This year I spent</p>
        <p className="giant r" style={d(1)}><Num value={days} after="+" /></p>
        <p className="big r" style={d(2)}>days as a Jr. Software Engineer at <b>Quest</b>.</p>
        <p className="lede r" style={d(3)}>{questBlurb}.</p>
      </div>
      <Squiggle className="wiggle" style={{ '--x': '8%', '--y': '88%', '--s': '46cqw' }} />
    </>
  );
}

function TopProjects() {
  return (
    <>
      <Burst style={{ '--x': '84%', '--y': '84%', '--s': '30cqw' }} className="spin" />
      <div className="wrap-2">
        <div>
          <p className="kicker r" style={d(0)}>My top projects</p>
          <h2 className="title r" style={d(1)}>On repeat all year.</h2>
        </div>
        <ol className="ranked">
          {topProjects.map((p, i) => (
            <li key={p.title} className="r" style={d(i + 2)}>
              <span className="rank">{i + 1}</span>
              <Cover art={p.art} label={p.title} />
              <span className="ranked-t">
                <b>{p.title}</b>
                <small>{p.short}</small>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function TopProject() {
  const p = topProject;
  return (
    <>
      <Pill style={{ '--x': '-10%', '--y': '12%', '--s': '50cqw' }} />
      <div className="wrap-2 top1">
        <div className="top1-art r" style={d(1)}>
          <Cover art={p.art} label={p.title} className="big-cover" />
          <span className="badge">#1</span>
        </div>
        <div>
          <p className="kicker r" style={d(0)}>My #1 project of {YEAR} was</p>
          <h2 className="mega r" style={d(2)}>{p.title}</h2>
          <p className="lede r" style={d(3)}>{p.body.split('.')[0]}.</p>
          <dl className="stat-row">
            {p.stats.map((s, i) => (
              <div key={s.label} className="r" style={d(i + 4)}>
                <dt>{s.label}</dt>
                <dd><Num value={s.value} after={s.after} plain={s.plain} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}

function Genres() {
  const max = genres[0].count;
  return (
    <>
      <Burst points={8} style={{ '--x': '-8%', '--y': '-6%', '--s': '34cqw' }} className="spin" />
      <div className="wrap-2">
        <div>
          <p className="kicker r" style={d(0)}>My top genres</p>
          <h2 className="title r" style={d(1)}><Num value={toolCount} /> tools in rotation.</h2>
          <p className="lede r" style={d(2)}>Everything I reached for at Quest, grouped like a playlist.</p>
        </div>
        <ol className="genres">
          {genres.map((g, i) => (
            <li key={g.label} className="r" style={{ ...d(i + 3), '--w': `${Math.round((g.count / max) * 100)}%` }}>
              <span className="g-bar" />
              <span className="g-t"><b>{i + 1}. {g.label}</b><small>{g.items.slice(0, 4).join(' · ')}{g.items.length > 4 ? ' …' : ''}</small></span>
              <span className="g-n">{g.count}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function Numbers() {
  return (
    <>
      <Rings style={{ '--x': '70%', '--y': '64%', '--s': '60cqw' }} />
      <div className="wrap-col">
        <p className="kicker r" style={d(0)}>By the numbers</p>
        <h2 className="title r" style={d(1)}>The boring stuff, automated.</h2>
        <ul className="tiles">
          {numbers.map((n, i) => (
            <li key={n.label} className={`tile t${i} r`} style={d(i + 2)}>
              <span className="tile-n">{n.approx && <span aria-hidden="true">~</span>}<Num value={n.value} after={n.after} /></span>
              <b>{n.label}</b>
              <small>{n.sub}</small>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Personality() {
  return (
    <>
      <span className="aura a1" aria-hidden="true" />
      <span className="aura a2" aria-hidden="true" />
      <div className="center">
        <p className="kicker r" style={d(0)}>My coding personality</p>
        <h2 className="mega r" style={d(1)}>{personality.name}</h2>
        <p className="lede r" style={d(2)}>{personality.line}</p>
        <ul className="traits">
          {personality.traits.map((t, i) => (
            <li key={t.title} className="r" style={d(i + 3)}><b>{t.title}</b><span>{t.text}</span></li>
          ))}
        </ul>
        <p className="aura-l r" style={d(6)}>aura: <b>{personality.aura[0]}</b> + <b>{personality.aura[1]}</b></p>
      </div>
    </>
  );
}

function Album() {
  return (
    <>
      <Squiggle style={{ '--x': '60%', '--y': '6%', '--s': '40cqw' }} className="wiggle" />
      <div className="wrap-2">
        <div className="vinyl-wrap r" style={d(1)}>
          <div className="vinyl spin-slow" aria-hidden="true">
            <span className="vinyl-label">NUST</span>
          </div>
          <div className="sleeve">
            <span className="sleeve-t">{album.title}</span>
            <span className="sleeve-s">{owner.name}</span>
          </div>
        </div>
        <div>
          <p className="kicker r" style={d(0)}>The album that started it all</p>
          <h2 className="title r" style={d(2)}>{album.title}</h2>
          <p className="lede r" style={d(3)}>{album.label} · top {album.topPercent}% of the class</p>
          <ol className="tracks">
            {album.tracks.map((t, i) => (
              <li key={t.name} className="r" style={d(i + 4)}><span className="t-no">{i + 1}</span><b>{t.name}</b><span>{t.value}</span></li>
            ))}
            {album.bonus.map((t, i) => (
              <li key={t.name} className="r bonus" style={d(i + 7)}><span className="t-no">{album.tracks.length + i + 1}</span><b>{t.name} <em>bonus</em></b><span>{t.value}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

function SideQuests() {
  return (
    <>
      <Burst points={14} style={{ '--x': '74%', '--y': '-8%', '--s': '36cqw' }} className="spin" />
      <div className="wrap-2">
        <div>
          <p className="kicker r" style={d(0)}>Off the keyboard</p>
          <h2 className="title r" style={d(1)}>Side quests.</h2>
          <a className="crafts r" style={d(2)} href={crafts.link} target="_blank" rel="noopener noreferrer">
            <span className="crafts-k">In heavy rotation</span>
            <b>{crafts.host}</b>
            <span>{crafts.body.split(':')[0]}.</span>
          </a>
        </div>
        <ul className="quests">
          {sideQuests.map((q, i) => (
            <li key={q.role + q.place} className="r" style={d(i + 3)}>
              <b>{q.role}</b>
              <span>{q.place}</span>
              <small>{q.when}</small>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Summary({ onShare, onShareImage, story, onReplay }) {
  return (
    <>
      <Burst points={16} style={{ '--x': '-12%', '--y': '70%', '--s': '40cqw' }} className="spin" />
      <div className="summary-wrap">
        <article className="share-card r" style={d(0)}>
          <header>
            <img src={hira} alt="" width="800" height="800" />
            <div><b>{owner.name}</b><span>{YEAR} Wrapped</span></div>
          </header>
          <div className="sc-cols">
            <div>
              <h3>Top projects</h3>
              <ol>{topProjects.map(p => <li key={p.title}>{p.title}</li>)}</ol>
            </div>
            <div>
              <h3>Top genres</h3>
              <ol>{genres.map(g => <li key={g.label}>{g.short}</li>)}</ol>
            </div>
          </div>
          <div className="sc-cols sc-stats">
            <div><h3>Days at Quest</h3><p>{questDays()}+</p></div>
            <div><h3>Personality</h3><p className="sm">{personality.name.replace('The ', '')}</p></div>
          </div>
          <footer>designs.hirasajid.dev</footer>
        </article>
        <div className="summary-side">
          <p className="kicker r" style={d(1)}>That&apos;s a wrap</p>
          <h2 className="title r" style={d(2)}>Thanks for listening.</h2>
          <div className="actions r" style={d(3)}>
            <button type="button" className="btn solid" onClick={onShareImage}>Share as image</button>
            <button type="button" className="btn" onClick={onShare}>Copy link</button>
            {story && <button type="button" className="btn" onClick={onReplay}>Replay</button>}
          </div>
          <ul className="links r" style={d(4)}>
            {links.map(l => <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a></li>)}
          </ul>
        </div>
      </div>
    </>
  );
}

// Order, colours and names of the slides. bg/fg/ac = background, text, accent.
export const SLIDES = [
  { id: 'intro', name: 'Intro', bg: '#6a3cff', fg: '#c9f53b', ac: '#ff4f9a', Body: Intro },
  { id: 'days', name: 'Days at Quest', bg: '#c9f53b', fg: '#1a1033', ac: '#ff4f9a', Body: Days },
  { id: 'projects', name: 'Top projects', bg: '#121016', fg: '#fff4e4', ac: '#c9f53b', Body: TopProjects },
  { id: 'top1', name: '#1 project', bg: '#ff4f9a', fg: '#1a1033', ac: '#fff4e4', Body: TopProject },
  { id: 'genres', name: 'Top genres', bg: '#ff6b2b', fg: '#1a1033', ac: '#fff4e4', Body: Genres },
  { id: 'numbers', name: 'By the numbers', bg: '#82d8ff', fg: '#1a1033', ac: '#6a3cff', Body: Numbers },
  { id: 'personality', name: 'Personality', bg: '#121016', fg: '#fff4e4', ac: '#c9f53b', Body: Personality },
  { id: 'album', name: 'Education', bg: '#fff4e4', fg: '#3b1fb8', ac: '#ff6b2b', Body: Album },
  { id: 'quests', name: 'Side quests', bg: '#d7193f', fg: '#ffd23f', ac: '#fff4e4', Body: SideQuests },
  { id: 'summary', name: 'Summary', bg: '#ffd23f', fg: '#1a1033', ac: '#d7193f', Body: Summary },
];
