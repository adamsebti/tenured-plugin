#!/usr/bin/env node
// node look.mjs page.html                 three pictures (first screen, whole page, phone) and a list of what is measurably wrong
// node look.mjs a.html b.html c.html      the first screens side by side as A, B and C, to choose between them; --show also opens that picture on this computer's screen
// node look.mjs --done                    clears away .look/, the folder with the pictures and sketches
// A page can be a file or an address such as http://localhost:5173/#/orders. Options: --click "text of a control" (then look), --phone or --desktop (only that one), --out folder
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { openBrowser, openTab, columns, address } from './browser.mjs';
import { inspect, still, settle, inks, blank, measure } from './inspect.mjs';

const argv = process.argv.slice(2),
  has = (n) => {
    const i = argv.indexOf('--' + n);
    return i >= 0 && !!argv.splice(i, 1);
  },
  opt = (n) => {
    const i = argv.indexOf('--' + n);
    return i < 0 ? '' : argv.splice(i, 2)[1];
  };
if (has('done')) {
  fs.rmSync(path.resolve('.look'), { recursive: true, force: true });
  console.log('.look/ is gone.');
  process.exit(0);
}
const show = has('show'),
  only = has('phone') ? 'phone' : has('desktop') ? 'desktop' : '',
  click = opt('click'),
  out = path.resolve(opt('out') || '.look');
if (!argv.length) {
  console.log(
    'usage: look <page.html | address> [more pages to compare] [--click "text of a control"] [--phone | --desktop] [--out folder]',
  );
  process.exit(1);
}
const there = (p) => fs.existsSync(path.resolve(p)),
  find = (p) => {
    if (/^(https?|file):/i.test(p)) return p;
    const parts = p.split('#'); // a file name may have a # in it
    let n = parts.length;
    while (n > 1 && !there(parts.slice(0, n).join('#'))) n--;
    const f = parts.slice(0, n).join('#');
    if (there(f)) return pathToFileURL(path.resolve(f)).href + p.slice(f.length);
    // localhost:3000 and example.com/about are addresses, a missing about.html is not
    const [host] = p.split(/[/?#]/),
      site = /^(localhost|\[::1\]|\d+(\.\d+){3}|([\p{L}\p{N}-]+\.)+(\p{L}{2,}|xn--[a-z\d-]+))(:\d+)?$/iu,
      file = /\.(html?|xhtml|php|mdx?|svg|png|jpe?g|webp|gif|pdf|[cm]?[jt]sx?|css|vue|svelte|astro|json|txt)$/i;
    if (site.test(host) && !file.test(host)) return address(p);
    console.log('No such file: ' + f);
    process.exit(1);
  },
  urls = argv.map(find);
fs.mkdirSync(out, { recursive: true });
if (path.basename(out) === '.look') fs.writeFileSync(path.join(out, '.gitignore'), '*\n'); // the pictures never end up in a commit
let browser;
try {
  const own = (u) => !/^https?:/i.test(u) || /^(localhost|127\.0\.0\.1|\[::1\]|.+\.(localhost|test|local))$/.test(new URL(u).hostname);
  browser = await openBrowser({ strangers: !urls.every(own) });
} catch (e) {
  console.log(
    e.message === 'NO_BROWSER'
      ? 'No Chrome, Edge, Brave or Chromium found, so nothing was looked at. Set CHROME_PATH if one is installed elsewhere, and say in the hand-over that the page was not checked by eye.'
      : e.message === 'NOT_SAFE'
        ? 'The browser only starts with its protection off here, so a page on the internet was not opened. Look at a local copy instead.'
        : e.message,
  );
  process.exit(2);
}

const press = async (t) => {
  if (!click) return;
  const hit = await t.run(async (words) => {
    const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase(),
      name = (e) => norm(e.innerText || e.getAttribute('aria-label') || e.value),
      all = [
        ...document.querySelectorAll(
          'button,a,summary,label,select,input,[role=button],[role=tab],[role=row],[tabindex],[onclick]',
        ),
      ].filter((e) => e.getClientRects().length),
      e = all.find((e) => name(e) === norm(words)) || all.find((e) => name(e).includes(norm(words)));
    if (!e) return false;
    e.scrollIntoView({ block: 'center' });
    e.focus?.();
    e.click();
    return true;
  }, click);
  if (!hit) console.log(`No control says "${click}".`);
  await t.settled();
};
const walk = (t) =>
  t.run(async () => {
    const step = innerHeight * 0.7;
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 20000); y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 350));
    return document.documentElement.scrollHeight;
  });
if (urls.length > 1) {
  // openings side by side, on a laptop only: they are sketches, the phone comes with the real page
  const cells = await Promise.all(
    urls.slice(0, 6).map(async (u) => {
      const t = await openTab(browser, { width: 1440, height: 900 });
      await t.go(u);
      const b = await t.shot();
      await t.close();
      return 'data:image/jpeg;base64,' + b.toString('base64');
    }),
  );
  const t = await openTab(browser, { width: 2320, height: 780 * Math.ceil(cells.length / 2) }),
    file = path.join(out, 'compare.png');
  await t.html(
    `<style>body{margin:0;background:#777;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px;font:600 34px system-ui;color:#fff}img{width:1130px;display:block;margin-top:6px}</style>` +
      cells.map((d, i) => `<section>${'ABCDEF'[i]}<img src="${d}"></section>`).join(''),
  );
  const H = await t.run(() => document.documentElement.scrollHeight);
  await t.shot(file, { x: 0, y: 0, width: 2320, height: H });
  await browser.close();
  if (show) {
    const [cmd, ...args] = { darwin: ['open'], win32: ['rundll32', 'url.dll,FileProtocolHandler'] }[process.platform] || ['xdg-open'];
    spawn(cmd, [...args, file], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
    await new Promise((r) => setTimeout(r, 300));
  }
  console.log(`${file}  the first screens side by side: ${argv.map((a, i) => `${'ABCDEF'[i]} is ${a}`).slice(0, 6).join(', ')}`);
  process.exit(0);
}
const faults = new Map(),
  add = (where, list) => {
    for (const f of list) faults.set(f, [...(faults.get(f) || []), where]);
  },
  made = [],
  url = urls[0];
const visit = async (t) => {
  await t.go(url);
  if (await t.run(() => /html/.test(document.contentType))) return;
  console.log(t.problems[0] || `${argv[0]} is not a web page, so there is nothing to check. Open the file itself, or put it on a page.`);
  process.exit(1);
};
const main = async ([name, width, height]) => {
  const phone = name === 'phone',
    t = await openTab(browser, { width, height, phone, scale: 1 });
  await visit(t);
  await t.pause(100);
  const hidden = await t.run(inspect, 'hidden');
  await press(t);
  const first = path.join(out, `${name}.png`);
  if (!phone) {
    await t.shot(first);
    made.push(`${first}  first screen, 1440 by 900`);
  }
  const H = await walk(t),
    slice = phone ? (H > 10200 ? 2600 : H > 5100 ? 1688 : 844) : H > 9600 ? 2200 : 1600,
    k = phone ? (slice > 2000 ? 0.62 : slice > 844 ? 0.9 : 1) : 0.5,
    area = { x: 0, y: 0, width, height: Math.min(H, 16000), scale: k },
    text = (await t.run(still), await t.run(settle, H), await t.run(inks)),
    tall = await t.shot(null, area);
  await t.run(blank, true);
  const bare = await t.shot(null, { ...area, scale: 0.5 });
  await t.run(blank, false);
  const h = await openTab(browser, { width: 200, height: 200 }),
    checks = h.run(measure, 'data:image/jpeg;base64,' + bare.toString('base64'), text, 0.5);
  if (phone) {
    const cut = await columns(browser, tall, width, H, slice, k, 6, first);
    made.push(`${first}  the whole phone page, read left to right${cut ? ' (the end is cut off)' : ''}`);
  } else if (H > height * 1.12) {
    const f = path.join(out, 'whole.png');
    const cut = await columns(browser, tall, width, H, slice, k, 6, f);
    made.push(`${f}  the whole page, read left to right${cut ? ' (the end is cut off)' : ''}`);
  }
  const faint = await checks;
  await h.close();
  if (faint.length)
    add(name, [
      `text is too faint against what is behind it: ${faint.slice(0, 4).join('; ')}${faint.length > 4 ? `; and ${faint.length - 4} more` : ''}`,
    ]);
  add(name, [...hidden, ...(await t.run(inspect, 'all'))]);
  if (!phone || only) for (const p of [...new Set(t.problems)].slice(0, 6)) add(name, [p]);
  await t.close();
};
const narrow = async ([width, height]) => {
  const t = await openTab(browser, { width, height, phone: width < 700 });
  await visit(t);
  await press(t);
  add(`${width} wide`, await t.run(inspect, 'width'));
  await t.close();
};
try {
  await Promise.all([
    ...[
      ['desktop', 1440, 900],
      ['phone', 390, 844],
    ]
      .filter((v) => !only || only === v[0])
      .map(main),
    ...(only === 'desktop'
      ? []
      : [
          [320, 640],
          [768, 1024],
        ]
    ).map(narrow),
  ]);
} finally {
  await browser.close();
}
console.log(made.sort().join('\n'));
console.log(
  faults.size ? `\n${faults.size} to fix or to have a reason for:` : '\nNothing measurable is wrong. Now look at the pictures.',
);
for (const [f, where] of faults) console.log(`- [${[...new Set(where)].join(', ')}] ${f}`);
