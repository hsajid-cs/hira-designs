// Search-bar easter eggs, in the spirit of googling "askew".
// fx: a class put on the page wrapper. once: removed again after `ms`.
// banner: a small answer card shown above the results.
export const eggs = [
  { match: /\baskew\b|\btilt\b/, fx: 'fx-askew' },
  { match: /barrel roll|\bz or r twice\b/, fx: 'fx-barrel', once: true, ms: 1600 },
  { match: /upside ?down|flip (the )?page/, fx: 'fx-upside' },
  { match: /\bblink\b/, fx: 'fx-blink' },
  { match: /hira in (199\d|200\d)|\bretro\b|geocities/, fx: 'fx-retro' },
  { match: /\brecursion\b/, banner: { kind: 'didyoumean', text: 'recursion' } },
  { match: /flip a coin|coin flip|heads or tails/, banner: { kind: 'coin' } },
  { match: /hire|hireable|open to work|available/, banner: { kind: 'hire' } },
  { match: /\bbubbles?\b|\bhearts?\b/, banner: { kind: 'hearts' } },
];

export const suggestions = [
  'hira sajid',
  'hira sajid projects',
  'is hira hireable',
  'askew',
  'do a barrel roll',
  'hira in 2003',
  'upside down',
  'blink',
  'recursion',
  'flip a coin',
  'hearts',
];

export function findEgg(query) {
  const q = query.toLowerCase().trim();
  return eggs.find(e => e.match.test(q)) || null;
}
