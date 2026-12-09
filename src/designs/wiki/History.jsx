import { useState } from 'react';
import { HISTORY, TITLE } from './data/wiki.jsx';

const fmt = n => n.toLocaleString('en-US');
const prevent = e => e.preventDefault();

// Revision history: every portfolio entry is an edit by Hira, newest first.
export default function History() {
  const [pick, setPick] = useState([0, 1]);
  const choose = (i, side) => setPick(p => (side ? [p[0], i] : [i, p[1]]));
  return (
    <div className="history">
      <p className="muted">For any version listed below, click on its date to view it. For more help, see <a href="#" onClick={prevent}>Help:Page history</a>.</p>
      <p className="legend">External tools: <a href="#" onClick={prevent}>Find addition/removal</a> · <a href="#" onClick={prevent}>Find edits by user</a> · <a href="#" onClick={prevent}>Page statistics</a></p>
      <p className="legend">(cur) = difference from current version, (prev) = difference from preceding version, <b>m</b> = minor edit, → = section edit</p>
      <div className="hist-bar">
        <button type="button" className="btn">Compare selected revisions</button>
        <span className="muted">(newest | oldest) View (newer 50 | older 50) (20 | <b>50</b> | 100 | 250 | 500)</span>
      </div>
      <ul className="hist">
        {HISTORY.map((r, i) => {
          const sec = r.summary.match(/^\/\* (.+?) \*\/ (.*)$/);
          return (
            <li key={i} className={i === 0 ? 'cur' : ''}>
              <span className="hist-links">
                ({i === 0 ? 'cur' : <a href="#" onClick={prevent}>cur</a>} | {i === HISTORY.length - 1 ? 'prev' : <a href="#" onClick={prevent}>prev</a>})
              </span>
              <input type="radio" name="oldid" aria-label={`Older revision: ${r.date}`} checked={pick[1] === i} onChange={() => choose(i, 1)} disabled={i === 0} />
              <input type="radio" name="diff" aria-label={`Newer revision: ${r.date}`} checked={pick[0] === i} onChange={() => choose(i, 0)} disabled={i === HISTORY.length - 1} />
              <a className="hist-date" href="?" >{r.date}</a>
              <a className="hist-user" href="#" onClick={prevent}>{r.user}</a>
              <span className="muted">(<a href="#" onClick={prevent}>talk</a> | <a href="#" onClick={prevent}>contribs</a>)</span>
              {r.minor && <abbr className="minor" title="This is a minor edit">m</abbr>}
              <span className="hist-size">{fmt(r.size)} bytes</span>
              <span className={'hist-diff ' + (r.bytes >= 500 ? 'big' : 'pos')}>+{fmt(r.bytes)}</span>
              <span className="hist-sum">
                {sec ? <>(<a href="#" onClick={prevent}>→{sec[1]}</a>: {sec[2]})</> : <>({r.summary})</>}
              </span>
              {i === 0 && <span className="tag">current</span>}
            </li>
          );
        })}
      </ul>
      <p className="muted">Revision history of “{TITLE}”: {HISTORY.length} edits by 1 user, oldest {HISTORY.at(-1).date}.</p>
    </div>
  );
}
