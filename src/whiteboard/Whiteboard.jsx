import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buildBoard, boundsOf, TITLE } from './board';
import { FilePanel, TopRight, Toolbar, Help, Toast, Navigator } from './Chrome';
import './whiteboard.css';

const MIN_Z = 0.01;
const MAX_Z = 8;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// room the floating UI takes, so "fit" never hides things under it
const INSET = { top: 76, right: 32, bottom: 96, left: 32 };
// Phones (a narrow screen) get a column of sections, a slimmer inset and the
// navigator instead of the desktop toolbar. See PHONE in whiteboard.css too.
const PHONE = '(max-width: 640px)';
const PHONE_INSET = { top: 64, right: 12, bottom: 88, left: 12 };
const SMALL_Z = 0.15; // on phones, pins, the cursor and frame labels wait until you zoom in this far

function useMedia(query) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const onChange = () => setOn(m.matches);
    m.addEventListener('change', onChange);
    onChange();
    return () => m.removeEventListener('change', onChange);
  }, [query]);
  return on;
}
const VIEW_ONLY = new Set(['frame', 'rect', 'pen', 'text', 'comment']);
const LIVE_Z = 0.3;  // zoomed in at least this far, the frames on screen load their live page
const MAX_LIVE = 3;  // ...but never more than this many at once (closest to the centre first)
const NO_LIVE = new Set();
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- canvas nodes (world space; labels and pins counter-scale with --z) ----------

// A frame shows its page at full length, the way a Figma frame holds a whole screen.
// Like Figma, it is drawn from a snapshot image (public/snapshots, made by
// `npm run snapshots`); the live page is only loaded while you're zoomed in on
// the frame (`live`), so the board never runs 18 websites at once. Frames with
// no snapshot, and animated frames, are always live.
//
// A live frame measures its page at the device's screen height, so pages using
// min-height: 100vh can't grow into whatever height the frame had before, and
// measures again whenever the page changes (so frames shrink too).
const Frame = memo(function Frame({ node, selected, hovered, onHeight, onSnapError, snap, live }) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [snapLoaded, setSnapLoaded] = useState(false);

  const measure = useCallback(() => {
    const frame = ref.current;
    const doc = frame?.contentDocument;
    if (!doc?.documentElement) return;
    const current = frame.style.height;
    frame.style.height = node.screenH + 'px'; // reading layout below happens at this height
    const h = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0);
    frame.style.height = current;
    if (h) onHeight(node.id, h);
  }, [node.id, node.screenH, onHeight]);

  // re-measure when the page's DOM or styles change (e.g. after an edit)
  const watch = useRef(null);
  const timers = useRef([]);
  const mutationTimer = useRef(0);
  useEffect(() => {
    if (live) return;
    setLoaded(false);
    watch.current?.disconnect();
    timers.current.forEach(clearTimeout);
    clearTimeout(mutationTimer.current);
  }, [live]);
  useEffect(() => () => { watch.current?.disconnect(); timers.current.forEach(clearTimeout); clearTimeout(mutationTimer.current); }, []);

  const onLoad = () => {
    setLoaded(true);
    // a still frame, like a design file: endless animations (tickers, blinking text) would
    // keep the whole canvas repainting. Animated frames keep theirs.
    const d = ref.current?.contentDocument;
    if (d && !node.animated) {
      const st = d.createElement('style');
      st.textContent = '*,*::before,*::after{animation-play-state:paused!important}';
      d.head.appendChild(st);
    }
    measure();
    // fonts and images can still change the length after load
    timers.current.forEach(clearTimeout);
    timers.current = [400, 1200, 2500].map(ms => setTimeout(measure, ms));
    const doc = ref.current?.contentDocument;
    if (!doc) return;
    watch.current?.disconnect();
    watch.current = new MutationObserver(() => { clearTimeout(mutationTimer.current); mutationTimer.current = setTimeout(measure, 250); });
    watch.current.observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
  };

  return <div
    className={'wb-frame' + (selected ? ' selected' : '') + (hovered ? ' hovered' : '')}
    style={{ left: node.x, top: node.y, width: node.w, height: node.h, '--w': node.w }}
  >
    <div className="wb-frame-label" data-node={node.id}>{node.short}</div>
    {/* every frame can be opened on its own, in the state it shows */}
    <a className="wb-frame-open" href={node.src} target="_blank" rel="noopener" data-ui title={`Open "${node.short}" in a new tab`} aria-label={`Open ${node.name} in a new tab`}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5h5v5M9.5 2.5l-7 7" /></svg>
    </a>
    {/* the page is clipped to the frame; the name and open link above it are not */}
    <div className="wb-frame-body">
      {snap && <img className="wb-frame-snap" src={snap.src} alt="" draggable={false} decoding="async" onError={() => onSnapError(node.id)} onLoad={() => setSnapLoaded(true)} style={{ width: node.w }} />}
      {live && <iframe ref={ref} src={node.src} title={node.name} tabIndex={-1} inert onLoad={onLoad} className={loaded ? 'ready' : ''} style={{ width: node.w, height: node.h }} />}
      {!loaded && !snapLoaded && <div className="wb-frame-loading" aria-hidden="true" />}
    </div>
    <div className="wb-frame-hit" data-node={node.id} />
  </div>;
});

function Section({ node, selected }) {
  return <div className={'wb-section' + (selected ? ' selected' : '')} style={{ left: node.x, top: node.y, width: node.w, height: node.h }}>
    <div className="wb-section-title" data-node={node.id}>
      {node.name}
      {node.isNew && <span className="wb-new">New</span>}
      <a className="wb-open" href={node.src} target="_blank" rel="noopener" data-ui title="Open this design on its own page">Open ↗</a>
    </div>
  </div>;
}

function Sticky({ node, selected, hovered }) {
  return <div
    className={`wb-sticky ${node.color}` + (selected ? ' selected' : '') + (hovered ? ' hovered' : '')}
    data-node={node.id}
    style={{ left: node.x, top: node.y, width: node.w, height: node.h, '--rot': node.rot + 'deg' }}
  >
    <p>{node.text}</p>
    <span className="wb-sticky-author">Hira Sajid</span>
  </div>;
}

function Comment({ node, open, onToggle }) {
  return <div className={'wb-comment' + (open ? ' open' : '')} style={{ left: node.x, top: node.y }} data-ui>
    <button type="button" className="wb-pin" onClick={onToggle} aria-expanded={open} aria-label="Comment from Hira">
      <span>H</span>
    </button>
    {open && <div className="wb-thread" role="dialog" aria-label="Comment thread">
      <div className="wb-thread-head">
        <span className="wb-avatar">H</span>
        <strong>Hira Sajid</strong>
        <time>{node.ago}</time>
      </div>
      <p>{node.text}</p>
      <div className="wb-reply" aria-disabled="true">Reply…</div>
    </div>}
  </div>;
}

const Board = memo(function Board({ board, selected, hovered, openComment, setOpenComment, onHeight, onSnapError, snaps, live }) {
  const isSel = id => selected.includes(id);
  const of = type => board.nodes.filter(n => n.type === type);
  // the "Hira" cursor hovers over the newest design
  const fresh = board.sections.find(s => s.isNew) || board.sections[board.sections.length - 1];
  return <>
    <div className="wb-title" style={{ left: TITLE.x, top: TITLE.y }}>
      <h1>{TITLE.text}</h1>
      <p>{TITLE.sub}</p>
    </div>
    {of('section').map(n => <Section key={n.id} node={n} selected={isSel(n.id)} />)}
    {snaps && of('frame').map(n => <Frame key={n.id} node={n} selected={isSel(n.id)} hovered={hovered === n.id} onHeight={onHeight} onSnapError={onSnapError} snap={snaps[n.id]} live={live.has(n.id)} />)}
    {of('sticky').map(n => <Sticky key={n.id} node={n} selected={isSel(n.id)} hovered={hovered === n.id} />)}
    {of('comment').map(n => <Comment key={n.id} node={n} open={openComment === n.id} onToggle={() => setOpenComment(c => (c === n.id ? null : n.id))} />)}
    {fresh && <div className="wb-cursor" aria-hidden="true" style={{ left: fresh.x + 1900, top: fresh.y + 700 }}>
      <svg width="18" height="20" viewBox="0 0 18 20"><path d="M1 1l15 8.5-6.6 1.6L6.3 18z" /></svg>
      <span>Hira</span>
    </div>}
  </>;
});

function SelectionBox({ board, ids }) {
  const nodes = ids.map(id => board.byId[id]).filter(Boolean);
  if (!nodes.length) return null;
  const b = boundsOf(nodes);
  return <div className="wb-selection" style={{ left: b.x, top: b.y, width: b.w, height: b.h }} aria-hidden="true">
    {['nw', 'ne', 'sw', 'se'].map(c => <i key={c} className={c} />)}
    <span className="wb-size">{Math.round(b.w)} × {Math.round(b.h)}</span>
  </div>;
}

// ---------- the canvas ----------

export default function Whiteboard() {
  const viewRef = useRef(null);
  const [cam, setCam] = useState({ x: 0, y: 0, z: 0.05 });
  const camRef = useRef(cam);
  camRef.current = cam;

  const phone = useMedia(PHONE);
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const [heights, setHeights] = useState({});
  const board = useMemo(() => buildBoard(heights, { stack: phone }), [heights, phone]);
  const [pos, setPos] = useState(-1); // the navigator's last step
  // snapshot images of the frames: null while loading, {} if there are none
  const [snaps, setSnaps] = useState(null);
  const [live, setLive] = useState(NO_LIVE);
  const boardRef = useRef(board);
  boardRef.current = board;

  const [tool, setTool] = useState('move');
  const [space, setSpace] = useState(false);
  const [selected, setSelected] = useState([]);
  const [hovered, setHovered] = useState(null);
  const [marquee, setMarquee] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [openComment, setOpenComment] = useState(null);
  const [toast, setToast] = useState('');

  const anim = useRef(0);
  const gesture = useRef(null);
  const pointers = useRef(new Map());
  const lastTap = useRef({ id: null, t: 0 });
  const toastTimer = useRef(0);
  const touched = useRef(false); // once the visitor moves the view, stop auto-fitting

  const say = useCallback(msg => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let active = true;
    fetch('/snapshots/manifest.json', { signal: controller.signal })
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then(m => {
        if (!active) return;
        // keep only usable entries (one image per frame); anything else just runs live
        m = Object.fromEntries(Object.entries(m || {}).filter(([, v]) => typeof v?.src === 'string' && v.h > 0));
        setSnaps(m);
        // start from the snapshots' lengths; a live frame's own measurement wins later
        setHeights(h => ({ ...Object.fromEntries(Object.entries(m).map(([id, s]) => [id, s.h])), ...h }));
      }).finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, []);

  const onSnapError = useCallback(id => {
    setSnaps(prev => {
      if (!prev?.[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  // decide which frames run their live page, once the camera has settled
  useEffect(() => {
    if (!snaps) return;
    const t = setTimeout(() => {
      const r = viewRef.current.getBoundingClientRect();
      const c = camRef.current;
      const view = { x: -c.x / c.z, y: -c.y / c.z, w: r.width / c.z, h: r.height / c.z };
      const cx = view.x + view.w / 2, cy = view.y + view.h / 2;
      const frames = boardRef.current.nodes.filter(n => n.type === 'frame' && n.x < view.x + view.w && n.x + n.w > view.x && n.y < view.y + view.h && n.y + n.h > view.y);
      const always = frames.filter(n => !snaps[n.id] || n.animated).map(n => n.id);
      const near = c.z < LIVE_Z ? [] : frames
        .filter(n => snaps[n.id] && !n.animated)
        .map(n => ({ id: n.id, d: Math.hypot(n.x + n.w / 2 - cx, Math.max(n.y, Math.min(cy, n.y + n.h)) - cy) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, MAX_LIVE)
        .map(n => n.id);
      const next = [...always, ...near];
      setLive(prev => (prev.size === next.length && next.every(id => prev.has(id)) ? prev : new Set(next)));
    }, 220);
    return () => clearTimeout(t);
  }, [cam, snaps, board]);

  // frames report their page length (measured at screen height, see Frame)
  const onHeight = useCallback((id, h) => {
    setHeights(prev => (prev[id] && Math.abs(h - prev[id]) <= 2 ? prev : { ...prev, [id]: Math.ceil(h) }));
  }, []);

  // ----- camera -----
  const stop = () => cancelAnimationFrame(anim.current);

  const inset = () => (phoneRef.current ? PHONE_INSET : INSET);

  const fitCam = useCallback((rect, maxZ = 1) => {
    const r = viewRef.current.getBoundingClientRect();
    const I = inset();
    const vw = r.width - I.left - I.right;
    const vh = r.height - I.top - I.bottom;
    const z = clamp(Math.min(vw / rect.w, vh / rect.h), MIN_Z, maxZ);
    return { z, x: I.left + vw / 2 - (rect.x + rect.w / 2) * z, y: I.top + vh / 2 - (rect.y + rect.h / 2) * z };
  }, []);

  const animateTo = useCallback(target => {
    stop();
    if (reduced()) return setCam(target);
    const from = camRef.current;
    const start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    // Zoom moves in log space (even steps) and the world point at the
    // centre of the view moves in a straight line, so nothing swoops.
    const r = viewRef.current.getBoundingClientRect();
    const px = r.width / 2, py = r.height / 2;
    const c0 = { x: (px - from.x) / from.z, y: (py - from.y) / from.z };
    const c1 = { x: (px - target.x) / target.z, y: (py - target.y) / target.z };
    const step = now => {
      const t = Math.min(1, (now - start) / 420);
      const k = ease(t);
      const z = Math.exp(Math.log(from.z) + (Math.log(target.z) - Math.log(from.z)) * k);
      const cx = c0.x + (c1.x - c0.x) * k, cy = c0.y + (c1.y - c0.y) * k;
      setCam(t < 1 ? { z, x: px - cx * z, y: py - cy * z } : target);
      if (t < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }, []);

  const zoomAt = useCallback((px, py, z) => {
    const c = camRef.current;
    z = clamp(z, MIN_Z, MAX_Z);
    const wx = (px - c.x) / c.z, wy = (py - c.y) / c.z;
    setCam({ z, x: px - wx * z, y: py - wy * z });
  }, []);

  const zoomCenter = useCallback(z => {
    const r = viewRef.current.getBoundingClientRect();
    const c = camRef.current;
    const px = r.width / 2, py = r.height / 2;
    z = clamp(z, MIN_Z, MAX_Z);
    const wx = (px - c.x) / c.z, wy = (py - c.y) / c.z;
    animateTo({ z, x: px - wx * z, y: py - wy * z });
  }, [animateTo]);

  // Zoom to nodes. A frame much taller than the screen is shown from its top,
  // at a readable width, like scrolling to the top of a screen in Figma.
  // the box at the full width of the view, from its top (`room` = screen px left above it)
  const topCam = useCallback((b, room = 0) => {
    const r = viewRef.current.getBoundingClientRect();
    const I = inset();
    const vw = r.width - I.left - I.right, vh = r.height - I.top - I.bottom;
    const z = clamp(vw / b.w, MIN_Z, 1);
    return fitCam({ x: b.x, y: b.y - room / z, w: b.w, h: Math.min(b.h + room / z, vh / z) }, z);
  }, [fitCam]);

  const zoomTo = useCallback(ids => {
    const list = ids.map(id => boardRef.current.byId[id]).filter(Boolean);
    if (!list.length) return;
    const b = boundsOf(list);
    const r = viewRef.current.getBoundingClientRect();
    const I = inset();
    const vw = r.width - I.left - I.right, vh = r.height - I.top - I.bottom;
    // on a phone anything taller than the screen is read from the top, like scrolling a page
    if (b.h / b.w > (vh / vw) * (phoneRef.current ? 1 : 1.6)) return animateTo(topCam(b, 40));
    animateTo(fitCam(b, 1));
  }, [animateTo, fitCam, topCam]);

  // Desktop sees the whole strip. A phone sees the column at full width from the
  // top, and scrolls down it (the whole column would be a thin line).
  const fitAll = useCallback(animate => {
    const b = boardRef.current.bounds;
    const target = phoneRef.current ? topCam(b) : fitCam(b, 1);
    animate ? animateTo(target) : setCam(target);
  }, [animateTo, fitCam, topCam]);

  const onZoom = useCallback(kind => {
    touched.current = true;
    const z = camRef.current.z;
    if (kind === 'in') zoomCenter(z * 2);
    else if (kind === 'out') zoomCenter(z / 2);
    else if (kind === 'fit') fitAll(true);
    else if (kind === 'selection') selected.length ? zoomTo(selected) : fitAll(true);
    else zoomCenter(Number(kind) / 100);
  }, [zoomCenter, fitAll, zoomTo, selected]);

  // switching between the strip and the column moves everything, so start over from the fit
  useLayoutEffect(() => { touched.current = false; setPos(-1); }, [phone]);
  // open on the whole board, and keep it fitted while frames report their length
  useLayoutEffect(() => { if (!touched.current) fitAll(false); }, [board, fitAll]);

  // ----- phone navigator: steps through each design's notes and frames -----
  // The current step is the one under the middle of the view, once it fills
  // at least half the view's width (so the overview doesn't count as a step).
  const current = useMemo(() => {
    if (!phone) return -1;
    const vw = window.innerWidth, vh = window.innerHeight;
    const cx = (vw / 2 - cam.x) / cam.z, cy = (vh / 2 - cam.y) / cam.z;
    return board.steps.findIndex(({ box: b }) => b.w * cam.z >= vw * 0.5 && cx >= b.x && cx <= b.x + b.w && cy >= b.y - 60 / cam.z && cy <= b.y + b.h);
  }, [phone, cam, board]);
  useEffect(() => { if (current >= 0) setPos(current); }, [current]);

  const goStep = useCallback(i => {
    const step = boardRef.current.steps[i];
    if (!step) return;
    touched.current = true;
    setPos(i);
    setSelected([]);
    setOpenComment(null);
    zoomTo(step.ids);
  }, [zoomTo]);

  const onOverview = useCallback(() => { touched.current = true; setSelected([]); fitAll(true); }, [fitAll]);
  useEffect(() => {
    const onResize = () => { if (!touched.current) fitAll(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitAll]);

  // ----- picking -----
  const nodeAt = target => target.closest?.('[data-node]')?.dataset.node || null;

  const pick = useCallback((id, additive) => {
    if (!id) { if (!additive) setSelected([]); return; }
    setSelected(sel => additive ? (sel.includes(id) ? sel.filter(s => s !== id) : [...sel, id]) : [id]);
  }, []);

  // ----- wheel: scroll pans, ctrl/cmd or pinch zooms -----
  useEffect(() => {
    const el = viewRef.current;
    const onWheel = e => {
      e.preventDefault();
      stop();
      touched.current = true;
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect();
        const d = clamp(e.deltaY * unit, -60, 60);
        zoomAt(e.clientX - r.left, e.clientY - r.top, camRef.current.z * Math.exp(-d * 0.006));
      } else {
        let dx = e.deltaX * unit, dy = e.deltaY * unit;
        if (e.shiftKey && !dx) { dx = dy; dy = 0; }
        const c = camRef.current;
        setCam({ ...c, x: c.x - dx, y: c.y - dy });
      }
    };
    const noGesture = e => e.preventDefault(); // Safari pinch would zoom the whole page
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', noGesture);
    return () => { el.removeEventListener('wheel', onWheel); el.removeEventListener('gesturestart', noGesture); };
  }, [zoomAt]);

  // ----- pointer: pan, pinch, marquee, select -----
  const toWorld = (cx, cy) => {
    const r = viewRef.current.getBoundingClientRect();
    const c = camRef.current;
    return { x: (cx - r.left - c.x) / c.z, y: (cy - r.top - c.y) / c.z };
  };

  const onPointerDown = e => {
    if (e.target.closest('[data-ui]')) return;
    if (e.button !== 0 && e.button !== 1) return;
    stop();
    setOpenComment(null);
    setHovered(null);
    viewRef.current.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { mode: 'pinch', dist: Math.hypot(a.x - b.x, a.y - b.y), cam: camRef.current, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      setMarquee(null);
      return;
    }

    const start = { x: e.clientX, y: e.clientY, cam: camRef.current, node: nodeAt(e.target), moved: false, shift: e.shiftKey };
    if (e.button === 1 || tool === 'hand' || space || e.pointerType === 'touch') {
      e.preventDefault();
      gesture.current = { mode: 'pan', ...start };
      setDragging(true);
    } else if (e.button === 0) {
      gesture.current = { mode: start.node ? 'click' : 'marquee', ...start, world: toWorld(e.clientX, e.clientY), base: e.shiftKey ? selected : [] };
    }
  };

  const onPointerMove = e => {
    const g = gesture.current;
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (!g) {
      const id = nodeAt(e.target);
      const hov = id && board.byId[id]?.type !== 'section' ? id : null;
      if (hov !== hovered) setHovered(hov);
      return;
    }

    if (g.mode === 'pinch') {
      const [a, b] = [...pointers.current.values()];
      if (!b) return;
      touched.current = true;
      const r = viewRef.current.getBoundingClientRect();
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const z = clamp(g.cam.z * Math.hypot(a.x - b.x, a.y - b.y) / g.dist, MIN_Z, MAX_Z);
      const wx = (g.mid.x - r.left - g.cam.x) / g.cam.z, wy = (g.mid.y - r.top - g.cam.y) / g.cam.z;
      setCam({ z, x: mid.x - r.left - wx * z, y: mid.y - r.top - wy * z });
      return;
    }

    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) > 4) g.moved = true;
    if (!g.moved) return;

    if (g.mode === 'pan') {
      touched.current = true;
      setCam({ ...g.cam, x: g.cam.x + dx, y: g.cam.y + dy });
    } else if (g.mode === 'marquee') {
      const w = toWorld(e.clientX, e.clientY);
      const box = { x: Math.min(g.world.x, w.x), y: Math.min(g.world.y, w.y), w: Math.abs(w.x - g.world.x), h: Math.abs(w.y - g.world.y) };
      setMarquee(box);
      const hit = board.selectable.filter(n => n.x < box.x + box.w && n.x + n.w > box.x && n.y < box.y + box.h && n.y + n.h > box.y).map(n => n.id);
      setSelected([...new Set([...g.base, ...hit])]);
    }
  };

  const onPointerUp = e => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.mode === 'pinch') {
      // keep panning with the finger that's left, if any
      const rest = [...pointers.current.values()][0];
      gesture.current = rest ? { mode: 'pan', x: rest.x, y: rest.y, cam: camRef.current, moved: true } : null;
      setDragging(!!rest);
      return;
    }
    gesture.current = null;
    setDragging(false);
    setMarquee(null);

    if (!g.moved) {
      // a tap selects; a second tap on the same thing zooms to it
      const now = performance.now();
      const dbl = g.node && lastTap.current.id === g.node && now - lastTap.current.t < 350;
      lastTap.current = { id: g.node, t: now };
      // on a phone a frame or note too small to read zooms in on the first tap
      const n = board.byId[g.node];
      const small = phone && n && n.type !== 'section' && n.w * camRef.current.z < viewRef.current.clientWidth * 0.4;
      if (dbl || small) { touched.current = true; setSelected([]); zoomTo([g.node]); }
      else pick(g.node, g.shift);
    }
  };

  // ----- keyboard -----
  useEffect(() => {
    const typing = t => t.closest?.('input, textarea, [contenteditable="true"], button, a, select');
    const onDown = e => {
      if (typing(e.target)) return;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) setSpace(true); return; }
      if (mod && (k === '=' || k === '+')) { e.preventDefault(); onZoom('in'); return; }
      if (mod && (k === '-' || k === '_')) { e.preventDefault(); onZoom('out'); return; }
      if (mod && k === 'a') { e.preventDefault(); setSelected(board.selectable.map(n => n.id)); return; }
      if (mod) return;
      if (e.shiftKey && e.code === 'Digit1') onZoom('fit');
      else if (e.shiftKey && e.code === 'Digit2') onZoom('selection');
      else if (e.shiftKey && e.code === 'Digit0') onZoom('100');
      else if (k === '=' || k === '+') onZoom('in');
      else if (k === '-') onZoom('out');
      else if (k === 'v') setTool('move');
      else if (k === 'h') setTool('hand');
      else if (k === 'escape') { setSelected([]); setOpenComment(null); }
      else if (k === 'enter' && selected.length) { touched.current = true; zoomTo(selected); }
      else if (['f', 'r', 'p', 't', 'c'].includes(k)) say('This file is view only');
    };
    const onUp = e => { if (e.code === 'Space') setSpace(false); };
    const onBlur = () => { setSpace(false); setDragging(false); setMarquee(null); gesture.current = null; pointers.current.clear(); };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); window.removeEventListener('blur', onBlur); };
  }, [board, selected, onZoom, zoomTo, say]);

  useEffect(() => () => { cancelAnimationFrame(anim.current); clearTimeout(toastTimer.current); }, []);

  const onTool = id => {
    if (VIEW_ONLY.has(id)) { say(id === 'comment' ? 'Comments are read-only on this file' : 'This file is view only'); return; }
    setTool(id);
  };

  const onPickLayer = id => {
    touched.current = true;
    setSelected([id]);
    zoomTo([id]);
    if (phone) setLayersOpen(false); // the panel would cover what you picked
  };

  const onShare = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      say('Link copied to clipboard');
    } catch {
      say(location.href);
    }
  };

  const cursor = dragging ? 'grabbing' : (tool === 'hand' || space) ? 'grab' : 'default';

  return <div className="wb">
    <div
      ref={viewRef}
      className="wb-view"
      style={{ cursor }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={e => { if (gesture.current) gesture.current.moved = true; onPointerUp(e); }}
      onPointerLeave={() => !gesture.current && setHovered(null)}
      aria-label="Design canvas"
      role="application"
    >
      <div className={'wb-world' + (cam.z < 0.035 ? ' far' : '') + (phone && cam.z < SMALL_Z ? ' small' : '')} style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})`, '--z': cam.z }}>
        <Board board={board} selected={selected} hovered={hovered} openComment={openComment} setOpenComment={setOpenComment} onHeight={onHeight} onSnapError={onSnapError} snaps={snaps} live={live} />
        <SelectionBox board={board} ids={selected} />
        {marquee && <div className="wb-marquee" style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }} />}
      </div>
    </div>

    <FilePanel board={board} open={layersOpen} onToggle={() => setLayersOpen(o => !o)} selected={selected} onPick={onPickLayer} />
    <TopRight zoom={cam.z} onZoom={onZoom} onShare={onShare} />
    {phone
      // a phone pans with a finger and has no keyboard: the drawing tools and shortcuts give way to a navigator
      ? <Navigator steps={board.steps} current={current} pos={pos} designs={board.sections.length} onStep={goStep} onOverview={onOverview} />
      : <><Toolbar tool={tool} onTool={onTool} /><Help /></>}
    <Toast message={toast} />
  </div>;
}
