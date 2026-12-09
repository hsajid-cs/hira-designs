import { GITHUB, TITLE, SITE } from './data/wiki.jsx';

// Talk:Hira Sajid. Light-hearted threads about the article; replies point
// back to facts in the article, never new ones.
const sig = (user, when) => <span className="sig"> — <a href="#" onClick={e => e.preventDefault()}>{user}</a> (<a href="#" onClick={e => e.preventDefault()}>talk</a>) {when} (UTC)</span>;

const THREADS = [
  {
    title: 'Is she hireable?',
    posts: [
      [0, <>Asking for a friend who runs an engineering team. The infobox says she works at Quest. Is she open to saying hi?</>, 'Recruiter42', '10:14, 2 December 2026'],
      [1, <>Yes ♡ Very much so. Say hi on <a className="ext" href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>; see § External links.</>, 'Hira', '10:31, 2 December 2026'],
      [2, <>Same answer as the Google Profile design gives when you search "is hira hireable". Marking as answered.</>, 'PaperGlueFan', '11:02, 2 December 2026'],
    ],
  },
  {
    title: '87.3% — citation needed?',
    closed: 'Resolved: source added.',
    posts: [
      [0, <>The lead says PANDA reached 87.3% accuracy. Is there a source for that, and is it accuracy or F1?</>, 'CitationBot9000', '08:45, 5 December 2026'],
      [1, <>Both. The research entry says "87.3% accuracy and F1-score" across 12,000+ EEG samples. Cited it in § Research.</>, 'Hira', '09:20, 5 December 2026'],
    ],
  },
  {
    title: 'Requested move: Hira Sajid → Hira Sajid (software engineer)',
    closed: 'The result of the move request was: not moved.',
    posts: [
      [0, <><b>Support</b>. The article also covers paper crafts, so the title should say which Hira this is.</>, 'TidyTitles', '16:05, 6 December 2026'],
      [1, <><b>Oppose</b>. It's the same Hira. The crafts are already covered in § Personal life, with a hatnote at the top.</>, 'PaperGlueFan', '17:40, 6 December 2026'],
      [1, <><b>Oppose</b>, per above. Also, the red link for <i>List of paper crafts</i> is a very good idea for a new page.</>, 'Recruiter42', '18:12, 6 December 2026'],
    ],
  },
  {
    title: 'Is "a very nerdy friendship bracelet" encyclopedic?',
    posts: [
      [0, <>§ Career describes API integration as "like a very nerdy friendship bracelet". Should this be reworded in a more neutral tone?</>, 'TidyTitles', '13:27, 8 December 2026'],
      [1, <>It's a direct quote from the subject's own about text, so it stays as written, in quotation marks.</>, 'CitationBot9000', '13:50, 8 December 2026'],
      [2, <>Keep. It's also accurate.</>, 'Hira', '14:03, 8 December 2026'],
    ],
  },
];

export const TALK_TOC = THREADS.map((t, i) => ({ id: 'talk-' + (i + 1), title: t.title.replace(/:.*/, '') }));

export default function Talk() {
  return (
    <div className="talk">
      <div className="tmbox">
        <p>This is the <b>talk page</b> for discussing improvements to the <a href="?">{TITLE}</a> article.<br />This is <i>not a forum</i> for general discussion of the article's subject.</p>
        <ul>
          <li>Put new text under old text. <a href="#" onClick={e => e.preventDefault()}>Click here to start a new topic.</a></li>
          <li>Please sign your posts by typing four tildes (~~~~).</li>
        </ul>
        <p className="tmbox-rules"><b>Article policies:</b> Be polite · Assume good faith · Be welcoming to recruiters</p>
      </div>
      <div className="tmbox project">
        <span className="tmbox-badge" aria-hidden="true">H</span>
        <p>This article is rated <b>Hire-class</b> on {SITE.name}'s content assessment scale.<br />It is of interest to the following WikiProjects: <b>Software engineering</b> (High) · <b>Machine learning</b> (High) · <b>Paper crafts</b> (Mid)</p>
      </div>
      {THREADS.map((t, i) => (
        <section key={t.title} className="thread">
          <h2 id={TALK_TOC[i].id}>{t.title}</h2>
          <div className="thread-meta">Latest comment: {t.posts.at(-1)[3].replace(/^\d\d:\d\d, /, '')} · {t.posts.length} comments · {new Set(t.posts.map(p => p[2])).size} people in discussion</div>
          {t.closed && <div className="closed">{t.closed}</div>}
          {t.posts.map(([depth, text, user, when], i) => (
            <p key={i} className="post" style={{ '--d': depth }}>{text}{sig(user, when)}</p>
          ))}
        </section>
      ))}
    </div>
  );
}

