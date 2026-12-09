// Everything on the whiteboard, in world coordinates (1 unit = 1 CSS px at 100%).
// Like a Figma file: each design is a section holding a row of full-length
// frames, one per screen or state. Frame heights aren't known until the page
// loads, so the layout is rebuilt from measured heights (see buildBoard).
//
// To add a design: add its page under /designs/<id>/ (see vite.config.js),
// then add an entry to DESIGNS. `query` opens the page in a given state;
// `animated` frames always run their live page (a snapshot can't move).

export const DEVICES = {
  desktop: { w: 1440, h: 900, label: 'Desktop' },
  mobile: { w: 390, h: 844, label: 'iPhone 14' },
};

export const DESIGNS = [
  {
    id: 'google-profile',
    number: '01',
    name: 'Google Profile',
    src: '/designs/google-profile/',
    frames: [
      { key: 'results', label: 'Search results', device: 'desktop' },
      { key: 'hire', label: 'Is Hira hireable?', device: 'desktop', query: '?q=is hira hireable' },
      { key: 'retro', label: 'Easter egg · hira in 2009', device: 'desktop', query: '?q=hira in 2009' },
      { key: 'results-m', label: 'Search results', device: 'mobile' },
      { key: 'hire-m', label: 'Is Hira hireable?', device: 'mobile', query: '?q=is hira hireable' },
    ],
    notes: [
      { color: 'yellow', text: 'Search results, but make it a portfolio. The knowledge panel is the about me, the results are the projects.' },
      { color: 'blue', text: 'Easter eggs! Searching "askew", "barrel roll" or "hira in 2009" changes the page.' },
      { color: 'green', text: 'Source: hira-dev · dev branch. React + Vite.' },
    ],
    comment: { frame: 'results', at: [1060, 240], text: 'the photo collage + news card strip turns into a swipeable row on phones ✨', ago: '3 days ago' },
  },
  {
    id: 'web-2009',
    number: '02',
    name: 'HIRA.NET 2009',
    src: '/designs/web-2009/',
    frames: [
      { key: 'home', label: 'Home page', device: 'desktop' },
      { key: 'home-m', label: 'Home page', device: 'mobile' },
    ],
    notes: [
      { color: 'pink', text: 'A personal home page like it\'s 2009. Title bars, bevelled buttons and [ OPEN LIVE PROJECT ] links.' },
      { color: 'yellow', text: 'Source: hira-dev · web-2009 branch.' },
    ],
    comment: { frame: 'home', at: [520, 300], text: 'peak internet. no notes.', ago: '3 weeks ago' },
  },
  {
    id: 'wallet',
    number: '03',
    name: 'Wallet',
    src: '/designs/wallet/',
    frames: [
      // animated: the page plays its own interactions (?demo), so two frames show every state
      { key: 'demo', label: 'Wallet · animated', device: 'desktop', query: '?demo', animated: true },
      { key: 'demo-m', label: 'Wallet · animated', device: 'mobile', query: '?demo', animated: true },
    ],
    notes: [
      { color: 'violet', text: 'My wallet IS my portfolio. CNIC → about me, NUST alumni card → education, questlab.pk employee card → work.' },
      { color: 'green', text: 'Cards are a slideshow; tap one to turn it over. Projects are receipts, milestones are coins, contact is a business card. Personal fields are masked.' },
      { color: 'yellow', text: 'New · December 2026. These frames play by themselves: cards turn over, the carousel rotates, coins flip.' },
    ],
    comment: { frame: 'demo-m', at: [330, 236], text: 'tap a card! the NUST one has my grad photo 🎓', ago: 'yesterday' },
  },
  {
    id: 'wrapped',
    number: '04',
    name: 'Wrapped 2026',
    src: '/designs/wrapped/',
    frames: [
      { key: 'slides', label: 'All slides', device: 'desktop' },
      { key: 'slides-m', label: 'All slides', device: 'mobile' },
      // animated: the story plays itself and loops (?story&demo)
      { key: 'story-m', label: 'Story · animated', device: 'mobile', query: '?story&demo', animated: true },
    ],
    notes: [
      { color: 'pink', text: 'My year in code, Wrapped-style. Projects are top artists, tool groups are top genres, the degree is an album.' },
      { color: 'green', text: 'Scroll through every slide, or press Play to watch it as a story: tap right / left, hold to pause.' },
      { color: 'yellow', text: 'New · December 2026, just in time for Wrapped season. Every number comes from my real portfolio data.' },
    ],
    comment: { frame: 'story-m', at: [300, 520], text: 'it plays by itself, like the real one 🎧', ago: '2 days ago' },
  },
  {
    id: 'wiki',
    number: '05',
    name: 'Hirapedia',
    src: '/designs/wiki/',
    isNew: true,
    frames: [
      // animated: a cursor hovers links (page previews), cites, switches to dark mode and sorts the table (?demo)
      { key: 'article', label: 'Article · animated', device: 'desktop', query: '?demo', animated: true },
      { key: 'talk', label: 'Talk page', device: 'desktop', query: '?page=talk' },
      { key: 'history', label: 'Revision history', device: 'desktop', query: '?page=history' },
      { key: 'article-m', label: 'Article', device: 'mobile' },
      { key: 'talk-m', label: 'Talk page', device: 'mobile', query: '?page=talk' },
    ],
    notes: [
      { color: 'blue', text: 'My portfolio as an encyclopedia article. The infobox is the about me, every claim has a citation, projects are a sortable table.' },
      { color: 'yellow', text: 'Hover a link for a page preview. The Talk page argues about whether "nerdy friendship bracelet" is encyclopedic.' },
      { color: 'green', text: 'View history: every portfolio entry is an edit, going back to 2020. Byte counts are the real length of each entry.' },
      { color: 'pink', text: 'New · December 2026. Light and dark, three text sizes, and the mobile skin with collapsing sections.' },
    ],
    comment: { frame: 'article', at: [1160, 300], text: 'hover anything blue 👀 (the cursor in this frame does it for you)', ago: 'just now' },
  },
];

const PAD = 120;        // section padding
const TOP = 220;        // room for the frame labels inside the section
const GAP = 120;        // between frames
const NOTE = 320;       // sticky size
const NOTES_W = NOTE + 160;
const SECTION_GAP = 600; // sections sit side by side, in one strip

export const TITLE = { x: 0, y: -1500, text: 'Hira Designs', sub: 'ui ideas I can\'t stop thinking about' };

// Until its page has loaded, a frame is one screen tall. Then it takes the
// page's length, measured at the device's screen height (see Frame).

export const frameId = (designId, key) => `frame:${designId}:${key}`;

// `stack` puts the sections one under another instead of side by side. Phones
// use it: a tall, narrow screen shows a column far better than a long strip.
export function buildBoard(heights = {}, { stack = false } = {}) {
  const nodes = [];
  const steps = []; // the phone navigator's tour: each design's notes, then each of its frames
  let left = 0;
  let y = 0;

  for (const d of DESIGNS) {
    const sectionId = 'section:' + d.id;
    const sectionName = `${d.number} · ${d.name}`;
    const children = [];
    const noteIds = [];

    // sticky notes in a column on the left, like annotations
    d.notes.forEach((n, i) => {
      const id = `note:${d.id}:${i}`;
      nodes.push({ id, type: 'sticky', parent: sectionId, name: n.text.split(/[.!]/)[0].slice(0, 32), color: n.color, text: n.text, x: left + PAD + (i % 2 ? 60 : 0), y: y + TOP + i * (NOTE + 50), w: NOTE, h: NOTE, rot: [-2, 1.5, -1, 2][i % 4] });
      children.push(id);
      noteIds.push(id);
    });
    if (noteIds.length) steps.push({ ids: noteIds, section: sectionName, label: 'Notes' });

    let x = left + PAD + NOTES_W;
    let tallest = d.notes.length * (NOTE + 50);
    const placed = {};

    for (const f of d.frames) {
      const size = DEVICES[f.device];
      const id = frameId(d.id, f.key);
      const h = heights[id] || size.h;
      const node = { id, type: 'frame', parent: sectionId, design: d.id, device: f.device, name: `${d.name} / ${size.label} / ${f.label}`, short: f.label, screenH: size.h, animated: !!f.animated, x, y: y + TOP, w: size.w, h, src: d.src + (f.query || '') };
      nodes.push(node);
      placed[f.key] = node;
      children.push(id);
      steps.push({ ids: [id], section: sectionName, label: `${f.label} · ${size.label}` });
      x += size.w + GAP;
      tallest = Math.max(tallest, h);
    }

    const w = x - GAP + PAD - left;
    const h = TOP + tallest + PAD;
    nodes.push({ id: sectionId, type: 'section', design: d.id, name: sectionName, isNew: d.isNew, src: d.src, x: left, y, w, h, children });

    if (d.comment && placed[d.comment.frame]) {
      const f = placed[d.comment.frame];
      nodes.push({ id: 'comment:' + d.id, type: 'comment', parent: sectionId, x: f.x + d.comment.at[0], y: f.y + d.comment.at[1], text: d.comment.text, ago: d.comment.ago });
    }

    if (stack) y += h + SECTION_GAP;
    else left += w + SECTION_GAP;
  }

  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const sections = nodes.filter(n => n.type === 'section');
  const titleBox = { x: TITLE.x, y: TITLE.y, w: 4000, h: 700 };
  return {
    nodes,
    byId,
    sections,
    // things a marquee or "select all" can pick (sections are picked by their title)
    selectable: nodes.filter(n => n.type === 'frame' || n.type === 'sticky'),
    steps: steps.map(s => ({ ...s, box: boundsOf(s.ids.map(id => byId[id])) })),
    bounds: boundsOf([...sections, titleBox]),
  };
}

export function boundsOf(list) {
  const xs = list.flatMap(n => [n.x, n.x + (n.w || 0)]);
  const ys = list.flatMap(n => [n.y, n.y + (n.h || 0)]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
