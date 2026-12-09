import { useContext, useMemo, useState } from 'react';
import {
  TITLE, GITHUB, HANDLE, photo, quest, zoomiez, degree, panda, certs, volunteering, crafts,
  toolGroups, toolCount, rank, classSize, projects, project,
} from './data/wiki.jsx';
import { WLink, RedLink, Ref, RefList, Section, H3, Art, MobileCtx } from './parts.jsx';

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const topPercent = Math.ceil((rank / classSize) * 100);

export default function Article() {
  // the mobile skin puts the infobox after the first paragraph
  const mobile = useContext(MobileCtx);
  return (
    <div className="article">
      <p className="hatnote">This article is about the software engineer. For her paper crafts, see <WLink to="Crafts">Crafts</WLink>.</p>

      <div className="ambox" role="note">
        <span className="ambox-icon" aria-hidden="true">
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#3366cc" /><text x="20" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" fontWeight="700" fill="#fff">i</text></svg>
        </span>
        <p>This <b>biography of a living person</b> is also a <b>portfolio</b>. You can help Hirapedia by <a className="ext" href={GITHUB} {...ext}>saying hi on GitHub</a>. <small className="muted">(December 2026)</small></p>
      </div>

      {!mobile && <Infobox />}

      <p>
        <b>Hira Sajid</b> is a software engineer and <WLink to="ML">machine learning</WLink> practitioner based in <WLink to="Islamabad" />.
        She is a junior software engineer at <WLink to="Quest" />, where she builds AI-powered workflows,{' '}
        <WLink to="RAG">retrieval-augmented generation</WLink> features, API integrations and deployed services.<Ref id="about" /><Ref id="quest" />
      </p>
      {mobile && <Infobox />}
      <p>
        Sajid studied computer science at the <WLink to="NUST">National University of Sciences &amp; Technology</WLink> (NUST), graduating
        with a GPA of {degree.gpa} and a class rank of {rank} out of {classSize}.<Ref id="nust" /> Her research project <WLink to="PANDA" /> detects
        infant pain from <WLink to="EEG">EEG</WLink> signals; its custom architecture reached 87.3% accuracy.<Ref id="panda" /> Her full-stack and AI work
        includes <WLink to="RMD">Rate My Dost</WLink>, a social voting platform,<Ref id="rmd" /> and a <WLink to="Voice">voice AI agent</WLink> that answers phone calls.
      </p>
      <p>
        Outside software she makes things &ldquo;out of paper and glue&rdquo;, shown in an interactive 3D gallery at <WLink to="Crafts">{crafts.host}</WLink>.<Ref id="crafts" />
      </p>


      <Section id="Education" title="Education">
        <p>
          Sajid earned a Bachelor of Science in computer science from <WLink to="NUST">NUST</WLink> in Islamabad, specialising in AI/ML,
          software engineering and systems design. She graduated with a GPA of {degree.gpa}, {ordinal(rank)} in a class of {classSize} (top {topPercent}%).
          Her university projects spanned EEG-based pain detection, computer vision, speech recognition and full-stack application development.<Ref id="nust" />
        </p>
        <H3 id="Certifications">Certifications</H3>
        <p>She completed three machine learning courses on Coursera:<Ref id="coursera" /></p>
        <ul>
          {certs.map(c => <li key={c.title}><i>{c.title}</i> ({c.meta.split(' · ')[1]})</li>)}
        </ul>
      </Section>

      <Section id="Career" title="Career">
        <H3 id="Zoomiez.io">Zoomiez.io (2025)</H3>
        <p>
          From June to August 2025 Sajid was an AI intern at <WLink to="Zoomiez">Zoomiez.io</WLink>, an edtech company in Islamabad, working on OCR,
          embeddings and search.<Ref id="about" /> She processed more than 200 academic documents through OCR pipelines, built automated MCQ explanation
          and extraction workflows with LLM APIs, and created FAISS retrieval pipelines over 1,000+ pages of textbook content. Her prompt-engineering
          tests improved output consistency by approximately 72%.<Ref id="zoomiez" />
        </p>
        <H3 id="Quest">Quest (2026–present)</H3>
        <p>
          In January 2026 she joined <WLink to="Quest" /> as a junior software engineer.<Ref id="quest" /> Her work there spans automation, real estate data,
          multimodal AI tools and integrations across external platforms. She has described the job as connecting AI pipelines, APIs and cloud services
          &ldquo;like a very nerdy friendship bracelet&rdquo;.<Ref id="about" />
        </p>
        <ul>{quest.highlights.map(h => <li key={h}>{h}</li>)}</ul>
        <div className="table-wrap">
          <table className="wikitable tools">
            <caption>Tools used at Quest<Ref id="tools" /></caption>
            <thead><tr><th scope="col">Area</th><th scope="col">Tools</th><th scope="col">Count</th></tr></thead>
            <tbody>
              {toolGroups.map(g => (
                <tr key={g.label}><th scope="row">{g.label}</th><td>{g.items.join(' · ')}</td><td className="num">{g.items.length}</td></tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row">Total</th><td /><td className="num"><b>{toolCount}</b></td></tr></tfoot>
          </table>
        </div>
      </Section>

      <Section id="Projects" title="Projects">
        <p>
          Sajid has built {projects.length} portfolio projects across machine learning, backend, web and mobile development. She publishes code on
          GitHub as <a className="ext" href={GITHUB} {...ext}>{HANDLE}</a>.<Ref id="github" />
        </p>
        <Projects />
      </Section>

      <Section id="Research" title="Research">
        <figure className="thumb right">
          <Art name="eeg" className="thumb-img" />
          <figcaption>EEG signals, the input to PANDA</figcaption>
        </figure>
        <p>
          Since 2024 Sajid has worked on <b>{panda.title}</b>, a layered machine-learning pipeline that detects pain in newborns from <WLink to="EEG">EEG</WLink> signals.
          Across more than 12,000 samples she benchmarked convolutional neural networks, transformer-based models and classical approaches; a
          custom-modified architecture reached 87.3% accuracy and F1-score.<Ref id="panda" />
        </p>
        <p>
          Her other machine-learning projects include <a href="#Projects">MoodWave</a>, a speech emotion recognition system (82% accuracy on 4,000 audio samples across five
          emotion classes), and <a href="#Projects">AgriTech Lens</a>, a CNN for plant disease and soil type detection.
        </p>
      </Section>

      <Section id="Volunteering" title="Volunteering and extracurricular activities">
        <p>At NUST Sajid served as decor executive for several campus societies and events, and volunteered at hospital and student-government events.<Ref id="volunteer" /></p>
        <ul className="cols">
          {volunteering.map(v => <li key={v.title}>{v.title.replace(' — ', ', ')} ({v.meta.replace('Campus Society · ', '')})</li>)}
        </ul>
      </Section>

      <Section id="Personal_life" title="Personal life">
        <p>
          Sajid describes herself as a computer science graduate &ldquo;who got way too into software engineering and machine learning&rdquo;.<Ref id="about" /> Away from
          the keyboard she makes paper crafts, shown off in a 3D gallery built with {crafts.tags.map(t => NAMES[t] || t).join(', ').replace(/, ([^,]*)$/, ' and $1')}.<Ref id="crafts" /> Her
          design experiments, including this article, are collected at <a className="ext" href="/" {...ext}>designs.hirasajid.dev</a>.
        </p>
      </Section>

      <Section id="See_also" title="See also">
        <ul className="cols">
          <li><a href="/" {...ext}>Hira Designs</a>, the whiteboard of all her designs</li>
          <li><a href="/designs/google-profile/" {...ext}>Hira Sajid (Google Profile)</a></li>
          <li><a href="/designs/web-2009/" {...ext}>HIRA.NET 2009</a></li>
          <li><a href="/designs/wallet/" {...ext}>Wallet (portfolio)</a></li>
          <li><a href="/designs/wrapped/" {...ext}>Wrapped 2026</a></li>
          <li><RedLink>List of paper crafts by Hira Sajid</RedLink></li>
        </ul>
      </Section>

      <Section id="References" title="References">
        <RefList />
      </Section>

      <Section id="External_links" title="External links">
        <ul>
          <li><a className="ext" href="https://hirasajid.dev/" {...ext}>Official website</a></li>
          <li><a className="ext" href={GITHUB} {...ext}>{HANDLE}</a> on GitHub</li>
          <li><a className="ext" href={crafts.link} {...ext}>Crafts</a>, a 3D gallery of paper crafts</li>
          <li><a className="ext" href={project('Rate My Dost').link} {...ext}>Rate My Dost</a></li>
        </ul>
        <Navbox />
      </Section>

      <div className="catlinks">
        <a href="#" onClick={e => e.preventDefault()}>Categories</a>:{' '}
        {['Living people', 'NUST alumni', 'Software engineers from Islamabad', 'Machine learning practitioners', 'Paper crafters', 'Quest people', 'Articles that are also portfolios']
          .map((c, i) => <span key={c}>{i > 0 && ' | '}<a href="#" onClick={e => e.preventDefault()}>{c}</a></span>)}
      </div>
    </div>
  );
}

const NAMES = { react: 'React', vite: 'Vite', 'framer motion': 'Framer Motion' };
const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

function Infobox() {
  const rows = [
    ['Education', <><WLink to="NUST">NUST</WLink> (BS Computer Science)</>],
    ['Occupation', 'Software engineer'],
    ['Employer', <WLink to="Quest" />],
    ['Known for', <ul className="plain"><li><WLink to="PANDA" /></li><li><WLink to="Voice">Voice AI Agent</WLink></li><li><WLink to="RMD">Rate My Dost</WLink></li></ul>],
    ['Residence', <WLink to="Islamabad" />],
    ['GPA', <>{degree.gpa} (rank {degree.classRank})</>],
    ['Website', <a className="ext" href="https://hirasajid.dev/" {...ext}>hirasajid.dev</a>],
  ];
  return (
    <table className="infobox">
      <tbody>
        <tr><th colSpan={2} scope="col" className="infobox-above">{TITLE}</th></tr>
        <tr><td colSpan={2} className="infobox-image">
          <img src={photo} alt="Hira Sajid" width="220" height="260" />
          <div className="infobox-caption">Sajid, software engineer</div>
        </td></tr>
        {rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
      </tbody>
    </table>
  );
}

// Sortable table, like the encyclopedia's: click a heading to sort, again to reverse.
function Projects() {
  const [sort, setSort] = useState({ key: null, dir: 1 });
  const rows = useMemo(() => {
    if (!sort.key) return projects;
    return [...projects].sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      if (!x !== !y) return x ? -1 : 1; // blank cells (no year) stay at the bottom either way
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [sort]);
  const head = (key, label) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="sort" onClick={() => setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 }))}>
        {label}<span className={'sort-ic' + (sort.key === key ? (sort.dir > 0 ? ' asc' : ' desc') : '')} aria-hidden="true" />
      </button>
    </th>
  );
  return (
    <div className="table-wrap">
      <table className="wikitable sortable">
        <caption>Selected projects</caption>
        <thead><tr>{head('title', 'Project')}{head('year', 'Year')}{head('field', 'Field')}<th scope="col">Technologies</th><th scope="col">Notes</th></tr></thead>
        <tbody>
          {rows.map(p => (
            <tr key={p.title} id={'project-' + p.slug}>
              <th scope="row">{p.link ? <a className="ext" href={p.link} {...ext}>{p.title}</a> : p.title}</th>
              <td className="num">{p.when}</td>
              <td>{p.field}</td>
              <td className="tags">{p.tags.join(', ')}</td>
              <td>{p.body.split(/(?<=\.)\s/)[0]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Navbox() {
  const [open, setOpen] = useState(true);
  const groups = [
    ['Projects', projects.map(p => <a key={p.title} href="#Projects">{p.title}</a>)],
    ['Work', [<a key="q" href="#Quest">Quest</a>, <a key="z" href="#Zoomiez.io">Zoomiez.io</a>]],
    ['Education', [<a key="n" href="#Education">NUST</a>, ...certs.map(c => <a key={c.title} href="#Certifications">{c.title}</a>)]],
    ['Designs', [
      <a key="gp" href="/designs/google-profile/" {...ext}>Google Profile</a>,
      <a key="09" href="/designs/web-2009/" {...ext}>HIRA.NET 2009</a>,
      <a key="w" href="/designs/wallet/" {...ext}>Wallet</a>,
      <a key="wr" href="/designs/wrapped/" {...ext}>Wrapped 2026</a>,
      <b key="hp">Hirapedia</b>,
    ]],
    ['Elsewhere', [<a key="c" className="ext" href={crafts.link} {...ext}>Crafts</a>, <a key="g" className="ext" href={GITHUB} {...ext}>GitHub</a>]],
  ];
  return (
    <div className="navbox" role="navigation" aria-label="Hira Sajid navigation box">
      <div className="navbox-title">
        <span className="vte" aria-hidden="true">v · t · e</span>
        <span>{TITLE}</span>
        <button type="button" className="link-btn" onClick={() => setOpen(o => !o)}>[{open ? 'hide' : 'show'}]</button>
      </div>
      {open && groups.map(([label, items]) => (
        <div className="navbox-row" key={label}>
          <div className="navbox-group">{label}</div>
          <div className="navbox-list">{items.map((it, i) => <span key={i}>{i > 0 && <span className="dot"> · </span>}{it}</span>)}</div>
        </div>
      ))}
    </div>
  );
}
