// Drives the Chrome, Edge, Brave or Chromium that is already installed, over a private pipe.
// No packages to install, no open port, nothing leaves this computer except what the page itself loads.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function candidates() {
  const home = os.homedir(),
    list = [process.env.CHROME_PATH];
  if (process.platform === 'darwin') {
    for (const base of ['/Applications', path.join(home, 'Applications')])
      for (const app of ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser', 'Google Chrome Canary', 'Vivaldi'])
        list.push(`${base}/${app}.app/Contents/MacOS/${app}`);
  } else if (process.platform === 'win32') {
    for (const base of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean))
      for (const exe of [
        'Google/Chrome/Application/chrome.exe',
        'Microsoft/Edge/Application/msedge.exe',
        'BraveSoftware/Brave-Browser/Application/brave.exe',
        'Chromium/Application/chrome.exe',
      ])
        list.push(path.join(base, exe));
  } else {
    for (const dir of (process.env.PATH || '').split(':').concat('/snap/bin'))
      for (const exe of [
        'google-chrome',
        'google-chrome-stable',
        'chromium',
        'chromium-browser',
        'microsoft-edge',
        'brave-browser',
      ])
        list.push(path.join(dir, exe));
  }
  // Browsers that Playwright or Puppeteer downloaded earlier.
  const caches = [
    path.join(home, 'Library/Caches/ms-playwright'),
    path.join(home, '.cache/ms-playwright'),
    path.join(process.env.LOCALAPPDATA || home, 'ms-playwright'),
    path.join(home, '.cache/puppeteer'),
  ];
  const names = /^(chrome|chromium|chrome-headless-shell|headless_shell|Google Chrome for Testing|Chromium)(\.exe)?$/;
  const walk = (dir, depth) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries.sort((a, b) => b.name.localeCompare(a.name, 'en', { numeric: true }))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory() && depth < 7 && !/^(webkit|firefox|ffmpeg)/.test(e.name)) walk(p, depth + 1);
      else if (e.isFile() && names.test(e.name)) list.push(p);
    }
  };
  for (const c of caches) walk(c, 0);
  return [...new Set(list.filter(Boolean))].filter((p) => {
    try {
      fs.accessSync(p, fs.constants.X_OK);
      return fs.statSync(p).isFile();
    } catch {
      return false;
    }
  });
}

class Pipe {
  constructor(child) {
    this.child = child;
    this.id = 0;
    this.wait = new Map();
    this.handlers = [];
    let buf = Buffer.alloc(0);
    child.stdio[4].on('data', (d) => {
      buf = Buffer.concat([buf, d]);
      let i;
      while ((i = buf.indexOf(0)) >= 0) {
        const m = JSON.parse(buf.subarray(0, i).toString());
        buf = buf.subarray(i + 1);
        if (m.id && this.wait.has(m.id)) {
          const w = this.wait.get(m.id);
          this.wait.delete(m.id);
          clearTimeout(w.t);
          m.error ? w.no(new Error(m.error.message)) : w.ok(m.result);
        } else for (const h of this.handlers) h(m);
      }
    });
    const dead = () => {
      for (const w of this.wait.values()) {
        clearTimeout(w.t);
        w.no(new Error('browser closed'));
      }
      this.wait.clear();
      this.closed = true;
    };
    child.on('exit', dead);
    child.on('error', dead);
    child.stdio[3].on('error', () => {});
    child.stdio[4].on('error', () => {});
  }
  send(method, params = {}, sessionId, ms = 30000) {
    if (this.closed) return Promise.reject(new Error('browser closed'));
    const id = ++this.id;
    return new Promise((ok, no) => {
      const t = setTimeout(() => {
        this.wait.delete(id);
        no(new Error(method + ' took too long'));
      }, ms);
      this.wait.set(id, { ok, no, t });
      this.child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  }
}

// Ctrl-C and a crash end the program without a goodbye, so what starts a browser also clears it away on the way out.
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) process.once(signal, () => process.exit(code));

const tried = new Set();
async function start(bin, noSandbox) {
  const patience = tried.has(bin) ? 9000 : 25000; // the first start on a fresh computer can take 10 seconds
  tried.add(bin);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
  const child = spawn(
    bin,
    [
      '--headless=new',
      '--remote-debugging-pipe',
      `--user-data-dir=${dir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--mute-audio',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--disable-background-timer-throttling',
      '--force-color-profile=srgb',
      '--use-mock-keychain',
      '--password-store=basic',
      ...(noSandbox ? ['--no-sandbox'] : []),
      'about:blank',
    ],
    // In a group of its own, so that its helpers can be stopped with it. On Linux they live on for a moment and write the folder back.
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' },
  );
  const pipe = new Pipe(child);
  const gone = new Promise((r) => child.once('exit', r).once('error', r));
  const sweep = () => {
    try {
      process.platform === 'win32' ? child.kill('SIGKILL') : process.kill(-child.pid, 'SIGKILL');
    } catch {}
    // It writes a few more files while it dies, so try until the folder is gone. Nothing can be awaited on the way out.
    for (let i = 0; i < 40 && fs.existsSync(dir); i++) {
      if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {}
    }
  };
  process.once('exit', sweep);
  const close = async () => {
    try {
      await pipe.send('Browser.close', {}, undefined, 2000);
    } catch {}
    let t;
    await Promise.race([gone, new Promise((r) => (t = setTimeout(r, 2000)))]);
    clearTimeout(t);
    sweep();
    process.off('exit', sweep);
  };
  try {
    // A browser that cannot start its page processes answers the first call and then hangs, so draw something before trusting it.
    const { targetId } = await pipe.send('Target.createTarget', { url: 'about:blank' }, undefined, patience);
    const { sessionId } = await pipe.send('Target.attachToTarget', { targetId, flatten: true }, undefined, 5000);
    await pipe.send('Page.captureScreenshot', { format: 'jpeg', quality: 1 }, sessionId, 7000);
    await pipe.send('Target.closeTarget', { targetId }, undefined, 3000);
    await pipe.send('Browser.setDownloadBehavior', { behavior: 'deny' }); // a page may never leave a file behind
    return { pipe, close, bin };
  } catch (e) {
    await close();
    throw e;
  }
}

// `strangers` is for opening other people's sites: then a browser that only starts with its protection off is not used at all.
export async function openBrowser({ strangers = false } = {}) {
  // What worked last time is remembered, because finding out can take a few seconds. It is kept in the person's own folder:
  // on a shared computer anyone can write to the temporary one, and what is named here gets started.
  const memo = path.join(os.homedir(), '.tenured', 'browser.json');
  try {
    const m = JSON.parse(fs.readFileSync(memo, 'utf8'));
    if ((!process.env.CHROME_PATH || process.env.CHROME_PATH === m.bin) && !(strangers && m.noSandbox)) return await start(m.bin, m.noSandbox);
  } catch {}
  const found = candidates();
  if (!found.length) throw new Error('NO_BROWSER');
  let last;
  for (const bin of found.slice(0, 4))
    for (const noSandbox of [false, false, true]) {
      // The second try is for a first start that was only slow.
      if (noSandbox ? strangers : last?.bin === bin && !/took too long/.test(last.message)) continue;
      try {
        const b = await start(bin, noSandbox);
        try {
          fs.mkdirSync(path.dirname(memo), { recursive: true });
          if (!noSandbox || process.platform === 'linux') fs.writeFileSync(memo, JSON.stringify({ bin, noSandbox }));
        } catch {}
        return b;
      } catch (e) {
        last = Object.assign(e, { bin });
      }
    }
  throw new Error(strangers ? 'NOT_SAFE' : 'No installed browser would start: ' + last.message);
}

// An address typed the short way. One on this computer or its network has no certificate, so it gets http.
export const address = (s) =>
  /^(https?|file):/i.test(s) ? s : (/^(localhost|\[::1\]|\d+(\.\d+){3}|[^/?#:]+\.(localhost|local|test))([:/?#]|$)/i.test(s) ? 'http://' : 'https://') + s;

// What a page waits for before it is complete. Sockets, streams, films and long polls stay open for good, so they are left out.
const NEEDED = /^(Stylesheet|Image|Font|Script|XHR|Fetch)$/,
  ENDLESS = /\bpoll(ing)?\b|longpoll|\/Listen\/channel/i,
  STREAM = /event-stream|mixed-replace|ndjson|stream\+json/,
  LATE = 'still loading after 10 seconds, so the pictures may show too little';

// A page with a fixed size, in a window of its own because a browser only paints the front tab. Collects console errors and failed requests while it is open.
export async function openTab(browser, { width, height, scale = 1, phone = false }) {
  const { pipe } = browser,
    { targetId } = await pipe.send('Target.createTarget', { url: 'about:blank', newWindow: true }),
    { sessionId } = await pipe.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (m, p, ms) => pipe.send(m, p, sessionId, ms),
    problems = [],
    urls = new Map(),
    open = new Set(); // the requests the page is waiting for
  let touched = 0, // when the last of them came or went
    loaded,
    onLoad = new Promise((r) => {
      loaded = r;
    });
  const handler = (m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Page.domContentEventFired') setTimeout(loaded, 5000).unref(); // one picture that never arrives must not hold up the rest
    if (m.method === 'Runtime.exceptionThrown')
      problems.push(
        'script error: ' +
          (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0].slice(0, 160),
      );
    // a missing favicon.ico is not a fault of the page: every local server without one reports it
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      problems.push(
        'console error: ' +
          m.params.args
            .map((a) => a.value ?? a.description ?? '')
            .join(' ')
            .slice(0, 160),
      );
    if (m.method === 'Network.requestWillBeSent') {
      const { requestId, request, type, frameId } = m.params,
        page = type === 'Document' && frameId === targetId;
      urls.set(requestId, request.url);
      if (page) open.clear();
      if (page || (NEEDED.test(type) && !ENDLESS.test(request.url))) {
        open.add(requestId);
        touched = Date.now();
      }
    }
    if (
      /^Network\.loading(Finished|Failed)$/.test(m.method) ||
      (m.method === 'Network.responseReceived' && STREAM.test(m.params.response.mimeType))
    )
      if (open.delete(m.params.requestId)) touched = Date.now();
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/favicon\.ico/.test(m.params.response.url))
      problems.push(`did not load (${m.params.response.status}): ${m.params.response.url.slice(0, 140)}`);
    if (m.method === 'Network.loadingFailed' && !m.params.canceled)
      problems.push(`did not load: ${(urls.get(m.params.requestId) || '').slice(0, 140)}`);
    if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
  };
  pipe.handlers.push(handler);
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Network.enable')]);
  await send('Network.setCacheDisabled', { cacheDisabled: true }); // four tabs that ask a cache for the same slow data get it one after the other
  const size = async (w, h) => {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: phone });
    if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  };
  await size(width, height);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async (fn, ...args) => {
    const r = await send('Runtime.evaluate', {
      expression: `(${fn})(...${JSON.stringify(args)})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw Object.assign(new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text), { page: true }); // the page's own words
    return r.result.value;
  };
  // Until nothing the page needs has been on its way for half a second and what fades or slides in has arrived.
  const settled = async (until = Date.now() + 10000) => {
    touched = Date.now();
    while ((open.size || Date.now() - touched < 500) && Date.now() < until) await pause(50);
    if (open.size) problems.push(LATE);
    await run(async () => {
      const end = performance.now() + 3000,
        moving = (a) => a.playState === 'running' && a.timeline === document.timeline && a.effect?.getComputedTiming().endTime < Infinity,
        fades = () => [...document.querySelectorAll('[style*=opacity]')].map((e) => e.style.opacity).join(); // some libraries, such as GSAP, fade by hand
      for (let before, now = fades(); (before !== now || document.getAnimations().some(moving)) && performance.now() < end; now = fades()) {
        before = now;
        await new Promise((r) => setTimeout(r, 50));
      }
    }).catch(() => {}); // the page moved on to another one
  };
  return {
    send,
    run,
    size,
    pause,
    settled,
    problems,
    async go(url) {
      const until = Date.now() + 10000;
      onLoad = new Promise((r) => {
        loaded = r;
      });
      const r = await send('Page.navigate', { url });
      if (r.errorText) throw new Error(`${url}: ${r.errorText}`);
      const slow = await Promise.race([onLoad, new Promise((r) => setTimeout(() => r('slow'), 10000).unref())]);
      if (slow === 'slow') problems.push(LATE);
      await run(async () => {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return 1;
      }).catch(() => {}); // the page moved on to another one
      await settled(until);
    },
    async html(markup) {
      const { frameTree } = await send('Page.getFrameTree');
      await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: markup });
      await run(async () => {
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
        await document.fonts.ready;
        return 1;
      });
    },
    async shot(file, clip) {
      const { data } = await send(
        'Page.captureScreenshot',
        {
          ...(file ? { format: 'png' } : { format: 'jpeg', quality: 88 }),
          ...(clip ? { clip: { scale: 1, ...clip }, captureBeyondViewport: true } : {}),
        },
        90000,
      );
      const b = Buffer.from(data, 'base64');
      if (file) fs.writeFileSync(file, b);
      return b;
    },
    async close() {
      pipe.handlers.splice(pipe.handlers.indexOf(handler), 1);
      await pipe.send('Target.closeTarget', { targetId }).catch(() => {});
    },
  };
}

// A tall page cut into columns, so the whole of it fits in one picture.
export const columns = async (browser, jpg, W, H, slice, scale, max, file) => {
  const n = Math.min(max, Math.ceil(H / slice)),
    w = Math.round(W * scale),
    h = Math.round(Math.min(slice, H) * scale),
    t = await openTab(browser, { width: n * (w + 16) + 16, height: h + 32 }),
    src = 'data:image/jpeg;base64,' + jpg.toString('base64');
  await t.html(
    `<style>body{margin:0;background:#777;display:flex;gap:16px;padding:16px}div{width:${w}px;height:${h}px;overflow:hidden;flex:none}img{width:${w}px;display:block}</style>` +
      Array.from(
        { length: n },
        (_, i) => `<div><img src="${src}" style="margin-top:${-Math.round(i * slice * scale)}px"></div>`,
      ).join(''),
  );
  await t.shot(file);
  await t.close();
  return H > n * slice;
};
