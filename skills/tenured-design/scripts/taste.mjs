#!/usr/bin/env node
// node taste.mjs show                            what this person likes, as saved so far
// node taste.mjs learn linear.app stripe.com     opens the sites they like, measures them, saves the numbers and makes one picture of each
// node taste.mjs note "Picked B for Paynudge"    adds a line about what they chose or said
// Saved as plain text in ~/.tenured/taste.md on this computer and sent nowhere. With --project it is design-taste.md in this folder instead, and one found here is used first.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openBrowser, openTab, columns, address } from './browser.mjs';
import { still } from './inspect.mjs';

let file; // where the taste is kept, chosen just below
const argv = process.argv.slice(2),
  at = argv.indexOf('--project'),
  project = at >= 0 && !!argv.splice(at, 1),
  here = path.resolve('design-taste.md'),
  [what, ...rest] = argv,
  today = new Date().toLocaleDateString('sv'), // 2026-12-23
  EMPTY =
    '# Taste\n\nWhat this person likes, read by the design skill before it starts. Change or delete anything. The first list is measured again when a site is named again, so put your own words in the second.\n\n## Sites they like\n\n## What they chose and said\n';

file = project || fs.existsSync(here) ? here : path.join(os.homedir(), '.tenured', 'taste.md');

// The file is two lists under two headings. Anything else a person writes in it stays where it is.
const read = () => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/[ \t\r]+$/gm, '') : ''),
  add = (heading, line, replaces) => {
    const lines = (read() || EMPTY).trimEnd().split('\n'),
      find = () => lines.findIndex((l) => l.replace(/^#+/, '##') === heading) + 1;
    if (!find()) lines.push('', heading);
    const start = find();
    let i = start;
    while (i < lines.length && !/^#+ /.test(lines[i]))
      if (replaces && lines[i].startsWith(replaces)) lines.splice(i, 1);
      else i++;
    while (i > start && !lines[i - 1]) i--;
    lines.splice(i, 0, ...(i === start ? ['', line] : [line]));
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, lines.join('\n') + '\n');
    } catch {
      console.log(`Not saved: ${file} cannot be written from here. Ask to be allowed to, or add --project to keep it in this folder.`);
      process.exit(1);
    }
  },
  SITES = '## Sites they like',
  NOTES = '## What they chose and said';

if (!what || what === 'show') {
  console.log(read().trim() ? `${file}\n\n${read().trim()}` : 'Nothing saved yet.');
  process.exit(0);
}
if (what === 'note' && rest.join(' ').trim()) {
  add(NOTES, `- ${today}: ${rest.join(' ').replace(/\s+/g, ' ').trim()}`);
  console.log(`Saved in ${file}`);
  process.exit(0);
}
if (what !== 'learn' || !rest.length) {
  console.log('usage: taste show | learn <address> [more addresses] | note "what they chose or said"   [--project]');
  process.exit(1);
}

// Runs inside the page: the sizes, faces, corners and pictures of what a visitor sees first.
const look = () => {
  const H = innerHeight,
    W = innerWidth,
    cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const paint = (c) => {
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = '#0000';
      cx.fillStyle = c;
      cx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data;
      return { a: a / 255, hex: '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('') };
    },
    seen = (e) => {
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > 0.1;
    },
    onScreen = (e) => {
      const r = e.getBoundingClientRect();
      return seen(e) && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    },
    px = (e) => parseFloat(getComputedStyle(e).fontSize),
    middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)],
    most = (map) => [...map].sort((a, b) => b[1] - a[1])[0]?.[0],
    count = (map, k, n = 1) => map.set(k, (map.get(k) || 0) + n);
  // A builder such as Next.js renames a typeface to __Inter_a1b2c3, so take that off again.
  const face = (s) =>
    s.fontFamily
      .split(',')[0]
      .replace(/["']/g, '')
      .replace(/^__|_[0-9a-f]{5,}$|_Fallback.*$/g, '')
      .replace(/[^\p{L}\p{N} ._-]/gu, '')
      .split(/\s+/)
      .slice(0, 3)
      .join(' ')
      .slice(0, 30);
  const texts = [],
    faces = new Map(),
    body = new Map();
  let words = 0,
    first = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode.textContent.trim(),
      e = walker.currentNode.parentElement;
    if (!t || !e || e.closest('script,style,noscript,svg') || !seen(e)) continue;
    // Japanese and Chinese have no spaces between words, so two characters count as one.
    const n = Math.max(t.split(/\s+/).length, Math.round((t.match(/[\u3040-\u30ff\u3400-\u9fff]/g) || []).length / 2)),
      size = px(e),
      top = e.getBoundingClientRect().top + scrollY;
    words += n;
    if (onScreen(e)) first += n;
    count(faces, face(getComputedStyle(e)), n);
    if (size >= 13 && size <= 24 && n > 5) count(body, Math.round(size), n);
    texts.push({ e, size, top, n });
  }
  // The headline is the h1, unless that is a small or hidden one; then it is the largest line on the first screen.
  const biggest = (e) => texts.filter((t) => e.contains(t.e)).sort((a, b) => b.size - a.size)[0]?.e,
    opening = texts.filter((t) => t.top < H && t.size >= 28).sort((a, b) => b.size - a.size)[0]?.e,
    h1 = [...document.querySelectorAll('h1')].filter(seen).map(biggest).find((e) => e && px(e) >= 28),
    head = h1 || opening,
    hs = head && getComputedStyle(head),
    block = head?.closest('h1,h2') || head;
  const h2 = [...document.querySelectorAll('h2')].filter(seen).map(biggest).filter(Boolean).map(px).filter((v) => v >= 20);
  // The main button is the filled one that stands out most, by its size, its colour and its contrast with the page.
  // A button may be see-through itself and be painted by its ::before or by something inside it.
  // Tabs, switches and the round chat button in the corner are not it.
  const rgb = (hex) => hex.slice(1).match(/../g).map((v) => parseInt(v, 16)),
    corner = (e) => e && ((getComputedStyle(e).position === 'fixed' && e.offsetWidth < W / 2 && e.getBoundingClientRect().top > H / 2) || corner(e.parentElement)),
    button = [...document.querySelectorAll('a,button,[role=button]')]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          onScreen(e) && r.height >= 30 && r.height < 84 && r.width >= 40 && r.width < 420 && !e.matches('[role=tab],[aria-pressed],[aria-selected]') && !corner(e) &&
          e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        );
      })
      .flatMap((e) => [e, ...e.querySelectorAll('*')].filter(onScreen).flatMap((n) => ['', '::before', '::after'].map((part) => [e, n, part])))
      .map(([e, n, part]) => {
        const s = getComputedStyle(n, part),
          r = part ? { width: parseFloat(s.width), height: parseFloat(s.height) } : n.getBoundingClientRect(),
          c = paint(s.backgroundColor),
          none = c.a < 0.6 || !(r.height >= 24) || (part && (s.content === 'none' || +s.opacity < 0.6 || s.transform !== 'none'));
        if (none) return { score: 0 };
        let behind = part ? n : n.parentElement;
        while (behind && paint(getComputedStyle(behind).backgroundColor).a < 0.5) behind = behind.parentElement;
        const v = rgb(c.hex),
          ground = rgb(behind ? paint(getComputedStyle(behind).backgroundColor).hex : '#ffffff'),
          strong = Math.max(...v) - Math.min(...v),
          big = r.width > 60 || (r.width > e.offsetWidth * 0.6 && strong > 80); // a small one is an icon, unless its colour is strong
        return { s, hex: c.hex, height: r.height, size: r.width * r.height, score: big ? 2 * strong + Math.max(...v.map((n, i) => Math.abs(n - ground[i]))) : 0 };
      })
      .filter((b) => b.score > 60)
      .sort((a, b) => b.score * b.size - a.score * a.size)[0],
    panels = new Map();
  for (const e of document.querySelectorAll('div,article,li,section,figure,img,video')) {
    const r = e.getBoundingClientRect(),
      s = getComputedStyle(e);
    if (r.width < 160 || r.height < 110 || r.width > W * 0.96) continue;
    if (paint(s.backgroundColor).a < 0.04 && !parseFloat(s.borderTopWidth) && !/IMG|VIDEO/.test(e.tagName)) continue;
    count(panels, Math.round(parseFloat(s.borderTopLeftRadius)));
  }
  // A tag of the site's own, such as <vimeo-video>, keeps its picture inside, where it cannot be seen from here.
  const media = [...document.querySelectorAll('img,video,canvas,svg,iframe')]
      .concat([...document.querySelectorAll('body *')].filter((e) => /url\(/.test(getComputedStyle(e).backgroundImage) || (e.shadowRoot && !e.shadowRoot.querySelector('h1,h2,h3,p,slot'))))
      .filter(onScreen)
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 90 && r.height > 90),
    cells = 1200;
  const round = [...panels].filter(([r]) => r && r < 100),
    rounded = round.reduce((n, [, k]) => n + k, 0);
  let covered = 0;
  for (let i = 0; i < cells; i++) {
    const x = (((i % 40) + 0.5) / 40) * W,
      y = ((Math.floor(i / 40) + 0.5) / 30) * H;
    if (media.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom)) covered++;
  }
  const radius = (s, h) => (parseFloat(s.borderTopLeftRadius) >= h / 2 - 1 ? 'pill' : `${Math.round(parseFloat(s.borderTopLeftRadius))}px corners`);
  return {
    title: document.title,
    words,
    first,
    covered: Math.round((covered / cells) * 100),
    height: document.documentElement.scrollHeight,
    head: head && {
      px: Math.round(px(head)),
      weight: hs.fontWeight,
      line: +(parseFloat(hs.lineHeight) / px(head)).toFixed(2) || 0,
      letters: +(parseFloat(hs.letterSpacing) / px(head)).toFixed(3) || 0,
      face: face(hs),
      words: Math.min(block.innerText.trim().split(/\s+/).length, texts.reduce((n, t) => n + (block.contains(t.e) && t.size >= px(head) / 2 ? t.n : 0), 0)), // without a small widget inside it
      centred: getComputedStyle(block).textAlign === 'center',
    },
    h2: h2.length ? Math.round(middle(h2)) : 0,
    body: most(body) || 0,
    faces: [...faces].filter(([, n]) => n > words * 0.06).sort((a, b) => b[1] - a[1]).map(([f]) => f).slice(0, 3),
    button: button && `${button.hex}, ${radius(button.s, button.height)}`,
    panels: !panels.size ? '' : rounded * 4 >= (panels.get(0) || 0) && rounded ? `${most(round)}px` : 'square',
    status: performance.getEntriesByType('navigation')[0]?.responseStatus || 0,
  };
};
// Runs inside the page: says no to a cookie banner, or closes it. Never yes, because that is for the person to say.
// With `hide`, what is still there goes out of sight, together with the dark layer behind it.
const refuse = (hide) => {
  const inside = (root) => [...root.querySelectorAll('*')].flatMap((e) => (e.shadowRoot ? [e, ...inside(e.shadowRoot)] : [e])),
    all = inside(document).filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })),
    // The banner makers' own names for their button: OneTrust, Cookiebot, Usercentrics, Didomi, TrustArc, CookieYes, Complianz, Osano, Axeptio, iubenda, Termly.
    named =
      '#onetrust-reject-all-handler,.ot-pc-refuse-all-handler,#CybotCookiebotDialogBodyButtonDecline,#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll,[data-testid=uc-deny-all-button],.uc-deny-button,#didomi-notice-disagree-button,.didomi-continue-without-agreeing,#truste-consent-required,.cky-btn-reject,.cmplz-deny,.osano-cm-denyAll,#axeptio_btn_dismiss,.iubenda-cs-reject-btn,[data-tid=banner-decline]',
    no =
      /reject|decline|\bdeny|refuse|disagree|ablehn|verweiger|rechaz|deneg|rifiut|weiger|afwijz|(without|sans|sin|senza|ohne|zonder) .*(accept|agree|acept|accett|zustimm|einwillig)|\b(only|nur|s[oó]lo|alleen|uniquement|seulement)\b.*(n[eé]ces|essen[tz]|esencial|erforder|notwendig|technisch|tecnic|noodzak|function)|(necessary|essential)( cookies)? only/i,
    shut = /^(got it|ok(ay)?|close|dismiss|hide|verstanden|schließen|compris|fermer|entendido|cerrar|ho capito|chiudi|begrepen|sluiten)\b|^[x×✕]$/i,
    asks = /accept|agree|allow|consent|privacy|akzept|zustimm|einverstanden|acept|accett|accord|toestaan|akkoord/i,
    about = (e) => `${e.innerText} ${e.shadowRoot?.textContent} ${e.id} ${e.className} ${e.title}`,
    // A box around the page itself is not a banner, even when it has a cookie link at the bottom.
    cookie = (e) => /cookie|consent/i.test(about(e)) && (e.innerText || '').length < 3000 && !e.querySelector('h1,main,nav,footer'),
    says = (re) => (e) => {
      const t = (e.innerText || e.getAttribute('aria-label') || '').trim();
      if (t.length > 45 || !re.test(t) || !e.matches('button,[role=button],a:not([href]),a[href^="#"]')) return false;
      for (let n = e; n && n !== document.body; n = n.parentElement || n.getRootNode().host) if (cookie(n)) return true;
    },
    button = all.find((e) => e.matches(named)) || all.find(says(no)) || all.find(says(shut));
  button?.click();
  if (!hide) return;
  const fixed = all.filter((e) => getComputedStyle(e).position === 'fixed'),
    // A shop's "Order cookies" bar asks for nothing, so it stays.
    boxes = fixed.filter((e) => !e.closest('header,nav') && !e.querySelector('h1,main,nav,footer') && ((cookie(e) && asks.test(about(e))) || [...e.querySelectorAll('iframe')].some(cookie)));
  for (const e of boxes) e.style.setProperty('display', 'none', 'important');
  if (boxes.length)
    for (const e of fixed)
      if (e.contains(e.getRootNode().elementFromPoint(innerWidth / 2, innerHeight / 2)) && !/\S/.test(e.innerText) && e.offsetHeight >= innerHeight * 0.95 && !e.querySelector('img,svg,video,canvas,iframe'))
        e.style.setProperty('display', 'none', 'important');
};
// Runs on a picture of the whole page at a quarter of its size: which colours fill it, and how much empty space lies between the parts.
const colours = async (src) => {
  const im = new Image();
  im.src = src;
  await im.decode();
  const c = document.createElement('canvas'),
    w = (c.width = Math.round(im.width / 2)),
    h = (c.height = Math.round(im.height / 2)),
    x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data,
    bins = new Map();
  let strong = 0;
  for (let i = 0; i < d.length; i += 4) {
    const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3),
      b = bins.get(k) || [0, 0, 0, 0];
    b[0]++;
    b[1] += d[i];
    b[2] += d[i + 1];
    b[3] += d[i + 2];
    bins.set(k, b);
    if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 80) strong++;
  }
  // Neighbouring shades count as one ground.
  const left = [...bins.values()].map(([n, r, g, b]) => ({ n, c: [r / n, g / n, b / n] })).sort((a, b) => b.n - a.n),
    grounds = [];
  while (left.length && grounds.length < 3) {
    const g = left[0],
      near = (o) => Math.max(...o.c.map((v, i) => Math.abs(v - g.c[i]))) < 9;
    let n = 0;
    for (let i = left.length - 1; i >= 0; i--)
      if (near(left[i])) {
        n += left[i].n;
        left.splice(i, 1);
      }
    grounds.push({ share: Math.round((n / (w * h)) * 100), hex: '#' + g.c.map((v) => (v > 252.5 ? 255 : Math.round(v)).toString(16).padStart(2, '0')).join('') });
  }
  grounds.sort((a, b) => b.share - a.share);
  const gaps = [];
  let run = 0;
  for (let y = 0; y <= h; y++) {
    let blank = y < h;
    if (blank) {
      const row = (px) => (y * w + px) * 4,
        o = row(Math.round(w * 0.12));
      let off = 0;
      for (let px = Math.round(w * 0.08); px < w * 0.92; px++) {
        const i = row(px);
        if (Math.max(Math.abs(d[i] - d[o]), Math.abs(d[i + 1] - d[o + 1]), Math.abs(d[i + 2] - d[o + 2])) > 9) off++;
      }
      blank = off < 4;
    }
    if (blank) run++;
    else {
      if (run * 4 >= 72 && run * 4 <= 420) gaps.push(run * 4);
      run = 0;
    }
  }
  gaps.sort((a, b) => a - b);
  return { grounds: grounds.filter((g, i) => !i || g.share >= 6), strong: Math.round((strong / (w * h)) * 100), gap: gaps.length > 1 ? gaps[Math.floor(gaps.length / 2)] : 0 };
};

// What is saved here is read again before every design, and a page can name a typeface with a whole sentence or change what is
// measured. So nothing a page wrote is kept: typefaces come from this list, and the rest is rebuilt from numbers.
const KNOWN =
  'Inter Tight,Inter,Geist Mono,Geist,SF Pro,SF Mono,San Francisco,Helvetica Now,Helvetica Neue,Helvetica,Arial,Roboto Mono,Roboto,Open Sans,Lato,Montserrat,Poppins,Manrope,DM Sans,DM Serif,DM Mono,Work Sans,Plus Jakarta,Outfit,Sora,Figtree,Satoshi,General Sans,Cabinet Grotesk,Clash Display,Switzer,Space Grotesk,Space Mono,Bricolage Grotesque,Instrument Sans,Instrument Serif,Schibsted Grotesk,Hanken Grotesk,Familjen Grotesk,Host Grotesk,Public Sans,Source Sans,Source Serif,Source Code,IBM Plex Sans,IBM Plex Serif,IBM Plex Mono,Noto Sans,Noto Serif,Nunito,Karla,Rubik,Onest,Albert Sans,Red Hat,Archivo,Barlow,Oswald,Raleway,Mulish,Urbanist,Lexend,Epilogue,Syne,Unbounded,Fraunces,Playfair,Newsreader,Lora,Merriweather,EB Garamond,Garamond,Cormorant,Crimson,Libre Baskerville,Libre Caslon,Caslon,Baskerville,Bodoni,Didot,Spectral,Literata,Gelasio,Georgia,Times,Charter,Tiempos,Canela,GT America,GT Walsheim,GT Super,GT Sectra,GT Alpina,Graphik,Suisse,Neue Haas,Neue Montreal,Akkurat,Aeonik,Circular,Soehne,Söhne,Futura,Avenir Next,Avenir,Gotham,Proxima Nova,Gilroy,Mona Sans,Hubot Sans,Berkeley Mono,JetBrains Mono,Fira Code,Fira Sans,Menlo,Monaco,Courier,Verdana,Tahoma,Trebuchet,Segoe UI,Ubuntu,Cantarell,Gill Sans,Optima,Franklin Gothic,Univers,Mabry,Recoleta,Cooper'.split(','),
  plain = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''),
  ends = /^(variable|var|vf|display|text|sans|serif|mono|pro|web|new|roman|ui|rounded|condensed|next|std|regular|book|light|medium|semibold|bold|\d+)*$/,
  typeface = (s) =>
    /^(systemui|applesystem|blinkmacsystemfont|uisansserif)$/.test(plain(s)) ? 'the system font' : KNOWN.find((k) => plain(s).startsWith(plain(k)) && ends.test(plain(s).slice(plain(k).length))) || 'a typeface of its own',
  only = (re, s) => (re.test(s) ? s : ''),
  number = (v) => (Number.isFinite(v) ? v : 0),
  clean = (m) => ({
    title: String(m.title),
    ...Object.fromEntries(['words', 'first', 'covered', 'height', 'h2', 'body', 'status'].map((k) => [k, number(m[k])])),
    head: m.head && {
      ...Object.fromEntries(['px', 'line', 'letters', 'words'].map((k) => [k, number(m.head[k])])),
      weight: only(/^\d{1,4}$/, m.head.weight) || 'normal',
      face: typeface(m.head.face),
      centred: m.head.centred === true,
    },
    faces: [...new Set([].concat(m.faces || []).slice(0, 3).map(typeface))],
    button: only(/^#[0-9a-f]{6}, (pill|\d{1,3}px corners)$/, m.button),
    panels: only(/^(square|\d{1,3}px)$/, m.panels),
  });

const sentence = (m, p) =>
  [
    m.head &&
      `headline ${m.head.px}px, weight ${m.head.weight}${m.head.line ? `, line height ${m.head.line}` : ''}${m.head.letters ? `, letters ${m.head.letters}em` : ''}, ${m.head.words} words, ${m.head.centred ? 'centred' : 'left'}, in ${m.head.face}`,
    m.h2 && `section headings ${m.h2}px`,
    m.body && `text ${m.body}px`,
    m.faces.length > 1 && `typefaces ${m.faces.join(', ')}`,
    `largest flat colours ${p.grounds.map((g) => `${g.hex} (${g.share}%)`).join(', ')}`,
    `strong colour on ${p.strong || 'under 1'}% of the page`,
    m.button && `button ${m.button}`,
    m.panels && `panels with ${m.panels} corners`,
    p.gap && `about ${p.gap}px of space between sections`,
    m.covered && `pictures or product on ${m.covered}% of the first screen`,
    `${m.first} words there`,
    `${Math.max(1, Math.round(m.height / 900))} screens of 900px long`,
  ]
    .filter(Boolean)
    .join('; ');

const out = path.resolve('.look');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, '.gitignore'), '*\n');
let browser;
try {
  browser = await openBrowser({ strangers: true });
} catch (e) {
  const why = { NO_BROWSER: 'No Chrome, Edge, Brave or Chromium found.', NOT_SAFE: 'The browser only starts with its protection off here, so the sites were not opened.' }[e.message];
  console.log(why ? `${why} Ask for screenshots of the sites and judge them by eye.` : e.message);
  process.exit(2);
}
const learn = async (given, i) => {
  let url;
  try {
    url = new URL(address(given));
  } catch {
    return `${given}: not an address`;
  }
  const name = (url.host || path.basename(path.dirname(url.pathname))).replace(/^www\./, '') + (url.host && url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : ''),
    t = await openTab(browser, { width: 1440, height: 900 });
  try {
    await t.go(url.href);
    await t.pause(1500);
    // Twice, because some say thank you in a box of their own.
    for (const hide of [false, true]) {
      await t.run(refuse, hide);
      await t.settled(Date.now() + 3000);
    }
    const m = clean(await t.run(look));
    if (/just a moment|attention required|access denied|are you a robot|security check|verify you/i.test(m.title) || m.words < 12 || m.status >= 400)
      return `${name}: did not show its page (${m.status >= 400 ? `error ${m.status}` : m.words < 12 ? 'almost nothing on it' : 'a bot check'}). Ask for a screenshot and judge it by eye.`;
    await t.run(async () => {
      // Some pages scroll inside a box. Open the box, or the picture ends after the first screen.
      if (document.documentElement.scrollHeight < innerHeight * 1.2) {
        const box = [...document.querySelectorAll('body,body *')]
          .filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > innerHeight * 0.7 && e.scrollHeight > e.clientHeight * 1.4)
          .sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
        for (let e = box; e; e = e.parentElement) for (const [k, v] of [['height', 'auto'], ['max-height', 'none'], ['overflow', 'visible']]) e.style.setProperty(k, v, 'important');
      }
      for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 16000); y += innerHeight * 0.7) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 500));
    });
    await t.run(refuse, true); // one that waited for the scrolling
    await t.run(still);
    await t.pause(300);
    m.height = number(await t.run(() => document.documentElement.scrollHeight));
    const H = Math.min(m.height, 12000),
      whole = await t.shot(null, { x: 0, y: 0, width: 1440, height: H, scale: 0.5 }),
      h = await openTab(browser, { width: 200, height: 200 }),
      p = await h.run(colours, 'data:image/jpeg;base64,' + whole.toString('base64')),
      picture = path.join(out, `liked-${i + 1}.png`);
    await h.close();
    await columns(browser, whole, 1440, H, 2000, 0.5, 3, picture);
    if (m.height < 1350) return `${name}: only one screen long, so perhaps a cookie wall or an error page. Not saved; judge it by eye: ${picture}`;
    return { name, line: sentence(m, p), picture };
  } catch (e) {
    // Only the browser's own words: a page can throw an error that says anything.
    return `${name}: did not open (${(!e.page && e.message.match(/net::ERR_[A-Z\d_]{3,40}|took too long|browser closed/)?.[0]) || 'its page could not be measured'})`;
  } finally {
    await t.close();
  }
};
let done;
try {
  done = await Promise.all(rest.slice(0, 5).map(learn));
} finally {
  await browser.close();
}
for (const d of done) {
  if (typeof d === 'string') console.log(d + '\n');
  else {
    add(SITES, `- ${d.name}: ${d.line}`, `- ${d.name}: `);
    console.log(`${d.name}\n  ${d.picture}\n  ${d.line}\n`);
  }
}
if (rest.length > 5) console.log('Only the first five were opened.');
if (done.some((d) => d.line)) console.log(`The numbers are saved in ${file}. Open the pictures: the numbers miss what they show.`);
else process.exitCode = 3;
