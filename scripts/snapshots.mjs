// Takes a snapshot image of every frame on the whiteboard, like the bitmaps
// Figma draws a file with. The board shows these instead of 18 live pages and
// only loads the live page of a frame you zoom into (see Frame in Whiteboard.jsx).
//
// `npm run build` runs this automatically (scripts/build.mjs), so the live site
// never has stale pictures. To refresh them while developing, with the dev
// server running:   npm run snapshots   (or: node scripts/snapshots.mjs <base url>)
//
// Writes public/snapshots/<design>--<frame>.webp and public/snapshots/manifest.json
// (one image per frame). Needs Chrome or Edge; set CHROME=<path> if it isn't found.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DESIGNS, DEVICES, frameId } from '../src/whiteboard/board.js';
import { openBrowser } from './browser.mjs';

import { pathToFileURL } from 'node:url';

export const PUBLIC_OUT = resolve(import.meta.dirname, '../public/snapshots');
const SCALE = 0.5;    // half resolution: plenty for the overview; zooming in loads the live page
const QUALITY = 82;

const sleep = ms => new Promise(r => setTimeout(r, ms));

export function findBrowser() {
  const candidates = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find(p => existsSync(p));
  if (!found) throw new Error('No Chrome/Edge found. Set CHROME=<path to the browser>.');
  return found;
}

// Captures every frame from the site at `base` and writes the images + manifest
// into each of `outDirs`.
export async function takeSnapshots(base, outDirs = [PUBLIC_OUT]) {
const BASE = base.replace(/\/$/, '');
try {
  const response = await fetch(BASE, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch {
  throw new Error(`Can't reach ${BASE}. Start the dev server first (npm run dev).`);
}

const browser = await openBrowser(findBrowser());
const { send, evaluate } = browser;
try {
// Keep existing pictures intact if any capture fails.
const captures = [];

const manifest = {};
for (const d of DESIGNS) {
  for (const f of d.frames) {
    const { w, h } = DEVICES[f.device];
    const url = BASE + d.src + (f.query || '');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    await sleep(600);
    // still frames, like a design file: no running animations or half-finished transitions
    await evaluate(`(async () => {
      await new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; })));
      const s = document.createElement('style');
      s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
      document.head.appendChild(s);
    })()`);
    await sleep(900);
    // the page's length at the device's screen height (same rule the board uses)
    const height = Math.ceil(await evaluate('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)'));
    // then show the whole page at once, like the board's full-length frame: sections that
    // reveal on scroll come into view, and fixed buttons sit at the bottom
    await send('Emulation.setDeviceMetricsOverride', { width: w, height, deviceScaleFactor: 1, mobile: false });
    await sleep(900);
    const shot = await send('Page.captureScreenshot', {
      format: 'webp', quality: QUALITY,
      clip: { x: 0, y: 0, width: w, height, scale: SCALE },
    });
    const bytes = Buffer.from(shot.data, 'base64');
    const file = `${d.id}--${f.key}.webp`;
    captures.push({ file, bytes });
    const v = createHash('sha1').update(bytes).digest('hex').slice(0, 8);
    manifest[frameId(d.id, f.key)] = { src: `/snapshots/${file}?v=${v}`, h: height };
    console.log(`${file.padEnd(34)} ${w}×${height}  ${(bytes.length / 1024).toFixed(0)} KB`);
  }
}

for (const out of outDirs) {
  mkdirSync(out, { recursive: true });
  for (const { file, bytes } of captures) writeFileSync(join(out, file), bytes);
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
console.log(`\n${Object.keys(manifest).length} snapshots written`);
} finally { await browser.close(); }
}

// run directly: node scripts/snapshots.mjs [base url]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await takeSnapshots(process.argv[2] || 'http://localhost:5180');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
