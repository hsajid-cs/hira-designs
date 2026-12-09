// Maps the portfolio data to an encyclopedia article. Facts and figures come
// from portfolioData.js (a copy of hira-dev's dev branch data); nothing here
// adds numbers of its own. Byte counts in the history are the real lengths of
// the text each "edit" added.
import photo from '../assets/hira.jpg';
import {
  aboutData, projectsData, hobbySitesData, experienceData, researchData,
  certificationsData, volunteeringData,
} from './portfolioData.js';

export { photo };

export const SITE = { name: 'Hirapedia', tagline: 'The Free Portfolio' };
export const TITLE = 'Hira Sajid';
export const EDITED = '9 December 2026';
export const GITHUB = 'https://github.com/hsajid-cs';
export const HANDLE = 'hsajid-cs';

const exp = title => experienceData.entries.find(e => e.title === title);
export const quest = exp('Jr. Software Engineer');
export const zoomiez = exp('AI Intern');
export const degree = exp('BS Computer Science');
export const panda = researchData.entries[0];
export const certs = certificationsData.entries;
export const volunteering = volunteeringData.entries;
export const crafts = hobbySitesData.entries.find(s => s.title === 'Crafts');
export const toolGroups = quest.toolGroups;
export const toolCount = toolGroups.reduce((n, g) => n + g.items.length, 0);
export const about = aboutData.entries;

// "7/120" → 7, 120
const [rank, classSize] = degree.classRank.split('/').map(Number);
export { rank, classSize };

// Projects for the sortable table: year from the meta line ("ML / AI · 2024 – Present")
export const projects = projectsData.entries.map(p => {
  const [field, when = ''] = p.meta.split(' · ');
  const year = (when.match(/\d{4}/) || [])[0] || '';
  return { ...p, field, when: when || '—', year: year ? Number(year) : 0, slug: slug(p.title) };
});
export const project = title => projects.find(p => p.title === title);

export function slug(s) {
  return s.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '');
}

// Sections of the article, in order. `sub` are level-3 headings.
export const SECTIONS = [
  { id: 'Education', title: 'Education', sub: [{ id: 'Certifications', title: 'Certifications' }] },
  { id: 'Career', title: 'Career', sub: [{ id: 'Zoomiez.io', title: 'Zoomiez.io (2025)' }, { id: 'Quest', title: 'Quest (2026–present)' }] },
  { id: 'Projects', title: 'Projects' },
  { id: 'Research', title: 'Research' },
  { id: 'Volunteering', title: 'Volunteering and extracurricular activities' },
  { id: 'Personal_life', title: 'Personal life' },
  { id: 'See_also', title: 'See also' },
  { id: 'References', title: 'References' },
  { id: 'External_links', title: 'External links' },
];

// References, numbered in the order they're first cited in the article.
export const REFS = [
  { id: 'about', text: <>Sajid, Hira. <q>About</q>. <a className="ext" href="https://hirasajid.dev/" target="_blank" rel="noopener noreferrer">hirasajid.dev</a>. Retrieved {EDITED}.</> },
  { id: 'quest', text: <><q>{quest.title}</q>. Quest. {quest.meta.split(' · ')[1]}. Portfolio entry, <i>Experience</i>.</> },
  { id: 'nust', text: <><q>{degree.title}</q>. National University of Sciences &amp; Technology. GPA {degree.gpa}, class rank {degree.classRank}.</> },
  { id: 'panda', text: <><q>{panda.title}</q>. <i>Research</i>. {panda.meta}.</> },
  { id: 'rmd', text: <><q>Rate My Dost</q>. <a className="ext" href={project('Rate My Dost').link} target="_blank" rel="noopener noreferrer">ratemydost.hirasajid.dev</a>. Retrieved {EDITED}.</> },
  { id: 'crafts', text: <><q>Crafts</q>. <a className="ext" href={crafts.link} target="_blank" rel="noopener noreferrer">{crafts.host}</a>. Retrieved {EDITED}.</> },
  { id: 'coursera', text: <>Coursera. <q>{certs.map(c => c.title).join('; ')}</q>. Certificates, {certs.at(-1).meta.split(' · ')[1]} – {certs[0].meta.split(' · ')[1]}.</> },
  { id: 'zoomiez', text: <><q>{zoomiez.title}</q>. Zoomiez.io. {zoomiez.meta.split(' · ')[1]}.</> },
  { id: 'tools', text: <><q>Tools</q>. Portfolio entry, <i>Experience: {quest.title}</i>. {toolGroups.length} groups, {toolCount} tools.</> },
  { id: 'github', text: <><a className="ext" href={GITHUB} target="_blank" rel="noopener noreferrer">{HANDLE}</a>. GitHub. Retrieved {EDITED}.</> },
  { id: 'volunteer', text: <><q>{volunteeringData.title}</q>. Portfolio entry, <i>{volunteeringData.sub}</i>.</> },
];
export const refNo = id => REFS.findIndex(r => r.id === id) + 1;

// Hover previews for links, like the encyclopedia's page previews.
// `to` is where the link goes: an anchor in the article or an outside page.
const W = 'https://en.wikipedia.org/wiki/';
export const PREVIEWS = {
  PANDA: { title: 'PANDA', desc: 'EEG-based infant pain detection', to: '#Research', text: panda.body, img: 'eeg' },
  Quest: { title: 'Quest', desc: 'Employer, ' + quest.meta.split(' · ')[1], to: '#Quest', text: quest.body, img: 'quest' },
  NUST: { title: 'National University of Sciences & Technology', desc: 'Public university in Islamabad', to: '#Education', text: degree.body, img: 'nust' },
  Zoomiez: { title: 'Zoomiez.io', desc: 'Edtech company · internship, 2025', to: '#Zoomiez.io', text: zoomiez.body, img: 'ocr' },
  RMD: { title: 'Rate My Dost', desc: 'Social voting platform (2025)', to: '#Projects', text: project('Rate My Dost').body, img: 'vote' },
  Voice: { title: 'Voice AI Agent', desc: 'Conversational AI / backend', to: '#Projects', text: project('Voice AI Agent').body, img: 'voice' },
  Crafts: { title: 'Crafts', desc: crafts.host, to: '#Personal_life', text: crafts.body, img: 'paper' },
  Islamabad: { title: 'Islamabad', desc: 'Capital city of Pakistan', to: W + 'Islamabad', text: 'Islamabad is the capital city of Pakistan, in the north of the country at the foot of the Margalla Hills.', img: 'city' },
  RAG: { title: 'Retrieval-augmented generation', desc: 'Technique for language models', to: W + 'Retrieval-augmented_generation', text: 'Retrieval-augmented generation (RAG) lets a large language model look things up in a set of documents before it answers, so its responses can cite sources.', img: 'docs' },
  EEG: { title: 'Electroencephalography', desc: 'Recording of brain activity', to: W + 'Electroencephalography', text: 'Electroencephalography (EEG) records the electrical activity of the brain, usually through electrodes placed on the scalp.', img: 'eeg' },
  ML: { title: 'Machine learning', desc: 'Field of artificial intelligence', to: W + 'Machine_learning', text: 'Machine learning is the study of algorithms that learn from data and generalise to unseen data, performing tasks without explicit instructions.', img: 'docs' },
};

// Revision history: each portfolio entry is an "edit", newest first.
// Size change = the length of the text that entry adds to the portfolio.
const len = e => [e.title, e.meta, e.body, ...(e.highlights || [])].join(' ').length;
// first month and first year named: "June – August 2025" → "June 2025", "2024 – Present" → "2024"
const when = meta => {
  const m = meta.match(/January|February|March|April|May|June|July|August|September|October|November|December/);
  const y = meta.match(/\d{4}/);
  return y ? (m ? `${m[0]} ${y[0]}` : y[0]) : '';
};
const order = s => {
  const [m, y] = s.split(' ');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return y ? Number(y) * 12 + months.indexOf(m) : Number(m) * 12;
};
const raw = [
  { date: EDITED, user: 'Hira', summary: 'Created Hirapedia: the portfolio as an encyclopedia article', bytes: about.map(len).reduce((a, b) => a + b, 0) },
  { date: 'December 2026', user: 'Hira', summary: 'Added Wallet and Wrapped 2026 to the designs navbox', bytes: 'Wallet · Wrapped 2026'.length, minor: true },
  ...experienceData.entries.filter(e => e !== degree).map(e => ({ date: when(e.meta), user: 'Hira', summary: `New job: ${e.title} at ${e.meta.split(' · ')[0]}`, bytes: len(e) })),
  ...projectsData.entries.filter(p => when(p.meta)).map(p => ({ date: when(p.meta), user: 'Hira', summary: `/* Projects */ added ${p.title}`, bytes: len(p) })),
  ...certs.map(c => ({ date: when(c.meta), user: 'Hira', summary: `/* Certifications */ ${c.title} (${c.meta.split(' · ')[0]})`, bytes: len(c), minor: true })),
  ...volunteering.map(v => ({ date: when(v.meta), user: 'Hira', summary: `/* Volunteering */ ${v.title}`, bytes: len(v), minor: true })),
];
// the first edit "creates the page"
export const HISTORY = raw
  .map((r, i) => ({ ...r, i }))
  .sort((a, b) => (a.date === EDITED ? -1 : b.date === EDITED ? 1 : order(b.date) - order(a.date) || a.i - b.i));
HISTORY.at(-1).summary = 'Created page: ' + HISTORY.at(-1).summary.replace(/^\/\* \w+ \*\/ /, '');
let total = 0;
for (let i = HISTORY.length - 1; i >= 0; i--) { total += HISTORY[i].bytes; HISTORY[i].size = total; }
