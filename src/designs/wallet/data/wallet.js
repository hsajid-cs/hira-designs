// What goes in the wallet. The text comes from portfolioData.js (a copy of
// hira-dev's), this file only decides which card or pass shows what.
import { aboutData, projectsData, experienceData, researchData, certificationsData, volunteeringData, hobbySitesData } from './portfolioData';

const quest = experienceData.entries.find(e => e.meta.startsWith('Quest'));
const intern = experienceData.entries.find(e => e.meta.startsWith('Zoomiez'));
const degree = experienceData.entries.find(e => e.gpa);

export const owner = {
  name: 'Hira Sajid',
  role: 'Software Engineer',
  city: 'Islamabad',
  country: 'Pakistan',
  github: 'https://github.com/hsajid-cs',
  handle: 'hsajid-cs',
};

// The three ID cards, in stack order (the last one sits in front).
export const cards = [
  {
    id: 'identity',
    label: 'Identity card',
    section: 'About me',
    rows: [
      ['Holder', owner.name],
      ['Profession', owner.role],
      ['Based in', `${owner.city}, ${owner.country}`],
      ['Identity no.', owner.handle, owner.github],
    ],
    about: aboutData.entries.map(e => e.body),
    likes: ['creative coding', 'arts & crafts', 'machine learning', 'making useful things', 'tiny ui details', 'a good to-do list'],
    // back of the card: has to fit, so it's the short version of the about text
    back: {
      about: 'NUST CS grad, way too into software engineering and ML: EEG models, AI workflows and full-stack apps real humans use.',
    },
  },
  {
    id: 'nust',
    label: 'NUST alumni card',
    section: 'Education',
    degree,
    stats: [['GPA', degree.gpa], ['Class rank', degree.classRank]],
    research: researchData.entries,
    certifications: certificationsData.entries,
    campus: volunteeringData.entries,
    back: {
      focus: 'AI/ML · software engineering · systems design',
      research: 'PANDA — EEG-based infant pain detection, 87.3% accuracy',
      campus: ['Decor Executive — NCSC, NUST', 'Decor Executive — NUST Cultural Fest', 'Volunteer — Shaukat Khanum Hospital'],
    },
  },
  {
    id: 'quest',
    label: 'questlab.pk employee card',
    section: 'Experience',
    job: quest,
    rows: [
      ['Designation', quest.title],
      ['Since', 'January 2026 · Present'],
      ['Office', 'Islamabad'],
    ],
    previously: intern,
    back: {
      does: [
        'AI workflows, RAG and async LLM jobs (n8n, LangChain, Celery)',
        'APIs: MLS feeds, ATTOM, Zoneomics, Mapbox, Twilio',
        'Ships on Azure, DigitalOcean and OVH with Docker',
      ],
      previously: 'AI Intern · Zoomiez.io · Jun – Aug 2025',
    },
  },
];

// Projects are receipts from "Hira's Code Shop": the stack is the line items,
// the result is the total.
const totals = {
  'Voice AI Agent': 'live on a Twilio line',
  PANDA: '87.3% accuracy',
  'Rate My Dost': 'live & voting',
  'AgriTech Lens': 'disease + soil CNN',
  MoodWave: '82% accuracy',
  'Pact AI': '7 screens shipped',
  Satiate: '10 pages, 3 devs',
};

export const receipts = projectsData.entries.map((p, i) => ({
  id: 'receipt-' + i,
  no: String(i + 1).padStart(4, '0'),
  total: totals[p.title] || 'shipped',
  ...p,
}));

// Coins: small milestones. Tap one to flip it.
export const coins = [
  { value: '3.74', label: 'GPA', back: 'BS CS · NUST', metal: 'gold' },
  { value: '7/120', label: 'class rank', back: '7th of 120 at NUST', metal: 'gold' },
  { value: '87.3%', label: 'PANDA', back: 'EEG pain model', metal: 'silver' },
  { value: '10+', label: 'workflows', back: 'n8n · Make.com', metal: 'bronze' },
  { value: 'DL', label: 'Coursera', back: 'Deep Learning · 2025', metal: 'silver' },
  { value: 'ML', label: 'Coursera', back: 'Machine Learning · 2024', metal: 'bronze' },
];

// This wallet is shown on designs.hirasajid.dev itself, so that site is live.
export const hobbySites = hobbySitesData.entries.map(s => (s.host === 'designs.hirasajid.dev' ? { ...s, live: true } : s));
