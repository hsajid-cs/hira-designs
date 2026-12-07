// Small CDP client shared by snapshot generation and browser regression checks.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

export async function openBrowser(executable) {
  const tempRoot = resolve(tmpdir());
  const profile = await mkdtemp(join(tempRoot, 'hira-browser-'));
  const browser = spawn(executable, [
    '--headless=new', '--hide-scrollbars', '--mute-audio', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  let launchError;
  browser.on('error', error => { launchError = error; });
  const pending = new Map();
  let ws;
  const close = async () => {
    for (const { reject, timer } of pending.values()) { clearTimeout(timer); reject(new Error('Browser closed')); }
    pending.clear();
    ws?.close();
    if (browser.exitCode === null && !launchError) {
      const exited = once(browser, 'exit');
      browser.kill();
      await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 2000))]);
    }
    if (dirname(resolve(profile)) === tempRoot && basename(profile).startsWith('hira-browser-')) {
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    }
  };
  try {
    let page;
    for (let i = 0; i < 60 && !page; i++) {
      if (launchError) throw launchError;
      if (browser.exitCode !== null) throw new Error('Browser exited during startup');
      try {
        const port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
        page = (await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(1000) })).json()).find(t => t.type === 'page');
      } catch {}
      if (!page) await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!page) throw new Error('The browser did not start');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('CDP connection timed out')), 5000);
      ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
      ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error('CDP connection failed')); }, { once: true });
    });
    let seq = 0;
    const listeners = new Set();
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      const request = pending.get(message.id);
      if (request) {
        pending.delete(message.id);
        clearTimeout(request.timer);
        if (message.error) request.reject(new Error(message.error.message));
        else request.resolve(message.result);
      }
      if (message.method) for (const listener of listeners) listener(message);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++seq;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 20000);
      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ': ' + result.exceptionDetails.exception?.description);
      return result.result.value;
    };
    await send('Page.enable');
    await send('Runtime.enable');
    return { send, evaluate, close, listeners };
  } catch (error) { await close(); throw error; }
}
