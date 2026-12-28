#!/usr/bin/env node
// node photo.mjs find "glacier" "ice cave" [--tall | --wide]     one numbered sheet of free pictures for up to four searches, to choose from by eye
// node photo.mjs take 7 images/ice.jpg [31 images/map.jpg]       saves number 7 (and 31) at a sensible size and prints the colours and the credit line; --width 1920 is the default
// The numbers go on from one sheet to the next, so any picture on any sheet can still be taken.
// Free sources, no key: pictures reviewed as good by Wikimedia Commons (photographs, and paintings and prints in museums), the WordPress Photo Directory (CC0),
// and Openverse when those two have little. Only the search words are sent, and to Wikimedia also who made this tool: it allows a program that names
// a website 200 requests a minute, and ten to one that doesn't. Use plain words for the subject, never the client's name.
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser, openTab } from './browser.mjs';

const argv = process.argv.slice(2),
  flag = (n) => {
    const i = argv.indexOf('--' + n);
    return i >= 0 && !!argv.splice(i, 1);
  },
  opt = (n, d) => {
    const i = argv.indexOf('--' + n);
    return i < 0 ? d : argv.splice(i, 2)[1];
  };
const tall = flag('tall'),
  wide = flag('wide'),
  fits = (x) => (!tall || x.h > x.w) && (!wide || x.w > x.h * 1.2),
  width = +opt('width', 1920),
  [verb, a, b] = argv,
  searches = argv.slice(1, 5),
  out = path.resolve('.look'),
  memo = path.join(out, 'photos.json');
const usage = () => {
  console.log(
    'usage: photo find "one or two plain nouns" ["another search"] [--tall | --wide]\n       photo take <number> <file.jpg> [<number> <file.jpg> ...] [--width 1920]',
  );
  process.exit(1);
};
if (!['find', 'take'].includes(verb) || !a || (verb === 'take' && !b)) usage();
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, '.gitignore'), '*\n');
const wikimedia = (url) => /(^|\.)wikimedia\.org$/.test(new URL(url).hostname),
  headers = (url) => ({ 'user-agent': wikimedia(url) ? 'TenuredPhotoBot/1.0 (https://asktenured.com)' : 'page-design-helper/1.0 (free picture search)' }),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  clean = (s) =>
    String(s || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#?\w+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
let answered = false;
const refused = new Set(),
  silent = new Set(); // the searches a library did not answer
let asking = 0; // Wikimedia wants three requests at a time at most, and longer and longer waits from a program it turned away
const get = async (url, words) => {
  const { host } = new URL(url),
    wiki = wikimedia(url);
  for (const wait of wiki ? [0, 1000, 2000, 4000, 8000] : [0, 1000, 2500]) {
    if (refused.has(host)) break;
    await sleep(wait);
    while (wiki && asking >= 3) await sleep(100);
    asking += wiki;
    try {
      const r = await fetch(url, { headers: headers(url), signal: AbortSignal.timeout(9000) });
      if (r.status === 429) refused.add(host);
      const j = r.ok ? await r.json() : { error: 1 }; // "search is too busy" comes as an answer with an error in it
      if (!j.error) {
        answered = true;
        return j;
      }
    } catch {
      if (wait) break; // two that hang are enough
    } finally {
      asking -= wiki;
    }
  }
  silent.add(words);
  return null;
};

async function commons(words, n) {
  const shape = tall ? ' fileh:>1500' : ' filew:>1500',
    j = await get(
      'https://commons.wikimedia.org/w/api.php?' +
        new URLSearchParams({
          action: 'query',
          format: 'json',
          origin: '*',
          generator: 'search',
          gsrsearch: `${words} filemime:jpeg${shape} haswbstatement:P6731=Q63348069|P6731=Q63348049`,
          gsrnamespace: 6,
          gsrlimit: n,
          prop: 'imageinfo',
          iiprop: 'url|size|extmetadata',
          iiurlwidth: 400,
          iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist',
        }),
      words,
    );
  return Object.values(j?.query?.pages || {})
    .sort((x, y) => x.index - y.index)
    .map((p) => {
      const i = p.imageinfo[0],
        m = i.extmetadata || {},
        lic = clean(m.LicenseShortName?.value),
        by = clean(m.Artist?.value).slice(0, 70) || 'unknown';
      const free = /^(cc0|public domain|pd)/i.test(lic);
      return {
        title: p.title.slice(5).replace(/\.\w+$/, ''),
        w: i.width,
        h: i.height,
        thumb: i.thumburl,
        file: i.width > 1920 ? i.thumburl.replace(/\/\d+px-/, '/1920px-').split('?')[0] : i.url,
        big: i.width > 3840 ? i.thumburl.replace(/\/\d+px-/, '/3840px-').split('?')[0] : i.url,
        page: i.descriptionurl,
        lic,
        credit: free
          ? ''
          : `<a href="${i.descriptionurl}">Photo: ${by}</a>, ${m.LicenseUrl?.value ? `<a href="${m.LicenseUrl.value}">${lic}</a>` : lic}`,
      };
    })
    .filter((x) => x.w && !/fair use|non-?free/i.test(x.lic));
}
async function openverse(words, n) {
  const j = await get(
      'https://api.openverse.org/v1/images/?' +
        new URLSearchParams({
          q: words,
          license_type: 'commercial,modification',
          size: 'large',
          ...((tall || wide) && { aspect_ratio: tall ? 'tall' : 'wide' }),
          extension: 'jpg',
          page_size: 20,
        }),
      words,
    ),
    by = {},
    wiki = (u, px) =>
      /upload\.wikimedia\.org\/wikipedia\/commons\/\w\/\w\w\//.test(u) &&
      u.replace('/commons/', '/commons/thumb/').replace(/\/([^/]+)$/, `/$1/${px}px-$1`);
  return (j?.results || [])
    .filter(
      (x) =>
        Math.max(x.width, x.height) >= 1500 &&
        !/editor_1024/.test(x.url) &&
        x.width < x.height * 3 &&
        (by[x.creator] = (by[x.creator] || 0) + 1) < 3,
    )
    .slice(0, n)
    .map((x) => {
      const free = /cc0|pdm/.test(x.license),
        lic = free ? 'public domain' : `CC ${x.license.toUpperCase()} ${x.license_version || ''}`.trim(),
        big = x.width > 1920 && wiki(x.url, 1920);
      return {
        title: clean(x.title),
        w: x.width,
        h: x.height,
        thumb: (x.width > 500 && wiki(x.url, 500)) || x.thumbnail,
        file: big || x.url,
        big: x.url,
        page: x.foreign_landing_url,
        lic,
        credit: free
          ? ''
          : `<a href="${x.foreign_landing_url}">Photo: ${clean(x.creator).slice(0, 70) || 'unknown'}</a>, <a href="${x.license_url}">${lic}</a>`,
      };
    });
}
async function wordpress(words, n) {
  const j = await get(
    'https://wordpress.org/photos/wp-json/wp/v2/photos?' +
      new URLSearchParams({ search: words, per_page: n, _embed: 'wp:featuredmedia', ...((tall || wide) && { 'photo-orientations': tall ? 24 : 23 }) }),
    words,
  );
  return (Array.isArray(j) ? j : [])
    .map((p) => {
      const d = p._embedded?.['wp:featuredmedia']?.[0]?.media_details;
      return {
        title: clean(p.title?.rendered),
        w: d?.width || 0,
        h: d?.height || 0,
        thumb: p['photo-thumbnail-url'],
        file: (d?.sizes?.['2048x2048'] || d?.sizes?.['1536x1536'] || d?.sizes?.full || {}).source_url,
        page: p.link,
        lic: 'CC0',
        credit: '',
      };
    })
    .filter((x) => x.file);
}

let browser;
const needBrowser = async () => {
  try {
    browser = await openBrowser();
  } catch {
    console.log('No browser to show or resize pictures with.');
    process.exit(2);
  }
};
if (verb === 'find') {
  const each = searches.length > 1 ? 12 : 24,
    groups = await Promise.all(
      searches.map(async (q, n) => {
        await sleep(n * 250);
        // Wikimedia cannot be asked for a shape, so ask it for more and keep what fits.
        const [all, wp] = await Promise.all([commons(q, tall || wide ? 50 : 18), wordpress(q, 10)]),
          best = all.filter(fits),
          more = best.length < 6 ? await openverse(q, 12) : [],
          half = Math.ceil(each * 0.65);
        return [...best.slice(0, wp.length + more.length ? half : each), ...more, ...wp, ...best.slice(half)].map((x) => ({
          ...x,
          q,
        }));
      }),
    ),
    seen = new Set();
  const list = groups.flatMap((g) =>
    g.filter((x) => !seen.has(x.page) && seen.add(x.page) && fits(x)).slice(0, each),
  );
  let before = { sheets: 0, list: [] };
  try {
    before = JSON.parse(fs.readFileSync(memo, 'utf8'));
  } catch {}
  const start = before.list.length,
    sheet = before.sheets + 1;
  if (!list.length && !answered) {
    console.log('The picture libraries could not be reached. Make the picture in code, or use what the project has.');
    process.exit(0);
  }
  // A search that a library did not answer is named, however much the others brought: silence is not the same as nothing there.
  const names = (of) => of.map((q) => `"${q}"`).join(', '),
    again = searches.filter((q) => silent.has(q)),
    none = searches.filter((q) => !silent.has(q) && !list.some((x) => x.q === q)),
    rest = [
      again.length && `A picture library did not answer for ${names(again)}. Search for that again in a minute, there may be better ones.`,
      none.length && `Nothing found for ${names(none)}. Try the plainest noun for the thing itself, or make the picture in code.`,
    ].filter(Boolean);
  if (!list.length) {
    console.log(rest.join('\n'));
    process.exit(0);
  }
  fs.writeFileSync(memo, JSON.stringify({ ...before, sheets: sheet, list: [...before.list, ...list] }));
  await needBrowser();
  const t = await openTab(browser, { width: 1500, height: 900 }),
    esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  await t.html(
    `<style>body{margin:0;background:#161616;color:#ddd;font:12px system-ui;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:10px}figure{margin:0}img{width:100%;height:170px;object-fit:contain;background:#000;display:block}b{color:#fff;font-size:15px}h2{grid-column:1/-1;margin:4px 0 0;font:600 15px system-ui;color:#fff}</style>` +
      list
        .map(
          (x, i) =>
            `${x.q !== list[i - 1]?.q ? `<h2>${esc(x.q)}</h2>` : ''}<figure><img src="${esc(x.thumb)}"><b>${start + i + 1}</b> ${esc(x.title.slice(0, 40))}</figure>`,
        )
        .join(''),
  );
  await t.run(async () => {
    await Promise.race([
      Promise.all(
        [...document.images].map(
          (i) =>
            i.complete ||
            new Promise((r) => {
              i.onload = i.onerror = r;
            }),
        ),
      ),
      new Promise((r) => setTimeout(r, 9000)),
    ]);
  });
  const H = await t.run(() => document.documentElement.scrollHeight),
    f = path.join(out, sheet > 1 ? `photos-${sheet}.png` : 'photos.png');
  await t.shot(f, { x: 0, y: 0, width: 1500, height: H });
  await browser.close();
  console.log(
    `${f}  ${list.length} free pictures, numbers ${start + 1} to ${start + list.length}. Then the same command with: take <number> <file.jpg>`,
  );
  if (rest.length) console.log(rest.join('\n'));
} else {
  let before = { list: [] };
  try {
    before = JSON.parse(fs.readFileSync(memo, 'utf8'));
  } catch {}
  before.saved ||= []; // what was saved from here, which may be saved over; any other file is the person's own
  for (let i = 1; i + 1 < argv.length; i += 2) {
    const file = path.resolve(argv[i + 1]);
    if (fs.existsSync(file) && !before.saved.includes(file)) console.log(`${argv[i + 1]} is already there. Choose another name.`);
    else if (await take(before.list[+argv[i] - 1], argv[i], argv[i + 1])) before.saved.push(file);
  }
  if (before.list.length) fs.writeFileSync(memo, JSON.stringify(before));
  await browser?.close();
}

async function take(x, number, file) {
  if (!x) return console.log(`There is no number ${number} on the sheets.`);
  let data;
  for (const [u, wait] of [
    [(width > 1920 && x.big) || x.file, 0],
    [x.file, 2500],
    [x.big, 4000],
    [x.thumb, 1500],
  ]) {
    if (!u) continue;
    await sleep(wait);
    try {
      const r = await fetch(u, { headers: headers(u), signal: AbortSignal.timeout(45000) });
      if (r.ok) {
        data = Buffer.from(await r.arrayBuffer());
        break;
      }
    } catch {}
  }
  if (!data) return console.log(`Number ${number} did not download. Choose another.`);
  if (!browser) await needBrowser();
  const t = await openTab(browser, { width: 800, height: 600 });
  await t.html('<canvas></canvas>');
  const r = await t.run(
    async (src, max, png) => {
      const i = new Image();
      i.src = src;
      await i.decode();
      const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight * 0.8)),
        c = document.querySelector('canvas');
      c.width = Math.round(i.naturalWidth * k);
      c.height = Math.round(i.naturalHeight * k);
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(i, 0, 0, c.width, c.height);
      let q = 0.82,
        u;
      do {
        u = c.toDataURL(png, q);
        q -= 0.08;
      } while (u.length > 700000 && q > 0.4);
      const s = document.createElement('canvas');
      s.width = 6;
      s.height = 4;
      s.getContext('2d').drawImage(c, 0, 0, 6, 4);
      const d = s.getContext('2d').getImageData(0, 0, 6, 4).data,
        px = [];
      for (let n = 0; n < 24; n++) px.push('#' + [0, 1, 2].map((j) => d[n * 4 + j].toString(16).padStart(2, '0')).join(''));
      return { u, w: c.width, h: c.height, px };
    },
    `data:image/jpeg;base64,${data.toString('base64')}`,
    width,
    /\.webp$/i.test(file) ? 'image/webp' : 'image/jpeg',
  );
  await t.close();
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const bytes = Buffer.from(r.u.split(',')[1], 'base64');
  fs.writeFileSync(file, bytes);
  console.log(
    `${file}  ${r.w}x${r.h}, ${Math.round(bytes.length / 1024)} KB\ncolours, top row to bottom row: ${[0, 1, 2, 3].map((n) => r.px.slice(n * 6, n * 6 + 6).join(' ')).join(' | ')}\n${x.credit ? 'credit, small, near the picture or in the footer: ' + x.credit : 'no credit needed (' + x.lic + ')'}`,
  );
  return true;
}
