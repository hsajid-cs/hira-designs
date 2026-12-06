import portrait from './assets/hira.jpg.jpg';
import gradPhoto from './assets/hira-grad.jpeg';
import questPhoto from './assets/quest-photo.jpg';
import { owner, cards, hobbySites } from './data/wallet';

// Card faces are sized in container-query units (cqw) of `.wcard`,
// so the same face works as a peeking stack card and as the big detail card.
// All three cards follow the real cards' layouts, but every personal field
// is masked and the emblems/logos are simplified redraws.

// Bars from a string, so each card gets a stable, unique-looking barcode.
export function Barcode({ text, className = '' }) {
  const bars = [];
  let x = 0;
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    for (const w of [1 + (c % 3), 1 + ((c >> 2) % 2), 1 + ((c >> 3) % 3)]) {
      bars.push(<rect key={x} x={x} width={w} height="20" />);
      x += w + 1 + ((c + x) % 2);
    }
  }
  return <svg className={'barcode ' + className} viewBox={`0 0 ${x} 20`} preserveAspectRatio="none" aria-hidden="true">{bars}</svg>;
}

function Guilloche() {
  // Fine wavy security lines and rosettes, like an ID card's background print.
  const lines = Array.from({ length: 22 }, (_, i) => {
    const y = 4 + i * 6;
    return <path key={i} d={`M0 ${y} C 30 ${y - 5}, 60 ${y + 5}, 90 ${y} S 150 ${y - 5}, 180 ${y} S 240 ${y + 5}, 270 ${y} S 330 ${y - 5}, 360 ${y}`} />;
  });
  const rosette = (cx, cy, r) => Array.from({ length: 12 }, (_, i) => <ellipse key={`${cx}-${i}`} cx={cx} cy={cy} rx={r} ry={r * .32} transform={`rotate(${i * 15} ${cx} ${cy})`} />);
  return <svg className="guilloche" viewBox="0 0 360 227" preserveAspectRatio="none" aria-hidden="true">
    <g>{lines}</g>
    <g className="rosette">{rosette(205, 120, 70)}{rosette(40, 60, 26)}</g>
  </svg>;
}

// Pakistan flag: white hoist band, green field, crescent and star.
function Flag() {
  return <svg className="cnic-flag" viewBox="0 0 60 40" aria-hidden="true">
    <rect width="60" height="40" fill="#fff" />
    <rect x="15" width="45" height="40" fill="#01411c" />
    <circle cx="39" cy="20" r="10.5" fill="#fff" />
    <circle cx="42" cy="17.6" r="9" fill="#01411c" />
    <path d="M45.6 11.2l1 3 3.2.1-2.5 1.9.9 3.1-2.6-1.8-2.6 1.8.9-3.1-2.5-1.9 3.2-.1z" fill="#fff" />
  </svg>;
}

// A simplified emblem in the spirit of the card's crest: crescent and star,
// a quartered shield and a wreath. Drawn from scratch, not the official mark.
function Emblem() {
  return <svg className="cnic-emblem" viewBox="0 0 80 84" aria-hidden="true">
    <g fill="none" stroke="#2d7a3a" strokeWidth="1.6" strokeLinecap="round">
      {[0, 1, 2, 3, 4].map(i => <path key={'l' + i} d={`M${22 - i * 1.5} ${62 - i * 9} q-8 -3 -6 -10`} />)}
      {[0, 1, 2, 3, 4].map(i => <path key={'r' + i} d={`M${58 + i * 1.5} ${62 - i * 9} q8 -3 6 -10`} />)}
    </g>
    <path d="M40 4a7 7 0 1 0 6 10.5A5.6 5.6 0 1 1 40 4z" fill="#2d7a3a" />
    <path d="M47 6.5l.8 2.2 2.3.1-1.8 1.4.6 2.3-1.9-1.3-1.9 1.3.6-2.3-1.8-1.4 2.3-.1z" fill="#2d7a3a" />
    <path d="M24 22h32v20c0 11-8 17-16 20-8-3-16-9-16-20z" fill="#e9f3dc" stroke="#2d7a3a" strokeWidth="2" />
    <path d="M40 22v40M24 40h32" stroke="#2d7a3a" strokeWidth="1.6" />
    <g fill="#2d7a3a">
      {[0, 1, 2].map(r => [0, 1, 2].map(c => (r + c) % 2 === 0 && <rect key={`${r}${c}`} x={42 + c * 4.4} y={24 + r * 5} width="4.4" height="5" />))}
      <path d="M28 27h8v10h-8z" opacity=".55" />
      <path d="M29 46h9M29 50h9M29 54h7" stroke="#2d7a3a" strokeWidth="1.6" />
      <path d="M45 46c4 0 7 3 7 6s-3 5-7 5" fill="none" stroke="#2d7a3a" strokeWidth="1.6" />
    </g>
    <path d="M12 70q28 10 56 0l-3 7q-25 8-50 0z" fill="#e9f3dc" stroke="#2d7a3a" strokeWidth="1.6" />
  </svg>;
}

function Chip() {
  return <svg className="cnic-chip" viewBox="0 0 60 70" aria-hidden="true">
    <defs><linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5d77b" /><stop offset=".5" stopColor="#d9a93c" /><stop offset="1" stopColor="#f0cc68" /></linearGradient></defs>
    <rect x="1" y="1" width="58" height="68" rx="10" fill="url(#chipg)" stroke="#9c7420" strokeWidth="1.5" />
    <g fill="none" stroke="#8a6317" strokeWidth="1.6">
      <path d="M1 22h17M1 48h17M42 22h17M42 48h17M18 8v54M42 8v54" />
      <rect x="18" y="22" width="24" height="26" rx="6" />
    </g>
  </svg>;
}

// "Masked" stands in for fields that would be personal data on a real card.
const MASK = { father: '•••••• •••••', gender: '•', idNo: '•••••-•••••••-•', dob: '••.••.••••' };

function IdentityFace() {
  return <div className="face face-identity">
    <Guilloche />
    <Flag />
    <span className="cnic-microtext" aria-hidden="true">PORTFOLIOPORTFOLIOPORTFOLIO</span>
    <Emblem />
    <div className="cnic-title">
      <strong>PAKISTAN</strong>
      <span>ISLAMIC REPUBLIC OF PAKISTAN</span>
    </div>
    <span className="cnic-kind">National Identity Card</span>
    <Chip />
    <div className="cnic-ghost" aria-hidden="true"><img src={portrait} alt="" /></div>

    <dl className="cnic-fields">
      <div className="f-name"><dt>Name:</dt><dd>{owner.name}</dd></div>
      <div className="f-father"><dt>Father's Name:</dt><dd>{MASK.father}</dd></div>
      <div className="f-gender"><dt>Gender</dt><dd>{MASK.gender}</dd></div>
      <div className="f-country"><dt>Country of Stay</dt><dd>{owner.country}</dd></div>
      <div className="f-id"><dt>Identity Number</dt><dd>{MASK.idNo}</dd></div>
      <div className="f-dob"><dt>Date of Birth</dt><dd>{MASK.dob}</dd></div>
      <div className="f-issue"><dt>Date of Issue</dt><dd>06.12.2026</dd></div>
      <div className="f-expiry"><dt>Date of Expiry</dt><dd>06.12.2036</dd></div>
    </dl>

    <div className="cnic-photo"><img src={portrait} alt="" /></div>
    <div className="cnic-sign">
      <span className="signature">Hira Sajid</span>
      <small>Holder's Signature</small>
    </div>
  </div>;
}

// Round university seal: navy disc, white ring, a book and star in the middle.
function Seal() {
  return <svg className="nust-seal" viewBox="0 0 60 60" aria-hidden="true">
    <circle cx="30" cy="30" r="29" fill="#1d3a7a" />
    <circle cx="30" cy="30" r="24" fill="none" stroke="#fff" strokeWidth="1.4" />
    <circle cx="30" cy="30" r="17" fill="#fff" />
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={30 + 26.5 * Math.cos(i * Math.PI / 12)} cy={30 + 26.5 * Math.sin(i * Math.PI / 12)} r=".9" fill="#fff" />)}
    <path d="M19 36l11-4 11 4v-9l-11-4-11 4z" fill="#1d3a7a" />
    <path d="M30 32v-9" stroke="#fff" strokeWidth="1" />
    <path d="M30 13l1.4 4.2h4.4l-3.6 2.6 1.4 4.2-3.6-2.6-3.6 2.6 1.4-4.2-3.6-2.6h4.4z" fill="#1d3a7a" />
    <path d="M21 40h18" stroke="#1d3a7a" strokeWidth="2" />
  </svg>;
}

function NustFace() {
  return <div className="face face-nust">
    <div className="nust-head">
      <Seal />
      <p>NATIONAL UNIVERSITY OF<br />SCIENCES &amp; TECHNOLOGY<br />ISLAMABAD</p>
    </div>
    <div className="nust-band">ALUMNI</div>
    <div className="nust-body">
      <div className="nust-photo"><img src={gradPhoto} alt="" /></div>
      <p className="nust-name">{owner.name}</p>
      <p className="nust-degree">BS Computer Science</p>
      <p className="nust-school">SEECS</p>
    </div>
    <div className="nust-foot">
      <div className="nust-barcode"><Barcode text="NUST-ALUMNI-HS" /></div>
    </div>
  </div>;
}

// Simplified redraw of the quest mark: a ring with a diagonal stroke through it.
function QuestMark() {
  return <svg className="quest-mark" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 5a15 15 0 1 1-10.6 25.6" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M8 9l25 25" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
  </svg>;
}

// questlab.pk employee card: portrait, near-black, the photo standing on the
// dark background, name + designation, masked ID number, quest mark + office.
function QuestFace() {
  return <div className="face face-quest">
    <img className="quest-photo" src={questPhoto} alt="" />
    <div className="quest-id">
      <p className="quest-name">{owner.name}</p>
      <p className="quest-role">Jr. Software Engineer</p>
      <p className="quest-no">{MASK.idNo}</p>
    </div>
    <div className="quest-logo"><QuestMark /><span>quest</span></div>
    <p className="quest-office">Office No 2, Second Floor<br />Pakland City Centre, I-8 Markaz, Islamabad</p>
  </div>;
}

// ---------- backs ----------

// A QR-looking block (finder squares + pattern from the text). Decorative:
// it isn't a scannable code, so the link is printed under it.
function QrBlock({ text }) {
  const n = 21, cells = [];
  let seed = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) >>> 16) & 1;
  const finder = (x, y) => x < 7 && y < 7 || x > n - 8 && y < 7 || x < 7 && y > n - 8;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd()) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />);
  const eye = (x, y) => <g key={'e' + x + y}><rect x={x} y={y} width="7" height="7" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>;
  return <svg className="qr" viewBox={`-1 -1 ${n + 2} ${n + 2}`} aria-hidden="true">
    <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
    <g fill="#1d221c">{cells}{eye(0, 0)}{eye(n - 7, 0)}{eye(0, n - 7)}</g>
  </svg>;
}

const card = id => cards.find(c => c.id === id);

function IdentityBack() {
  const { back, likes } = card('identity');
  return <div className="face face-identity back-identity">
    <Guilloche />
    <dl className="idb-fields">
      <div><dt>About:</dt><dd>{back.about}</dd></div>
      <div><dt>Things I like:</dt><dd>{likes.slice(0, 4).join(' · ')}</dd></div>
      <div><dt>Present Address:</dt><dd>{owner.city}, {owner.country}</dd></div>
    </dl>
    <div className="idb-qr">
      <QrBlock text={owner.github} />
      <span>github.com/{owner.handle}</span>
    </div>
    <div className="idb-foot">
      <Barcode text={'ID-' + owner.handle.toUpperCase()} />
      <span>If found, please return to its owner · {hobbySites.map(h => h.host).join(' · ')}</span>
    </div>
  </div>;
}

function NustBack() {
  const { back, stats } = card('nust');
  return <div className="face face-nust back-nust">
    <div className="nb-head"><Seal /><strong>ALUMNI RECORD</strong></div>
    <div className="nb-body">
      <div className="nb-stats">{stats.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      <p><em>Focus</em>{back.focus}</p>
      <p><em>Research</em>{back.research}</p>
      <div><em>Campus</em>
        <ul>{back.campus.map(c => <li key={c}>{c}</li>)}</ul>
      </div>
    </div>
    <div className="nb-foot">If found, please return to Hira Sajid</div>
  </div>;
}

function QuestBack() {
  const { back } = card('quest');
  return <div className="face face-quest back-quest">
    <div className="qb-head"><QuestMark /><span>quest</span></div>
    <div className="qb-body">
      <p className="qb-title">What I do here</p>
      <ul>{back.does.map(d => <li key={d}>{d}</li>)}</ul>
      <p className="qb-prev"><span>Before quest</span>{back.previously}</p>
    </div>
    <div className="qb-sign"><span className="signature">Hira Sajid</span></div>
    <small className="qb-note">Property of quest · if found, please return to the office: Pakland City Centre, I-8 Markaz, Islamabad</small>
  </div>;
}

const faces = { identity: IdentityFace, nust: NustFace, quest: QuestFace };
const backs = { identity: IdentityBack, nust: NustBack, quest: QuestBack };

export function CardFace({ id }) {
  const Face = faces[id];
  return <Face />;
}

export function CardBack({ id }) {
  const Back = backs[id];
  return <Back />;
}
