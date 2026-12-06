// `npm run build`: builds the site, then takes fresh snapshot pictures of every
// whiteboard frame from that build, so the live site's pictures always match
// its code. No manual screenshot step.
//
// The pictures go into dist/snapshots (what gets deployed) and public/snapshots
// (so the dev server and the repo stay in step). If no Chrome/Edge is available
// (e.g. on a build server), the build still succeeds and keeps the pictures
// already in public/snapshots, which Vite copied into dist.

import { resolve } from 'node:path';
import { build, preview } from 'vite';
import { findBrowser, takeSnapshots, PUBLIC_OUT } from './snapshots.mjs';

const root = resolve(import.meta.dirname, '..');
await build({ root });

let browserOk = true;
try { findBrowser(); } catch { browserOk = false; }

if (!browserOk) {
  console.warn('\n[snapshots] No Chrome/Edge found: keeping the pictures already in public/snapshots.');
} else {
  const server = await preview({ root, preview: { port: 4179, strictPort: false, open: false } });
  const base = server.resolvedUrls.local[0];
  try {
    console.log(`\n[snapshots] capturing frames from ${base}`);
    await takeSnapshots(base, [resolve(root, 'dist/snapshots'), PUBLIC_OUT]);
  } catch (e) {
    console.warn(`[snapshots] skipped: ${e.message}. Keeping the pictures already in public/snapshots.`);
  } finally {
    await new Promise(r => server.httpServer.close(r));
  }
}
