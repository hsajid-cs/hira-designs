import assert from 'node:assert/strict';
import { preview } from 'vite';
import { openBrowser } from './browser.mjs';
import { findBrowser, takeSnapshots } from './snapshots.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const server = await preview({ preview: { host: '127.0.0.1', port: 4181, strictPort: false } });
let browser;
let checks = 0;
const errors = [];
const check = (value, label) => { assert.ok(value, label); checks++; console.log(`PASS ${label}`); };
try {
  browser = await openBrowser(findBrowser());
  const { send, evaluate } = browser;
  const base = server.resolvedUrls.local[0].replace(/\/$/, '');
  browser.listeners.add(m => { if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails); });
  const wait = async expression => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Timed out: ${expression}`);
  };
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const visit = async (path, selector) => {
    await send('Page.navigate', { url: base + path });
    await wait(`location.href === ${JSON.stringify(base + path)} && document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(selector)})`);
  };
  await mkdir('test-results', { recursive: true });
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    for (const [path, selector, name] of [
      ['/', '.wb-frame', 'board'],
      ['/designs/google-profile/', '.gp', 'google'],
      ['/designs/web-2009/', '.site-shell', 'retro'],
      ['/designs/wallet/', '.wallet', 'wallet'],
      ['/designs/wrapped/', '.slide', 'wrapped'],
      ['/designs/wrapped/?story', '.story-box', 'wrapped-story'],
      ['/designs/wiki/', '.infobox', 'wiki'],
      ['/designs/wiki/?page=history', '.hist', 'wiki-history'],
      ['/?theme=construction', '.site', 'construction'],
      ['/?theme=heartbeat', '.monitor', 'heartbeat'],
    ]) {
      await visit(path, selector);
      await pause(800); // Let entrance transitions finish before saving the visual check.
      check(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), `${name} fits ${width}px viewport`);
      check(await evaluate('[...document.images].every(i => !i.complete || i.naturalWidth > 0)'), `${name} images load at ${width}px`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(`test-results/${name}-${width}.png`, Buffer.from(shot.data, 'base64'));
    }
  }
  await visit('/?theme=toString', '.wb-frame');
  check(await evaluate('!!document.querySelector(".wb")'), 'unknown prototype theme safely falls back to board');

  await visit('/designs/google-profile/', '.gp');
  const search = async query => {
    await evaluate(`(() => { const input = document.querySelector('input[aria-label="Search"]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(input, ${JSON.stringify(query)}); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await pause(50);
    await evaluate(`document.querySelector('form').requestSubmit()`);
    await pause(100);
  };
  await search('is hira hireable');
  check(await evaluate('document.querySelector(".answer-big")?.textContent.includes("Yes")'), 'search answer banner');
  await search('do a barrel roll');
  await search('askew');
  await pause(1800);
  check(await evaluate('document.querySelector(".gp").classList.contains("fx-askew")'), 'old search timer cannot clear new effect');
  await search('hira sajid');
  await evaluate('document.querySelector(".pcard").click()');
  await wait('!!document.querySelector(".proj-detail")');
  check(true, 'project details open');
  await evaluate(`document.querySelector('[aria-label="Close details"]').click()`);
  await wait('!document.querySelector(".proj-detail")');
  await evaluate('document.querySelector(".thumb-btn").focus(); document.querySelector(".thumb-btn").click()');
  await wait('!!document.querySelector(".viewer")');
  await evaluate('document.querySelector(".v-thumbs button:last-child").focus()');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  check(await evaluate('!!document.activeElement.closest(".v-panel")'), 'mobile photo viewer keeps Tab inside');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await wait('!document.querySelector(".viewer")');
  check(await evaluate('document.activeElement.matches(".thumb-btn")'), 'photo viewer restores trigger focus');

  await visit('/designs/wallet/', '.wallet');
  await evaluate('document.querySelector(".slide.on .flip").click()');
  await wait('document.querySelector(".slide.on .flip").getAttribute("aria-pressed") === "true"');
  check(true, 'wallet card flips');
  await evaluate('document.querySelector(".arrow:last-child").click()');
  await wait('document.querySelector(".dots button:nth-child(2)").getAttribute("aria-current") === "true"');
  check(true, 'wallet carousel advances');
  await evaluate('document.querySelector(".receipt-btn").click()');
  await wait('!!document.querySelector(".receipt.full")');
  check(true, 'wallet receipt unrolls');
  await evaluate('document.querySelector(".coin").click()');
  await wait('document.querySelector(".coin").getAttribute("aria-pressed") === "true"');
  check(true, 'wallet coin flips');

  await visit('/designs/wrapped/', '.topbar-play');
  check(await evaluate('document.querySelectorAll(".slide").length === 10'), 'wrapped shows every slide');
  await evaluate('document.querySelector(".topbar-play").click()');
  await wait('!!document.querySelector(".story .slide.active") && location.search.includes("story")');
  check(true, 'wrapped plays as a story');
  await evaluate('document.querySelector(".nav.next").click()');
  await wait('document.querySelectorAll(".bars .done").length === 1');
  check(true, 'wrapped story advances');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await wait('!!document.querySelector(".wr.scroll") && !location.search.includes("story")');
  check(true, 'wrapped story closes back to the slides');
  await visit('/designs/wrapped/?story&slide=10', '.story .s-summary.active');
  await evaluate(`[...document.querySelectorAll('.s-summary button')].find(b => b.textContent === 'Share as image').click()`);
  await wait(`document.querySelector('dialog.sheet')?.open && document.querySelector('.sheet-preview img')?.naturalWidth === 1080 && document.querySelector('.sheet-preview img')?.naturalHeight === 1920`);
  check(await evaluate(`document.querySelector('.story').classList.contains('paused') && !!document.querySelector('.sheet-actions a[download]')`), 'wrapped shares as a 1080x1920 picture (story paused, download ready)');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait('!document.querySelector("dialog.sheet") && !!document.querySelector(".story")');
  check(true, 'Escape closes the share sheet, not the story');

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await visit('/designs/wiki/', '.infobox');
  check(await evaluate(`new Set([...document.querySelectorAll('sup.ref a')].map(a => a.dataset.ref)).size === document.querySelectorAll('.refs li').length`), 'wiki cites every reference it lists');
  await evaluate(`document.querySelector('.article p [data-pv="PANDA"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))`);
  await wait(`document.querySelector('.preview .pv-title')?.textContent === 'PANDA'`);
  check(true, 'wiki shows a page preview on hover');
  await evaluate(`document.querySelector('.wikitable.sortable thead th:nth-child(2) button').click()`);
  await wait(`document.querySelector('.wikitable.sortable tbody th').textContent === 'Satiate' && document.querySelector('.wikitable.sortable tbody tr:last-child th').textContent === 'Voice AI Agent'`);
  check(true, 'wiki project table sorts by year, blanks last');
  await evaluate(`document.querySelector('[data-appear="color-dark"]').click()`);
  await wait(`document.querySelector('.wk').dataset.theme === 'dark'`);
  check(true, 'wiki switches to dark mode');
  await evaluate(`(() => { const input = document.querySelector('.search input'); input.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'panda'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await wait(`!!document.querySelector('.suggest li.sel')`);
  await evaluate(`document.querySelector('.search').requestSubmit()`);
  await wait(`location.hash === '#Projects'`);
  check(true, 'wiki search suggests and jumps to a result');
  await evaluate(`[...document.querySelectorAll('.tabs-left a')].find(a => a.textContent === 'Talk').click()`);
  await wait(`location.search === '?page=talk' && document.querySelectorAll('.thread').length === 4`);
  check(true, 'wiki Talk tab opens the talk page');
  await evaluate(`[...document.querySelectorAll('.tabs-right a')].find(a => a.textContent === 'View history').click()`);
  await wait(`location.search === '?page=history' && document.querySelector('.hist li.cur .tag')?.textContent === 'current'`);
  check(true, 'wiki shows the revision history');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await visit('/designs/wiki/', '.sec-toggle');
  check(await evaluate(`[...document.querySelectorAll('.sec-toggle')].every(b => b.getAttribute('aria-expanded') === 'false')`), 'wiki sections start collapsed on phones');
  await evaluate(`document.querySelector('.article p [data-pv="PANDA"]').click()`);
  await wait(`document.querySelector('#Research .sec-toggle')?.getAttribute('aria-expanded') === 'true'`);
  check(true, 'wiki link opens its collapsed section on phones');
  await visit('/', '.wb-nav');
  check(await evaluate(`!document.querySelector('.wb-toolbar') && !document.querySelector('.wb-help') && document.querySelector('.wb-world').classList.contains('small')`), 'phone board swaps the toolbar for the navigator and hides pins when zoomed out');
  check(await evaluate(`(() => { const s = [...document.querySelectorAll('.wb-section')].map(e => e.getBoundingClientRect()); return s.every((r, i) => !i || r.top > s[i - 1].bottom); })()`), 'phone board stacks the designs in a column');
  await evaluate(`document.querySelector('.wb-nav [aria-label="Next"]').click()`);
  await evaluate(`document.querySelector('.wb-nav [aria-label="Next"]').click()`);
  await wait(`document.querySelector('.wb-nav-label span')?.textContent.startsWith('Search results · Desktop · 2/')`);
  check(await evaluate(`!document.querySelector('.wb-world').classList.contains('small')`), 'phone navigator walks to a readable frame');

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await visit('/', '.wb-frame');
  check(await evaluate(`document.querySelectorAll('.wb-open').length === 5 && !!document.querySelector('.wb-frame-open[href="/designs/wrapped/?story&demo"]') && !!document.querySelector('.wb-frame-open[href="/designs/wiki/?demo"]')`), 'board links every design and frame to its own page');
  await evaluate(`document.querySelector('[aria-label="Show layers"]').click()`);
  await wait('!!document.querySelector(".wb-layers")');
  await evaluate('[...document.querySelectorAll(".wb-layer.child")].find(b => b.textContent.includes("Wallet") || b.textContent.includes("animated")).click()');
  await pause(1800);
  check(await evaluate('[...document.querySelectorAll("iframe")].some(f => f.src.includes("wallet"))'), 'zoomed wallet preview runs live');
  await evaluate('document.querySelector(".wb-layer.child").click()');
  await pause(1800);
  check(await evaluate('![...document.querySelectorAll("iframe")].some(f => f.src.includes("wallet"))'), 'off-screen wallet previews unload');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await pause(100);
  await evaluate('document.querySelector(".wb-help-btn").focus()');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  await wait('!!document.querySelector(".wb-help-card")');
  check(true, 'Space activates focused board button');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await wait('!document.querySelector(".wb-help-card")');
  check(true, 'Escape closes board help');
  const point = await evaluate(`(() => { const r = document.querySelector('.wb-frame-hit').getBoundingClientRect(); return { x: Math.max(1, r.left + 20), y: Math.max(80, r.top + 20) }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await evaluate(`document.querySelector('.wb-view').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }))`);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  check(await evaluate('!document.querySelector(".wb-frame.selected")'), 'canceled pointer does not select a frame');
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['*snapshots/*.webp*'] });
  await visit('/', '.wb-frame');
  await wait('!!document.querySelector(".wb-frame iframe.ready")');
  check(true, 'failed snapshot images recover to live previews');
  await send('Network.setBlockedURLs', { urls: ['*snapshots/manifest.json*'] });
  await visit('/', '.wb-frame');
  await wait('!!document.querySelector(".wb-frame iframe.ready")');
  check(true, 'missing manifest recovers to live previews');
  await send('Network.setBlockedURLs', { urls: [] });
  if (process.argv.includes('--snapshots')) {
    await takeSnapshots(base, ['test-results/snapshots']);
    check(true, 'full snapshot capture pipeline');
  }
  check(errors.length === 0, `no runtime exceptions (${errors.length})`);
  console.log(`\n${checks} browser checks passed. Screenshots: test-results/`);
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
