// What goes in the Wrapped. The text comes from portfolioData.js (a copy of
// hira-dev's); this file only decides which slide shows what. Every number
// here is from that data (or counted from it), nothing is made up.
import { aboutData, projectsData, experienceData, certificationsData, volunteeringData, hobbySitesData } from './portfolioData';

const quest = experienceData.entries.find(e => e.meta.startsWith('Quest'));
const degree = experienceData.entries.find(e => e.gpa);
const project = name => projectsData.entries.find(p => p.title === name);

export const owner = {
  name: 'Hira Sajid',
  role: 'Software Engineer',
  city: 'Islamabad',
  github: 'https://github.com/hsajid-cs',
  handle: 'hsajid-cs',
};

export const YEAR = 2026;

// Days at Quest this year. She joined in January 2026, so it's days since 1 January,
// rounded down to a ten and shown with a "+", so it never overstates.
export function questDays(now = new Date()) {
  const start = new Date(YEAR, 0, 1);
  const end = new Date(Math.min(now, new Date(YEAR, 11, 31)));
  const days = Math.floor((end - start) / 864e5) + 1;
  return Math.max(10, Math.floor(days / 10) * 10);
}

// "connecting ai pipelines, apis and cloud stuff like a very nerdy friendship bracelet"
export const questBlurb = (aboutData.entries[1].body.match(/at Quest, ([^.]+)\./) || [, 'connecting ai pipelines, apis and cloud stuff'])[1];

// "Top artists": the ranked projects. `art` picks the generated cover.
export const topProjects = [
  { ...project('PANDA'), art: 0, short: 'EEG infant pain detection' },
  { ...project('Voice AI Agent'), art: 1, short: 'Takes calls, answers questions' },
  { ...project('Rate My Dost'), art: 2, short: 'Social voting, real-time ranks' },
  { ...project('MoodWave'), art: 3, short: 'Speech emotion recognition' },
  { ...project('AgriTech Lens'), art: 4, short: 'Plant disease + soil detection' },
];

// The #1 project (PANDA), "top song" style.
export const topProject = {
  ...topProjects[0],
  stats: [
    { value: 87, after: '.3%', label: 'accuracy & F1' },
    { value: 12, after: 'K+', label: 'EEG samples' },
    { value: 2024, after: '', label: 'on repeat since', plain: true },
  ],
};

// "Top genres": quest's tool groups, ranked by how many tools are in each.
export const genres = quest.toolGroups
  .map(g => ({ label: g.label, short: g.label === 'Communications & auth' ? 'Comms & auth' : g.label.split(' & ')[0], count: g.items.length, items: g.items }))
  .sort((a, b) => b.count - a.count);
export const toolCount = genres.reduce((n, g) => n + g.count, 0);

// "By the numbers": straight from the experience entries.
export const numbers = [
  { value: 10, after: '+', label: 'workflows built', sub: 'n8n, Make.com and LangChain pipelines at Quest' },
  { value: 200, after: '+', label: 'documents OCR’d', sub: 'academic papers through OCR pipelines at Zoomiez' },
  { value: 1000, after: '+', label: 'textbook pages indexed', sub: 'FAISS retrieval for an edtech product' },
  { value: 72, after: '%', label: 'more consistent output', sub: 'roughly, from prompt engineering tests', approx: true },
];

// "Listening personality", but for code. Built from the about text.
export const personality = {
  name: 'The Bracelet Builder',
  line: 'a computer science grad who got way too into software engineering and machine learning.',
  aura: ['curious', 'crafty'],
  traits: [
    { title: 'Connector', text: 'APIs, pipelines and cloud, tied into one thing' },
    { title: 'Automator', text: 'builds ai workflows that do the boring stuff' },
    { title: 'Maker', text: 'paper, glue and campus decor duty' },
  ],
};

// "The album": the degree, with certifications as bonus tracks.
export const album = {
  title: degree.title,
  label: 'NUST · SEECS',
  tracks: [
    { name: 'GPA', value: degree.gpa },
    { name: 'Class rank', value: degree.classRank.replace('/', ' / ') },
    { name: 'PANDA (research)', value: '87.3%' },
  ],
  bonus: certificationsData.entries.map(c => ({ name: c.title, value: c.meta.split(' · ')[1] })),
  // 7 of 120 = top 6%
  topPercent: Math.ceil((parseInt(degree.classRank) / parseInt(degree.classRank.split('/')[1])) * 100),
};

// "Side quests": volunteering, plus the crafts site in heavy rotation.
export const sideQuests = volunteeringData.entries.slice(0, 5).map(v => {
  const [role, place] = v.title.split(' — ');
  return { role, place, when: v.meta.replace(/^Campus Society · /, '') };
});
export const crafts = hobbySitesData.entries.find(s => s.title === 'Crafts');

export const links = [
  { label: 'GitHub', href: owner.github },
  { label: 'Crafts', href: crafts.link },
  { label: 'Rate My Dost', href: project('Rate My Dost').link },
];
