import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

// The floating UI around the canvas, like Figma's minimised UI.

function useClickAway(open, close) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (!ref.current?.contains(e.target)) close(); };
    const onKey = e => { if (e.key === 'Escape') { close(); ref.current?.querySelector('button')?.focus(); } };
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey); };
  }, [open, close]);
  return ref;
}

const nodeIcon = { frame: Icon.frame, sticky: Icon.sticky, section: Icon.section };

export function FilePanel({ board, open, onToggle, selected, onPick }) {
  const { sections, byId } = board;
  const [collapsed, setCollapsed] = useState({});

  return <div className={'wb-panel wb-file' + (open ? ' open' : '')}>
    <div className="wb-file-head">
      <span className="wb-logo" aria-hidden="true">
        {/* pen nib: same mark as the tab icon (public/icon-pen.svg) */}
        <svg viewBox="0 0 32 32"><path d="M16 5.5 24 15l-4.6 11h-6.8L8 15z" fill="#fff" /><path d="M16 5.5v10" stroke="#c04bd0" strokeWidth="1.6" strokeLinecap="round" /><circle cx="16" cy="17" r="1.9" fill="#c04bd0" /></svg>
      </span>
      <div className="wb-file-name">
        <strong>Hira Designs</strong>
        <span>Drafts <Icon.chevron /></span>
      </div>
      <button type="button" className="wb-icon-btn" onClick={onToggle} aria-expanded={open} aria-label={open ? 'Hide layers' : 'Show layers'} title="Show/hide UI layers">
        <Icon.sidebar size={18} />
      </button>
    </div>

    {open && <div className="wb-layers">
      <div className="wb-layers-group">
        <div className="wb-layers-title">Pages</div>
        <div className="wb-layer page active">Designs</div>
      </div>
      <div className="wb-layers-group grow">
        <div className="wb-layers-title">Layers</div>
        <ul role="tree" aria-label="Layers">
          {sections.map(s => <li key={s.id} role="treeitem" aria-expanded={!collapsed[s.id]}>
            <div className={'wb-layer' + (selected.includes(s.id) ? ' selected' : '')}>
              <button type="button" className="wb-twisty" onClick={() => setCollapsed(c => ({ ...c, [s.id]: !c[s.id] }))} aria-label={collapsed[s.id] ? 'Expand' : 'Collapse'}>
                <Icon.caret className={collapsed[s.id] ? '' : 'down'} />
              </button>
              <button type="button" className="wb-layer-pick" onClick={() => onPick(s.id)}>
                <Icon.section size={14} /> <span>{s.name}</span>
              </button>
            </div>
            {!collapsed[s.id] && <ul role="group">
              {s.children.map(id => {
                const n = byId[id];
                const I = nodeIcon[n.type];
                return <li key={id} role="treeitem">
                  <button type="button" className={'wb-layer child' + (selected.includes(id) ? ' selected' : '')} onClick={() => onPick(id)}>
                    <I size={14} /> <span>{n.short || n.name}</span>
                  </button>
                </li>;
              })}
            </ul>}
          </li>)}
        </ul>
      </div>
    </div>}
  </div>;
}

const ZOOM_ITEMS = [
  ['in', 'Zoom in', 'Ctrl +'],
  ['out', 'Zoom out', 'Ctrl −'],
  ['fit', 'Zoom to fit', 'Shift 1'],
  ['selection', 'Zoom to selection', 'Shift 2'],
  ['50', 'Zoom to 50%', ''],
  ['100', 'Zoom to 100%', 'Shift 0'],
  ['200', 'Zoom to 200%', ''],
];

export function TopRight({ zoom, onZoom, onShare }) {
  const [menu, setMenu] = useState(false);
  const ref = useClickAway(menu, () => setMenu(false));

  return <div className="wb-panel wb-topright">
    <div className="wb-avatars" aria-label="Viewing: Hira">
      <span className="wb-avatar" title="Hira (owner)">H</span>
      <span className="wb-avatar you" title="You">Y</span>
    </div>
    <button type="button" className="wb-share" onClick={onShare}>Share</button>
    <div className="wb-zoom" ref={ref}>
      <button type="button" className="wb-zoom-btn" onClick={() => setMenu(m => !m)} aria-haspopup="menu" aria-expanded={menu}>
        {Math.round(zoom * 100)}% <Icon.chevron />
      </button>
      {menu && <div className="wb-menu" role="menu">
        {ZOOM_ITEMS.map(([k, label, key], i) => <button key={k} type="button" role="menuitem" className={i === 4 ? 'sep' : ''} onClick={() => { onZoom(k); setMenu(false); }}>
          <span>{label}</span><kbd>{key}</kbd>
        </button>)}
      </div>}
    </div>
  </div>;
}

const TOOLS = [
  ['move', 'Move', 'V', Icon.move],
  ['hand', 'Hand tool', 'H', Icon.hand],
  ['frame', 'Frame', 'F', Icon.frame],
  ['rect', 'Rectangle', 'R', Icon.rect],
  ['pen', 'Pen', 'P', Icon.pen],
  ['text', 'Text', 'T', Icon.text],
  ['comment', 'Comment', 'C', Icon.comment],
];

export function Toolbar({ tool, onTool }) {
  return <div className="wb-panel wb-toolbar" role="toolbar" aria-label="Tools">
    {TOOLS.map(([id, label, key, I], i) => <button
      key={id}
      type="button"
      className={'wb-tool' + (tool === id ? ' active' : '') + (i === 2 || i === 6 ? ' gap' : '')}
      onClick={() => onTool(id)}
      aria-pressed={tool === id}
      title={`${label} (${key})`}
      aria-label={label}
    >
      <I size={22} />
    </button>)}
  </div>;
}

const HELP = [
  ['Pan', 'Scroll · Space + drag · H'],
  ['Zoom', 'Ctrl + scroll · pinch'],
  ['Zoom to fit', 'Shift 1'],
  ['Zoom to selection', 'Shift 2'],
  ['Zoom to a frame', 'Double-click it · Enter'],
  ['Select all frames', 'Ctrl A'],
  ['Deselect / close', 'Esc'],
];

export function Help() {
  const [open, setOpen] = useState(false);
  const ref = useClickAway(open, () => setOpen(false));
  return <div className="wb-help" ref={ref}>
    {open && <div className="wb-panel wb-help-card" role="dialog" aria-label="Keyboard shortcuts">
      <strong>Getting around</strong>
      <dl>{HELP.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div>}
    <button type="button" className="wb-panel wb-help-btn" onClick={() => setOpen(o => !o)} aria-label="Help and shortcuts" aria-expanded={open}>
      <Icon.help size={20} />
    </button>
  </div>;
}

// Phones only, in place of the toolbar: walk through the file one step at a
// time (each design's notes, then each frame), or go back to everything.
export function Navigator({ steps, current, pos, designs, onStep, onOverview }) {
  const step = steps[current];
  // from the overview, carry on from the last step you were on
  const at = current >= 0 ? current : pos;
  const prev = at - 1, next = at + 1;
  return <nav className="wb-panel wb-nav" aria-label="Walk through the designs">
    <button type="button" className="wb-icon-btn" onClick={onOverview} aria-label="Show everything" title="Show everything">
      <Icon.overview size={20} />
    </button>
    <span className="wb-nav-sep" aria-hidden="true" />
    <button type="button" className="wb-icon-btn" onClick={() => onStep(prev)} disabled={prev < 0} aria-label="Previous">
      <Icon.prev size={20} />
    </button>
    <div className="wb-nav-label" aria-live="polite">
      {step
        ? <><strong>{step.section}</strong><span>{step.label} · {current + 1}/{steps.length}</span></>
        : <><strong>Hira Designs</strong><span>{designs} designs · tap › to walk through</span></>}
    </div>
    <button type="button" className="wb-icon-btn" onClick={() => onStep(next)} disabled={next >= steps.length} aria-label="Next">
      <Icon.next size={20} />
    </button>
  </nav>;
}

export function Toast({ message }) {
  return <div className={'wb-toast' + (message ? ' show' : '')} role="status" aria-live="polite">{message}</div>;
}
