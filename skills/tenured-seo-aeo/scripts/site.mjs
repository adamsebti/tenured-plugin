#!/usr/bin/env node
// Reads a site as a crawler does and lists what is measurably wrong. A second run also says what changed since the first run of this visit,
// and the first run of a later visit what changed since the last one (--fresh starts over). It reads only: ordinary page requests to the site itself.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { read, words, decode } from './html.mjs';
import { call, folder } from './record.mjs';

const argv = process.argv.slice(2),
  has = (n) => { const i = argv.indexOf('--' + n); return i >= 0 && !!argv.splice(i, 1); },
  opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv.splice(i, 2)[1]; };
const deep = has('page'), fresh = has('fresh'), moved = opt('moved', ''), limit = Math.min(500, +opt('pages', 60) || 60), as = opt('as', ''), outTo = opt('out', '');
let start = argv[0];
if (!start || /^(-h|--help)$/.test(start)) {
  console.log(`Usage:
  ${call('site')} https://example.com
      Reads up to 60 pages in about a minute and lists what is measurably wrong. Add --pages 300 for a large site
  ${call('site')} https://example.com/pricing --page
      One page in depth: what a crawler and a first-time visitor read
  ${call('site')} https://new.example --moved old-urls.txt
      After a move: does every old address lead to its new page?
Takes http://localhost:3000 too, with --as https://example.com if the copy names no public address.
Options: --fresh forgets the run before, --out <folder> keeps the files there`);
  process.exit(1);
}
if (!/^https?:/i.test(start)) start = (/^(localhost|127\.|\[::1\])/.test(start) ? 'http://' : 'https://') + start;
start = new URL(start);
// Kept with the site's record. A local copy that names no public address has none, so its files go to a temporary folder.
const nameless = /^(localhost|127\.|\[::1\])/.test(start.host) && !as,
  out = outTo ? path.resolve(outTo) : nameless ? path.join(os.tmpdir(), 'tenured-seo', path.resolve('.').replace(/\W+/g, '-').slice(-80)) : folder(as || start.host),
  kept = (f) => path.join(out, f).replace(os.homedir(), '~');
const T0 = Date.now(), BUDGET = 75_000, left = () => BUDGET - (Date.now() - T0),
  local = /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|test)$/.test(start.hostname),
  UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
// A local copy names its public address in canonicals and sitemaps. Read those as the local one.
let pub = as ? new URL(as.includes('://') ? as : 'https://' + as) : null;
const mine = (u) => { if (pub && u.host === pub.host) return new URL(u.pathname + u.search, start.origin); return u; },
  norm = (u) => { try { const x = mine(new URL(u)); x.hash = ''; return x.href; } catch { return ''; } },
  bare = (h) => h.replace(/^www\./, ''),
  home = new URL('/', start).href;

async function get(url, { ua = UA, follow = true, max = 3_000_000, ms = 12_000, method = 'GET' } = {}) {
  const hops = []; let at = url; const t = Date.now();
  for (let i = 0; i < 8; i++) {
    let res;
    try { res = await fetch(at, { method, redirect: 'manual', headers: { 'user-agent': ua, accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'accept-language': 'en' }, signal: AbortSignal.timeout(Math.max(1500, Math.min(ms, left()))) }); }
    catch (e) { return { url, final: at, status: 0, error: e.cause?.code || e.name, hops, body: '', headers: new Headers(), ms: Date.now() - t }; }
    const to = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && to) {
      await res.body?.cancel();
      let next = ''; try { next = norm(new URL(to, at).href); } catch {}
      hops.push({ from: at, status: res.status, to: next });
      if (!follow || !next || hops.some((h) => h.from === next)) return { url, final: next || at, status: res.status, loop: hops.some((h) => h.from === next), hops, body: '', headers: res.headers, ms: Date.now() - t };
      at = next; continue;
    }
    let body = Buffer.alloc(0);
    try { const parts = []; let n = 0; for await (const c of res.body ?? []) { parts.push(c); if ((n += c.length) > max) break; } body = Buffer.concat(parts.map((c) => Buffer.from(c))); } catch {}
    return { url, final: at, status: res.status, hops, bytes: body.length, raw: body, body: body.toString('utf8'), headers: res.headers, ms: Date.now() - t };
  }
  return { url, final: at, status: 310, hops, body: '', headers: new Headers(), ms: Date.now() - t };
}
const pool = async (list, n, f) => { const q = [...list.entries()], r = []; await Promise.all(Array.from({ length: n }, async () => { while (q.length && left() > 4000) { const [i, x] = q.shift(); r[i] = await f(x); } })); return r; };

const REFUSED = [401, 403, 407, 429, 503], isDead = (p) => !!p && ((p.status >= 400 && !REFUSED.includes(p.status)) || p.loop || p.status === 310), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const found = []; // { sort: 'fix' | 'look', w: weight, what, where: [], do }
const add = (sort, w, what, where, todo) => found.push({ sort, w, what, where: [].concat(where || []).filter(Boolean), do: todo });
const show = (u) => { try { const x = new URL(u); return x.origin === start.origin ? decodeURI(x.pathname + x.search) : u; } catch { return u; } };

// ---------- robots.txt, read as RFC 9309 says: the most specific group, the longest rule, allow wins a tie
const BOTS = [
  ['Googlebot', 'Google Search, AI Overviews and AI Mode', 'search'], ['Bingbot', 'Bing and Copilot', 'search'], ['OAI-SearchBot', 'ChatGPT search', 'search'],
  ['Claude-SearchBot', 'Claude search', 'search'], ['PerplexityBot', 'Perplexity', 'search'], ['Applebot', 'Siri and Spotlight', 'search'],
  ['ChatGPT-User', 'a page someone asks ChatGPT to open', 'visit'], ['Claude-User', 'a page someone asks Claude to open', 'visit'], ['Perplexity-User', 'a page someone asks Perplexity to open', 'visit'],
  ['GPTBot', 'training at OpenAI', 'train'], ['ClaudeBot', 'training at Anthropic', 'train'], ['Google-Extended', 'Gemini training, and links in the Gemini app. Not Search or AI Overviews', 'train'], ['CCBot', 'Common Crawl', 'train'],
];
function robots(txt) {
  const groups = [], maps = []; let agents = null, open = false;
  for (const line of txt.split(/\r?\n/)) {
    const m = line.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2];
    if (k === 'sitemap') { maps.push(v); continue; }
    if (k === 'user-agent') { if (!open) { groups.push((agents = { names: [], rules: [] })); open = true; } agents.names.push(v.toLowerCase()); continue; }
    if (k === 'allow' || k === 'disallow') { open = false; if (agents && v) agents.rules.push({ allow: k === 'allow', v }); }
  }
  const pick = (bot) => { const b = bot.toLowerCase(), own = groups.filter((g) => g.names.includes(b)); return { own: own.length > 0, rules: (own.length ? own : groups.filter((g) => g.names.includes('*'))).flatMap((g) => g.rules) }; };
  const hit = (rule, p) => new RegExp('^' + rule.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')).test(p);
  return { maps, groups, can: (bot, url) => { const u = new URL(url), p = u.pathname + u.search, best = pick(bot).rules.filter((r) => hit(r.v, p)).sort((a, b) => b.v.length - a.v.length || b.allow - a.allow)[0]; return !best || best.allow; } };
}

// ---------- after a move: every old address, one by one
if (moved) {
  const old = [...new Set(fs.readFileSync(moved, 'utf8').split(/[\r\n]+/).map((l) => l.split(/[,\t]/)[0].replace(/^"|"$/g, '').trim()).filter((l) => /^https?:/i.test(l)))].slice(0, 2000), res = await pool(old, 8, (u) => get(u, { max: 200_000, ms: 9000 })), out2 = [];
  old.forEach((u, i) => { const r = res[i]; if (!r) return out2.push([u, 'not checked, out of time']); const end = r.final, to = (() => { try { return new URL(end); } catch { return null; } })();
    if (r.loop || (r.status >= 300 && r.status < 400)) out2.push([u, 'redirects in a circle']); else if (!r.status) out2.push([u, `no answer (${r.error})`]); else if (r.status >= 400) out2.push([u, `${r.status}${r.hops.length ? ' after a redirect to ' + end : ', no redirect'}`]); else if (to.origin !== start.origin) out2.push([u, r.hops.length ? 'ends at ' + end : 'still open at the old address']); else if (to.pathname === '/' && new URL(u).pathname !== '/') out2.push([u, 'sent to the home page']); else if ([302, 303, 307].includes(r.hops[0]?.status)) out2.push([u, `temporary redirect (${r.hops[0].status})`]); else if (r.hops.length > 1) out2.push([u, `${r.hops.length} redirects in a row`]); });
  console.log(`${old.length} old addresses, ${old.length - out2.length} lead straight to a page on ${start.host}.${out2.length ? `\nNot right (${out2.length}):\n${out2.slice(0, 25).map(([u, w]) => `- ${u}: ${w}`).join('\n')}${out2.length > 25 ? `\n- and ${out2.length - 25} more` : ''}\n→ Send each to the page that replaced it with one 301. If nothing did, let it be 404 or 410. Sending many to the home page counts as missing.` : ''}\nThis only checks the addresses in the file. Join the old sitemap, a crawl, Search Console and the backlink export so none is missing.`);
  process.exit(0);
}

// ---------- fetch robots, sitemaps, home and the odd ones, all at once
const probe = `/not-a-page-${Date.now().toString(36)}`;
const [rb, first, ghost, ...edge] = await Promise.all([
  get(new URL('/robots.txt', start).href), get(deep ? start.href : home), get(new URL(probe, start).href),
  ...(local ? [] : ['Googlebot/2.1; +http://www.google.com/bot.html', 'OAI-SearchBot/1.3; +https://openai.com/searchbot', 'ChatGPT-User/1.0; +https://openai.com/bot', 'PerplexityBot/1.0; +https://perplexity.ai/perplexitybot', 'Claude-SearchBot/1.0; +https://www.anthropic.com'].map((n) => get(start.href, { ua: `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ${n})`, max: 400_000 }).then((r) => ({ ...r, bot: n.split('/')[0] })))),
]);
if (!first.status) { console.log(`Could not open ${start.href} (${first.error}). Nothing was checked.`); process.exit(2); }
if (REFUSED.includes(first.status)) { console.log(`${start.href} answers ${first.status} to this computer, so the site could not be read. That can be a login, a bot check or a rate limit. Check it in a browser, or run this against a local copy.`); process.exit(2); }
const robotsText = rb.status === 200 && !/<html/i.test(rb.body.slice(0, 500)) ? rb.body : '', R = robots(robotsText);
if (rb.status >= 500 || rb.status === 429) add('fix', 100, `robots.txt answers ${rb.status}. Google stops crawling the whole site while that lasts`, '/robots.txt', 'Make it answer 200, or 404 if you have no rules.');
if (rb.status === 200 && !robotsText) add('look', 30, 'robots.txt returns a web page instead of rules', '/robots.txt', 'Serve a plain text file, or a 404.');

if (first.hops.length && new URL(first.final).host !== start.host && !deep) console.log(`Note: ${start.host} redirects to ${new URL(first.final).host}. Run this on that address.\n`);

// a local copy that names one public host in its sitemap line or canonical: read that host as this one
if (local && !pub) {
  const named = [...R.maps, first.body.match(/<link\b[^>]*rel=["']?canonical["']?[^>]*>/i)?.[0].match(/href=["']?([^"'\s>]+)/i)?.[1]].map((u) => { try { return new URL(u).host; } catch { return ''; } }).filter((h) => h && h !== start.host);
  if (named.length && new Set(named).size === 1) { pub = new URL('https://' + named[0]); console.log(`Read ${named[0]} as this local copy.\n`); }
}

// ---------- sitemaps
const inMap = new Map(), maps = [];
async function sitemap(u, depth = 0) {
  if (depth > 2 || maps.length > 12 || maps.some((m) => m.url === u) || left() < 20_000) return;
  const m = { url: u, n: 0 }; maps.push(m);
  const r = await get(u, { max: 12_000_000 }); m.status = r.status;
  let xml = r.body; if (r.raw?.[0] === 0x1f && r.raw[1] === 0x8b) try { xml = zlib.gunzipSync(r.raw).toString(); } catch {}
  if (r.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(xml)) { m.bad = true; return; }
  if (/<sitemapindex\b/i.test(xml)) { await Promise.all([...xml.matchAll(/<sitemap\b[\s\S]*?<loc>\s*([^<]+?)\s*<\/loc>/gi)].slice(0, 10).map((x) => sitemap(norm(decode(x[1]).replace(/^<!\[CDATA\[|\]\]>$/g, '')), depth + 1))); return; }
  for (const x of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
    const loc = decode((x[1].match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)?.[1] || '').replace(/^<!\[CDATA\[|\]\]>$/g, '').trim()), mod = x[1].match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/i)?.[1] || '';
    if (loc) { inMap.set(norm(loc), { raw: loc, mod }); m.n++; }
  }
}
if (!deep) await Promise.all((R.maps.length ? R.maps.map((m) => { try { return norm(new URL(m, start).href); } catch { return ''; } }).filter(Boolean) : [new URL('/sitemap.xml', start).href]).map((u) => sitemap(u)));

// ---------- crawl: the home page, what it links to, then a spread of the sitemap, then links as they are found
const same = (u) => { try { return new URL(u).origin === start.origin; } catch { return false; } },
  file = /\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|zip|gz|mp4|webm|mp3|css|js|mjs|json|xml|txt|md|woff2?|dmg|exe|csv|xlsx?|docx?)$/i,
  pages = new Map(), links = new Map(), queued = new Set();
let whole = false; // every page the site links to or lists was read
const shape = (u) => { const s = new URL(u).pathname.split('/').filter(Boolean); return s.length > 1 ? s.slice(0, -1).join('/') + '/*' : '/' + (s[0] || ''); };
function keep(r) {
  const type = r.headers.get('content-type') || '', html = /html/i.test(type) || (!type && /<html/i.test(r.body.slice(0, 2000)));
  const p = { url: r.url, final: r.final, status: r.status, error: r.error, hops: r.hops, loop: r.loop, ms: r.ms, bytes: r.bytes, html, xrobots: (r.headers.get('x-robots-tag') || '').toLowerCase() };
  const here = r === first || same(r.final); // what a redirect to another host leads to is not a page of this site
  if (html && r.status === 200 && here) {
    Object.assign(p, read(r.body, r.final)); p.words = words(p.main || p.text); p.allWords = words(p.text);
    for (const a of p.anchors) { const to = a.to && norm(a.to); if (to && /^https?:/.test(to) && same(to) && !/\/cdn-cgi\//.test(to)) { if (!links.has(to)) links.set(to, new Map()); const m = links.get(to); if (!m.has(r.final)) m.set(r.final, { text: a.text, main: p.inMain.has(a.to) }); } }
  }
  pages.set(r.url, p); if (here && r.final !== r.url && r.status === 200 && !pages.has(r.final)) pages.set(r.final, { ...p, url: r.final, hops: [] });
  return p;
}
keep(first); queued.add(first.url).add(first.final);
if (!deep) {
  const next = () => {
    const fromLinks = [...links].filter(([u]) => !queued.has(u) && !file.test(new URL(u).pathname)).sort((a, b) => b[1].size - a[1].size).map(([u]) => u);
    // a spread: from each folder of the sitemap the first, the last, the middle
    const by = {}; for (const u of inMap.keys()) if (!queued.has(u) && same(u) && !file.test(new URL(u).pathname)) (by[shape(u)] ??= []).push(u);
    const spread = [], G = Object.values(by); for (let i = 0; spread.length < limit && G.some((g) => g.length); i++) for (const g of G) if (g.length) spread.push(g.splice(i % 3 === 0 ? 0 : i % 3 === 1 ? g.length - 1 : g.length >> 1, 1)[0]);
    const mix = []; for (let i = 0; i < Math.max(fromLinks.length, spread.length); i++) mix.push(fromLinks[i], spread[i]);
    return [...new Set(mix.filter(Boolean))].filter((u) => R.can('Googlebot', u));
  };
  let calm = 0;
  while (queued.size < limit && left() > 15_000) {
    const batch = next().slice(0, Math.min(16, limit - queued.size)); if (!batch.length) break;
    batch.forEach((u) => queued.add(u)); const again = []; let wait = 0;
    await pool(batch, local ? 8 : calm ? 2 : 5, async (u) => { const r = await get(u); if (r.status !== 429) return keep(r); again.push(r); wait = Math.max(wait, +r.headers.get('retry-after') || 5); });
    if (!again.length) continue;
    // Asked too fast. If the site says how long to wait and it is short, wait, then ask two at a time. A long wait, or a third refusal, and it is left alone.
    if (wait > 20 || calm > 1) { again.forEach(keep); break; }
    calm++; await sleep(wait * 1000); await pool(again, 2, async (r) => keep(await get(r.url)));
  }
  whole = !next().length && [...queued].every((u) => { const s = pages.get(u)?.status; return s && !REFUSED.includes(s); }); // not when time ran out, or a page would not open to this computer
}
const all = [...pages.values()], good = all.filter((p) => p.status === 200 && p.html && !p.hops.length),
  noindex = (p) => /\bnoindex\b|\bnone\b/.test((p.robots || '') + ',' + p.xrobots.replace(/\b(?!googlebot)[a-z-]*bot\s*:[^,]*(,\s*(no\w+))*/g, '')),
  canon = (p) => (p.canonicals?.length ? norm(p.canonicals[0].to) : ''),
  listed = good.filter((p) => !noindex(p) && (!canon(p) || canon(p) === p.url));

// ---------- who may read it
const key = deep ? [start.href] : [home, ...listed.slice(0, 25).map((p) => p.url)], shut = BOTS.map(([b, what, kind]) => ({ b, what, kind, no: key.filter((u) => !R.can(b, u)) }));
for (const s of shut.filter((s) => s.kind !== 'train' && s.no.length)) {
  const whole = !R.can(s.b, home) && s.no.length > key.length * 0.7;
  if (whole) add(/^(ChatGPT|Perplexity)-User$/.test(s.b) ? 'look' : 'fix', s.b === 'Googlebot' ? 100 : s.kind === 'search' ? 88 : 60, /* neither decides who is found, and Perplexity's mostly ignores the file */ `robots.txt shuts out ${s.b} (${s.what})`, '/robots.txt', 'Allow it, unless the owner shut it out on purpose. Ask before changing it.');
}
{ // a named group does not inherit the rules under *
  const g = (n) => R.groups.filter((x) => x.names.includes(n)).flatMap((x) => x.rules), star = g('*').filter((r) => !r.allow && r.v !== '/' && /admin|account|cart|checkout|private|internal|api|search|login/i.test(r.v)), lost = BOTS.filter(([b]) => { const own = g(b.toLowerCase()); return R.groups.some((x) => x.names.includes(b.toLowerCase())) && !own.some((r) => !r.allow && r.v === '/') && star.some((r) => !own.some((o) => o.v === r.v)); }).map(([b]) => b);
  if (star.length && lost.length && !deep) add('look', 44, `${lost.join(', ')} ${lost.length > 1 ? 'have groups' : 'has a group'} of ${lost.length > 1 ? 'their' : 'its'} own in robots.txt, so the rules under * no longer apply there`, star.slice(0, 3).map((r) => 'Disallow: ' + r.v), 'Repeat the shared rules in each named group.');
}
const wrongTrain = shut.filter((s) => s.kind === 'train' && s.no.includes(key[0]));
if (robotsText && !deep) {
  const starBlock = [...links.keys()].filter((u) => !R.can('Googlebot', u) && !/[?&]|\/(api|admin|cart|checkout|account|login|search|wp-admin|cdn-cgi|_next)\b/i.test(new URL(u).pathname + new URL(u).search));
  if (starBlock.length && R.can('Googlebot', home)) add('look', 55, `${starBlock.length} linked page${starBlock.length > 1 ? 's are' : ' is'} closed to Google in robots.txt`, starBlock.map(show), 'Open them if they should be found. To keep a page out of results use noindex instead, which Google can only see if it may fetch the page.');
}
const plain = edge.length && first.status === 200 ? edge.filter((r) => r.status !== 200 || (r.body.length < first.body.length * 0.3 && /captcha|challenge|just a moment|access denied|verify you are/i.test(r.body))) : [];
if (plain.length) add('look', plain.some((r) => /Googlebot|OAI/.test(r.bot)) ? 72 : 50, `The server treats these names differently from a browser: ${plain.map((r) => `${r.bot} ${r.status || r.error}`).join(', ')}`, show(start.href), 'A lead, not proof: this only borrows the name, and a careful firewall refuses impostors, so confirm it: for Google read “Last crawl” in URL Inspection in Search Console (the live test there is another crawler), for ChatGPT ask it to open a fresh address with ?test=1 and quote the first line. Then look at the firewall or bot settings of the host.');

// ---------- status codes
if (ghost.status === 200 && !ghost.hops.length) add('fix', 62, 'An address that does not exist answers 200', probe, 'Return 404 for unknown pages, or Google keeps indexing empty ones.');
else if (ghost.status === 200 && ghost.hops.length) add('look', 40, `An address that does not exist is redirected to ${show(ghost.final)}`, probe, 'Return 404. Google treats blanket redirects as missing pages anyway.');
const from = (u) => { const l = links.get(u); return l ? ` (linked from ${show([...l.keys()][0])})` : inMap.has(u) ? ' (in the sitemap)' : ''; };
const dead = all.filter(isDead), refused = all.filter((p) => REFUSED.includes(p.status));
if (dead.length) add('fix', dead.some((p) => p.status >= 500) ? 86 : 74, `${dead.length} linked or listed page${dead.length > 1 ? 's do' : ' does'} not open`, dead.map((p) => `${show(p.url)} ${p.loop ? 'redirect loop' : p.status}${from(p.url)}`), 'Repair the link, or redirect the address to the page that replaced it.');
if (refused.length) add('look', 43, `${refused.length} page${refused.length > 1 ? 's' : ''} refused this computer`, refused.map((p) => `${show(p.url)} ${p.status}${from(p.url)}`), 'A login, a bot check, or asked too fast. Open one in a browser before calling it broken.');
const slow = all.filter((p) => !p.status);
if (slow.length > 2) add('look', 45, `${slow.length} pages gave no answer in time`, slow.map((p) => show(p.url)), 'Run it again. If it repeats, the server is struggling.');
const chain = all.filter((p) => p.hops.length > 1 && p.status === 200), temp = all.filter((p) => p.hops.length && p.status === 200 && [302, 303, 307].includes(p.hops[0].status) && inMap.has(p.url));
if (chain.length) add('look', 34, `${chain.length} address${chain.length > 1 ? 'es go' : ' goes'} through two or more redirects`, chain.map((p) => show(p.url)), 'Point the first address straight at the last.');
const via = all.filter((p) => p.hops.length && p.status === 200 && links.has(p.url) && links.get(p.url).size > 2);
if (via.length) add('look', 32, `${via.length} internal link${via.length > 1 ? 's point' : ' points'} at addresses that redirect`, via.map((p) => `${show(p.url)} → ${show(p.final)}`), 'Link to the final address.');

// ---------- index signals
if (!deep) {
  const bad = maps.filter((m) => m.bad);
  if (!inMap.size) add('look', good.length > 8 ? 48 : 25, R.maps.length ? `The sitemap named in robots.txt does not work` : 'No sitemap found', bad.map((m) => `${show(m.url)} ${m.status}`), 'Publish one that lists only the pages you want found, and name it in robots.txt.');
  else if (!R.maps.length) add('look', 15, 'robots.txt does not name the sitemap', maps.map((m) => show(m.url)), 'Add a Sitemap line, so Bing and the AI crawlers find it as well.');
  const other = [...inMap.values()].filter((x) => { try { return norm(x.raw) && !same(norm(x.raw)); } catch { return true; } });
  // A few addresses of a sister shop can be meant. The same name without www or https, a test copy, or most of the list cannot.
  const host = (x) => { try { return bare(new URL(x.raw).host); } catch { return ''; } }, slip = other.length > inMap.size / 2 ? other : other.filter((x) => !host(x) || host(x) === bare(start.host) || /^(staging|stage|dev|test|preview|localhost)\b/.test(host(x))), also = other.filter((x) => !slip.includes(x));
  if (slip.length) add('fix', 70, `The sitemap lists ${slip.length} address${slip.length > 1 ? 'es' : ''} on another host`, slip.map((x) => x.raw), 'List the exact final addresses of this site.');
  if (also.length) add('look', 24, `The sitemap also lists ${also.length} address${also.length > 1 ? 'es' : ''} on other hosts`, also.map((x) => x.raw), 'Fine if Search Console holds those hosts too. If not, give each its own sitemap.');
  const odd = all.filter((p) => inMap.has(p.url) && ((p.html && p.status === 200 && !p.hops.length && (noindex(p) || (canon(p) && canon(p) !== p.url))) || p.hops.length));
  if (odd.length) add('fix', 66, `The sitemap asks for ${odd.length} page${odd.length > 1 ? 's' : ''} that the site itself points away from`, odd.map((p) => `${show(p.url)} ${p.hops.length ? 'redirects' : noindex(p) ? 'is noindex' : 'canonical is ' + show(canon(p))}`), 'Decide which is right. A page you want found needs neither, a page you do not leaves the sitemap.');
  const mods = [...inMap.values()].map((x) => x.mod.slice(0, 10)).filter(Boolean);
  const noZone = [...inMap.values()].filter((x) => /T\d\d:\d\d/.test(x.mod) && !/(Z|[+-]\d\d:?\d\d)$/.test(x.mod));
  if (noZone.length) add('look', 27, `${noZone.length} sitemap dates have a time but no time zone, which makes them invalid`, noZone[0].mod, 'Add Z or an offset, or give the day only.');
  if (mods.length > 9 && new Set(mods).size === 1) add('look', 28, `All ${mods.length} sitemap dates are the same (${mods[0]})`, '', 'Use the day the page really changed, or leave the date out. Google ignores dates it cannot trust.');
}
const hid = good.filter((p) => noindex(p));
if (hid.some((p) => p.url === first.final)) add('fix', 99, `${deep ? 'This page' : 'The home page'} tells search engines not to index it (noindex)`, show(first.final), 'Remove the noindex tag or header.');
const hidLinked = hid.filter((p) => p.url !== first.final && (links.get(p.url)?.size || 0) > 1 && !/\/(login|sign|account|cart|checkout|search|tag|thank|privacy|terms|legal|admin)/i.test(p.url));
if (hidLinked.length) add('look', 64, `${hidLinked.length} page${hidLinked.length > 1 ? 's that are' : ' that is'} linked across the site ${hidLinked.length > 1 ? 'are' : 'is'} noindex`, hidLinked.map((p) => show(p.url)), 'Fine if meant. If they should be found, remove it.');
const quiet = good.filter((p) => /nosnippet|max-snippet\s*:\s*0\b/.test(p.robots + p.xrobots));
if (quiet.length) add('fix', 78, `${quiet.length} page${quiet.length > 1 ? 's forbid' : ' forbids'} snippets, which also keeps ${quiet.length > 1 ? 'them' : 'it'} out of Google’s AI answers`, quiet.map((p) => show(p.url)), 'Remove nosnippet or max-snippet:0 unless the owner chose it.');
const cans = good.filter((p) => p.canonicals.length), wrong = cans.filter((p) => canon(p) !== p.url);
const toHome = wrong.filter((p) => p.url !== home && canon(p) === home), many = deep || toHome.length > good.length * 0.2, offHost = wrong.filter((p) => canon(p) && !same(canon(p))), broken = cans.filter((p) => !canon(p) || isDead(pages.get(canon(p))));
if (toHome.length > 1 || (deep && toHome.length)) add(many ? 'fix' : 'look', many ? 97 : 60, `${toHome.length} page${toHome.length > 1 ? 's say' : ' says'} the home page is the original (canonical), so Google may drop ${toHome.length > 1 ? 'them' : 'it'}`, toHome.map((p) => show(p.url)), 'Each page names its own full address. Only a second address of the home page may name the home page.');
if (offHost.length) add('fix', local ? 40 : 94, `${offHost.length} canonical${offHost.length > 1 ? 's point' : ' points'} to another host`, offHost.map((p) => `${show(p.url)} → ${p.canonicals[0].raw}`), local ? 'Expected on a local copy. Run again with --as and the public address.' : 'Name the address people really land on.');
if (broken.length) add('fix', 82, `${broken.length} canonical${broken.length > 1 ? 's lead' : ' leads'} nowhere`, broken.map((p) => `${show(p.url)} → ${p.canonicals[0].raw || '(empty)'}`), 'Name a page that opens.');
const multi = good.filter((p) => new Set(p.canonicals.map((c) => c.to)).size > 1);
if (multi.length) add('fix', 68, `${multi.length} page${multi.length > 1 ? 's name' : ' names'} two different originals`, multi.map((p) => show(p.url)), 'Keep one canonical.');
if (good.some((p) => p.canonicalInBody)) add('fix', 58, 'The canonical sits outside the head, where Google ignores it', good.filter((p) => p.canonicalInBody).map((p) => show(p.url)), 'Move it into the head. Often an unclosed tag in the head pushes it out.');
// Only originals count: a filtered address such as /guides?city=x repeats the links of the page it names as its original. Two languages at one address are one link.
const oneWay = [...new Set(listed.flatMap((p) => p.hreflang.filter((h) => { const o = pages.get(norm(h.to)); return o?.hreflang && o.url !== p.url && !o.hreflang.some((b) => norm(b.to) === p.url); }).map((h) => `${show(p.url)} → ${show(norm(h.to))}`)))];
if (oneWay.length) add('fix', 52, `${oneWay.length} language link${oneWay.length > 1 ? 's have' : ' has'} no link back, so Google ignores ${oneWay.length > 1 ? 'them' : 'it'}`, oneWay, 'Every version lists every version, itself included.');

// ---------- the same site at two addresses
if (!deep && !local) {
  const twin = start.hostname.startsWith('www.') ? start.hostname.slice(4) : 'www.' + start.hostname, some = listed.find((p) => p.url !== home) || first,
    slash = some.url !== home && !/\.\w+$/.test(new URL(some.url).pathname) ? (some.url.endsWith('/') ? some.url.slice(0, -1) : some.url + '/') : '';
  const [a, b, c] = await Promise.all([start.hostname.split('.').length < 4 ? get(`https://${twin}/`, { max: 300_000, ms: 7000 }) : null, start.protocol === 'https:' ? get(`http://${start.host}/`, { max: 1000, ms: 7000 }) : null, slash && !slash.includes('?') ? get(slash, { max: 300_000, ms: 7000 }) : null]);
  if (a?.status === 200 && new URL(a.final).host === twin && a.body) { const c2 = read(a.body, a.final).canonicals[0]?.to || ''; if (!c2 || new URL(c2).host === twin) add('fix', 76, `The site answers on both ${start.host} and ${twin}`, '', 'Redirect one to the other with a 301.'); }
  if (b?.status === 200 && b.final.startsWith('http:')) add('fix', 76, 'The http address does not redirect to https', '', 'Redirect it with a 301.');
  if (c?.status === 200 && !c.hops.length && !canon(some)) add('look', 42, 'Pages open with and without a slash at the end, and no canonical says which counts', [show(some.url), show(slash)], 'Redirect one form to the other or add canonicals.');
}

// ---------- what a crawler reads without running scripts
const PRIVATE = /\/(auth|log-?in|sign-?(in|up|out)|register|(my-)?account|cart|basket|checkout|wish-?list|search)(\/|\?|$)/i,
  behind = good.filter((p) => !noindex(p) && words(p.later) > p.words * 0.6 + 80), thin = good.filter((p) => !noindex(p) && !behind.includes(p) && !PRIVATE.test(p.url) && p.words < 60 && p.scripts > 0 && (p.shell || p.hole || p.allWords < 20));
if (behind.length) add('look', 78, `On ${behind.length} page${behind.length > 1 ? 's' : ''} most of the text arrives in a hidden block that a script moves into place`, behind.map((p) => `${show(p.url)}: ${p.words} words in place, ${words(p.later)} hidden`), 'The text is in the HTML, but not where a reader without scripts sees it, and how each AI crawler treats that is not known. In Next.js it comes from a loading state (loading.tsx or Suspense) around the page. Render the main text outside it.');
// Opened in a browser as well: up to three pages that look empty, or else the one with the fewest words that can be found in Google
const drawn = [], sample = (deep ? [pages.get(first.final)] : thin.length ? thin.slice(0, 3) : [listed.filter((p) => p.url !== home && !PRIVATE.test(p.url)).sort((a, b) => a.words - b.words)[0] || good[0]]).filter(Boolean);
let unopened = false;
if (sample.length) {
  // An extra look, so the rest never waits long for it. A browser's first start on a computer can take a minute. One still starting is stopped when this ends.
  const look = async () => {
    const { openBrowser, openTab } = await import('../../tenured-design/scripts/browser.mjs'), browser = await openBrowser({ strangers: !local });
    try {
      const tab = await openTab(browser, { width: 1280, height: 900 });
      for (const was of sample) {
        await tab.go(was.url);
        const d = read(await tab.run(() => document.documentElement.outerHTML), was.url);
        drawn.push({ was, d, raw: was.words, words: words(d.main || d.text) });
      }
    } finally {
      await browser.close();
    }
  };
  let timer;
  await Promise.race([look(), new Promise((_, no) => (timer = setTimeout(no, 20_000)))]).catch(() => {});
  clearTimeout(timer);
  unopened = !drawn.length;
}
const grew = (x) => x.words > x.raw * 2 + 40, seen = (p) => drawn.find((x) => x.was === p), hollow = thin.filter((p) => (seen(p) ? grew(seen(p)) : unopened || drawn.some(grew))), proof = drawn.find(grew);
if (hollow.length) add(proof || hollow.some((p) => p.shell) ? 'fix' : 'look', 92, `${hollow.length} page${hollow.length > 1 ? 's are' : ' is'} almost empty until scripts run${proof ? ` (${proof.raw} words in the page as sent, ${proof.words} after scripts on ${show(proof.was.url)})` : ''}`, hollow.map((p) => `${show(p.url)} ${p.words} words`), 'Send the text in the HTML (server rendering or a static build). Google renders scripts later. Most AI crawlers do not run them at all.');
const swapped = [], lateLd = [], lateNo = [], later = drawn.filter((x) => !thin.includes(x.was) && !behind.includes(x.was) && x.words > x.raw * 1.6 + 80);
if (later.length) add('look', 75, `Much of the text only appears after scripts run: ${later[0].raw} words as sent, ${later[0].words} after`, later.map((x) => show(x.was.url)), 'Check that prices, facts and answers are in the HTML as sent.');
for (const { was, d } of drawn) {
  const c1 = canon(was), c2 = d.canonicals[0] && norm(d.canonicals[0].to), kinds = (n) => [].concat(n['@type']).join(' '), late = [...new Set(d.nodes.map(kinds))].filter((t) => !was.nodes.some((n) => kinds(n) === t));
  if (c1 && c2 && c1 !== c2) swapped.push(`${show(was.url)}: ${show(c1)}, then ${show(c2)}`);
  if (late.length) lateLd.push(`${show(was.url)}: ${late.slice(0, 4).join(', ')}`);
  if (!noindex(was) && /noindex/.test(d.robots)) lateNo.push(show(was.url));
}
if (swapped.length) add('fix', 67, 'Scripts change the canonical after the page loads', swapped, 'Send the right one in the HTML.');
if (lateLd.length) add('look', 35, 'Structured data that only exists after scripts run', lateLd, 'Put it in the HTML as sent.');
if (lateNo.length) add('fix', 90, 'Scripts add a noindex after the page loads', lateNo, 'Remove it.');

// ---------- links between pages
if (!deep) {
  const orphan = good.filter((p) => p.url !== home && !noindex(p) && (listed.includes(p) || canon(p) === home) && !(links.get(p.url)?.size > 0));
  if (orphan.length) add(whole ? 'fix' : 'look', whole ? 65 : 38, `${orphan.length} page${orphan.length > 1 ? 's have' : ' has'} no link from ${whole ? 'any other page' : 'the pages read so far'}`, orphan.map((p) => show(p.url)), 'Link to each from the pages a reader would come from, inside the text, in words that name the page.');
  const js = good.filter((p) => p.fakeLinks.length > 2);
  if (js.length) add('look', 46, `Some links have no address a crawler can follow`, js.map((p) => `${show(p.url)}: “${p.fakeLinks.slice(0, 3).join('”, “')}”`), 'If they lead to a page, use a real link (a href).');
}
const gone = good.flatMap((p) => p.anchors.filter((a) => /^#[^/!]+$/.test(a.href || '') && a.href !== '#top' && !p.ids.has(decodeURIComponent(a.href.slice(1)))).map((a) => `${show(p.url)}: “${a.text || a.href}” → ${a.href}`));
if (gone.length) add('fix', 56, `${gone.length} link${gone.length > 1 ? 's jump' : ' jumps'} to a place that is not on the page`, [...new Set(gone)], 'Give the section that id, or link to the right place. A dead main button loses the visitor.');

// ---------- titles, descriptions, headings
// Language versions that name each other are one page here: /es and /es-mx may share a title.
const tongue = (p) => p.hreflang.find((h) => norm(h.to) === p.url && h.lang !== 'x-default')?.lang.slice(0, 2), kin = (p) => (tongue(p) ? p.hreflang.map((h) => norm(h.to)).sort()[0] : p.url), dup = (f) => Object.values(listed.reduce((m, p) => { const v = f(p); if (v) (m[v.toLowerCase()] ??= []).push(p); return m; }, {})).map((g) => [...new Map(g.map((p) => [kin(p), p])).values()]).filter((g) => g.length > 1).sort((a, b) => b.length - a.length);
const noT = listed.filter((p) => !p.title), dT = dup((p) => p.title), dD = dup((p) => p.description), noH = listed.filter((p) => !p.headings.some((h) => h.level === 1 && h.text));
if (noT.length) add('fix', 80, `${noT.length} page${noT.length > 1 ? 's have' : ' has'} no title`, noT.map((p) => show(p.url)), 'Write one that says what this page has and nobody else’s does.');
if (dT.length) add('fix', 63, `${dT.reduce((n, g) => n + g.length, 0)} pages share a title with another page`, dT.map((g) => `“${g[0].title.slice(0, 70)}” on ${g.length}: ${g.slice(0, 3).map((p) => show(p.url)).join(', ')}`), 'Either they are different pages and need different titles, or they are one page.');
if (dD.some((g) => g.length > 2)) add('look', 22, `${dD.reduce((n, g) => n + g.length, 0)} pages share a description`, dD.map((g) => `“${g[0].description.slice(0, 60)}…” on ${g.length}`), 'Write one for the pages that earn visits. Google writes its own for the rest.');
if (noH.length) add('look', 36, `${noH.length} page${noH.length > 1 ? 's have' : ' has'} no main heading`, noH.map((p) => show(p.url)), 'Give each one h1 that says what the page is.');
// “In May 2026 the median rent was…” is the text itself. “May 3, 2026 · 5 min read” stands in front of it.
const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?', when = new RegExp(`\\b(?:\\d{1,2}\\.? )?${MONTH} (?:\\d{1,2},? )?20\\d\\d`, 'i'),
  label = new RegExp(`^(?:(?:(?:first |last )?(?:published|updated|posted|reviewed|written)) ?(?::|(?:on|by|at) |\\d|${MONTH} \\d)|\\d+[ -]*min(?:ute)?s? read|table of contents|on this page|contents\\b|in this article|share (?:this|on|via)\\b|share ?:|home ?[/›>»])`, 'i'), byline = new RegExp(`^[Bb]y (?!(?:January|February|March|April|May|June|July|August|September|October|November|December)\\b)\\p{Lu}`, 'u');
const dated = (t) => {
  const m = t.match(when); if (!m || m.index > 40 || /^(in|on|since|from|as|until|between|during|before|after|by)\b/i.test(t)) return false;
  const before = t.slice(0, m.index), after = t.slice(m.index + m[0].length);
  return (/[·•|/–—-]\s*$/.test(before) || !before.split(/\s+/).some((w) => /^\p{Ll}/u.test(w) && !/^(and|by|on|updated|published|posted|last)$/.test(w))) && !/^,? (?!by\b|at\b|in\b)\p{Ll}/u.test(after);
};
const crowd = listed.filter((p) => !/\b(privacy|terms|legal|cookies?|imprint|impressum|policy|policies)\b/i.test(new URL(p.url).pathname)).filter(({ lead: t = '' }) => label.test(t) || byline.test(t) || dated(t));
if (crowd.length) add('look', 47, `${crowd.length} page${crowd.length > 1 ? 's put' : ' puts'} a date, name or contents list between the main heading and the first sentence`, crowd.map((p) => `${show(p.url)}: “${p.lead.slice(0, 70)}…”`), 'Put one sentence first that says what this is and for whom. ChatGPT’s own index keeps little more than the title and about 200 characters from the main heading.');
const vague = listed.filter((p) => /^(home|homepage|welcome|index|untitled|react app|vite app|create next app|my (site|app|website)|new page|document)( ?[|–—-].*)?$/i.test(p.title));
if (vague.length) add('fix', 79, `${vague.length} title${vague.length > 1 ? 's say' : ' says'} nothing`, vague.map((p) => `${show(p.url)}: “${p.title}”`), 'Say what is offered and for whom, in the words a buyer would search.');
const year = new Date().getFullYear(), old = listed.filter((p) => { const y = [...(p.title + ' ' + (p.headings.find((h) => h.level === 1)?.text || '')).matchAll(/\b(20[12]\d)\b/g)].map((m) => +m[1]); return y.length && Math.max(...y) < year; });
if (old.length) add('look', 33, `${old.length} title${old.length > 1 ? 's name' : ' names'} a past year`, old.map((p) => `${show(p.url)}: “${p.title.slice(0, 80)}”`), 'Update the page and the year together, or drop the year. Never change only the year.');

// ---------- pages that are nearly the same
const sh = (p) => { const w = (p.main || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [], s = new Set(); for (let i = 0; i + 4 <= w.length; i++) s.add(w.slice(i, i + 4).join(' ')); return s; };
const T = listed.filter((p) => p.words > 60).slice(0, 220).map((p) => ({ p, s: sh(p) })), near = new Map();
for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i].s, b = T[j].s; if (kin(T[i].p) === kin(T[j].p) && tongue(T[i].p) === tongue(T[j].p)) continue; if (Math.min(a.size, b.size) < Math.max(a.size, b.size) * 0.5) continue; let n = 0; for (const x of a) if (b.has(x)) n++; const v = n / (a.size + b.size - n); if (v > 0.6) { const r = near.get(T[i].p.url) || near.get(T[j].p.url) || { u: new Set(), v: 1 }; r.u.add(T[i].p.url).add(T[j].p.url); r.v = Math.min(r.v, v); near.set(T[i].p.url, r); near.set(T[j].p.url, r); } }
const twins = [...new Set(near.values())].sort((a, b) => b.u.size - a.u.size);
if (twins.length) add('look', Math.min(84, 50 + twins[0].u.size * 6), `${twins.reduce((n, g) => n + g.u.size, 0)} pages are mostly the same text as another page`, twins.map((g) => `${g.u.size} pages, ${Math.round(g.v * 100)}% or more shared: ${[...g.u].slice(0, 4).map(show).join(', ')}`), `Give each its own facts (prices, people, places, results), or make them one page. ${T.some((t) => tongue(t.p) && near.has(t.p.url)) ? 'A language version needs translating. ' : ''}Swapping a place or product name is what Google calls scaled content abuse when done at volume.`);

// ---------- structured data
const badLd = good.flatMap((p) => p.ld.filter((x) => !x.ok).map((x) => `${show(p.url)}: ${x.error}`));
if (badLd.length) add('fix', 54, `${badLd.length} block${badLd.length > 1 ? 's' : ''} of structured data cannot be read`, badLd, 'Repair the JSON.');
const typ = (n) => [].concat(n['@type']).map(String), mism = [], tucked = [], rate = [];
// 1,299.00, 1.299 and 1'299 are one number, and so are 19.9 and 19.90
const shows = (t, v) => { const [a, b = ''] = String(+v).split('.'); return new RegExp(`(?<!\\d|\\d[.,])${a}${b ? `[.,]${b}0*` : '([.,]0+)?'}(?!\\d|[.,]\\d)`).test(t); };
for (const p of good) {
  const plainText = p.text.replace(/(\d)[,.\s'’](?=\d{3}(?!\d))/g, '$1'), on = (v) => shows(p.text, v) || shows(plainText, v);
  const prices = [...new Set(p.nodes.filter((n) => typ(n).some((t) => /^(Offer|AggregateOffer)$/.test(t)) && n.price !== undefined).map((n) => String(n.price).replace(/,(\d{1,2})$/, '.$1').replace(/[^\d.]/g, '')).filter((v) => +v > 0))], hiddenOnes = prices.filter((v) => !on(v));
  (hiddenOnes.length === prices.length ? mism : tucked).push(...hiddenOnes.map((v) => `${show(p.url)}: ${v} in the data, not on the page`));
  for (const n of p.nodes) if (typ(n).includes('AggregateRating')) {
    const v = +String(n.ratingValue).replace(',', '.'); // 4.14 is shown as 4.1
    if (!shows(p.text, v) && !shows(p.text, +v.toFixed(1))) rate.push(`${show(p.url)}: ${n.ratingValue} from ${n.reviewCount ?? n.ratingCount ?? '?'} reviews`);
  }
}
if (mism.length) add('fix', 71, `${mism.length} price${mism.length > 1 ? 's' : ''} in structured data ${mism.length > 1 ? 'are' : 'is'} not visible on the page`, mism, 'Make both say the same. A wrong price here can be shown to buyers.');
if (tucked.length) add('look', 49, `${tucked.length} price${tucked.length > 1 ? 's' : ''} in structured data cannot be read on a page that shows others`, tucked, 'Fine behind a switch such as monthly or yearly, or a choice of size. If a visitor can never see it, correct the data.');
if (rate.length) add('fix', 73, 'A review score in the structured data is not shown on the page', [...new Set(rate)], 'Show the real reviews or remove the score. Hidden or invented ratings break Google’s rules.');

// ---------- leftovers and size
// An empty field in a title, a heading, a button or a link is wrong on any page. In running text, a quotation or code it may be what the page is about, so that goes to the reader with the words around it.
const field = /\{\{\s*[\w.]+\s*\}\}/, stub = /[Ll]orem [Ii]psum [Dd]olor|LOREM IPSUM DOLOR|\[object Object\]|\bundefined\b(?= (?:undefined|reviews?|items?|results?))|\bTODO:|\bYour (?:Company|Business|Headline) (?:Name|Here)\b/, unquoted = (t) => t.replace(/“[^”]*”|"[^"]*"|‘[^’]*’|«[^»]*»/g, ' '),
  around = (t, re) => { const m = t.match(re), a = m.index < 60 ? 0 : t.indexOf(' ', m.index - 60) + 1, z = m.index + m[0].length, b = t.length < z + 60 ? t.length : t.lastIndexOf(' ', z + 60); return `“${a ? '…' : ''}${t.slice(a, Math.max(z, b))}${b < t.length ? '…' : ''}”`; };
const empty = [], maybe = [];
for (const p of good) {
  const label = [p.title, p.description, ...[...p.headings.map((h) => h.text), ...p.buttons, ...p.anchors.map((a) => a.text)].filter((t) => t.length < 90 && p.text.includes(t))].find((t) => field.test(unquoted(t)) || stub.test(unquoted(t)));
  if (label) empty.push(`${show(p.url)}: ${around(label, field.test(unquoted(label)) ? field : stub)}`);
  else if (stub.test(unquoted(p.own))) empty.push(`${show(p.url)}: ${around(unquoted(p.own), stub)}`);
  else if (field.test(p.text) || stub.test(p.text)) maybe.push(`${show(p.url)}: ${around(p.text, field.test(p.text) ? field : stub)}`);
}
if (empty.length) add('fix', 69, `Leftover template text on ${empty.length} page${empty.length > 1 ? 's' : ''}`, empty, 'Replace it.');
if (maybe.length) add('look', 58, `Template text in a sentence, a quotation or code on ${maybe.length} page${maybe.length > 1 ? 's' : ''}`, maybe, 'Fine as an example. If it is a field that should have been filled, repair it.');
const big = good.filter((p) => p.bytes > 1_900_000);
if (big.length) add('fix', 50, `${big.length} page${big.length > 1 ? 's are' : ' is'} close to or over 2 MB of HTML, where Google stops reading`, big.map((p) => `${show(p.url)} ${(p.bytes / 1e6).toFixed(1)} MB`), 'Move data out of the page.');
const alts = good.map((p) => ({ p, n: p.images.filter((i) => i.alt === undefined).length })).filter((x) => x.n > 2);
if (alts.length) add('look', 18, `Pictures without a text alternative on ${alts.length} page${alts.length > 1 ? 's' : ''}`, alts.map((x) => `${show(x.p.url)} ${x.n}`), 'Describe the ones that carry information, and give decoration an empty alt.');

// ---------- print
fs.mkdirSync(out, { recursive: true });
const q = (s) => `"${String(s ?? '').replace(/"/g, '""').replace(/^([=+@-])/, "'$1")}"`;
found.sort((a, b) => (a.sort === b.sort ? b.w - a.w : a.sort === 'fix' ? -1 : 1));
const sig = Object.fromEntries(good.concat(dead).map((p) => [show(p.url), { status: p.status, noindex: p.status === 200 && noindex(p), canonical: p.canonicals ? show(canon(p)) : '', title: p.title || '', h1: p.headings?.find((h) => h.level === 1)?.text || '', words: p.words || 0, data: [...new Set((p.nodes || []).flatMap(typ))].sort().join(' ') }]));
const before = path.join(out, deep ? `before${start.pathname.replace(/\W+/g, '-')}.json` : 'before.json'); let since = null;
if (!fresh && fs.existsSync(before)) try { since = JSON.parse(fs.readFileSync(before)); } catch {}
const gap = since ? Date.now() - Date.parse(since.on) : 0; if (!since || gap > 12 * 36e5) fs.writeFileSync(before, JSON.stringify({ site: start.href, on: new Date().toISOString(), found: found.map((f) => f.what), sig }));
fs.writeFileSync(path.join(out, deep ? 'page.json' : 'site.json'), JSON.stringify({ site: start.href, on: new Date().toISOString(), pagesRead: good.length, found: found.map(({ w, ...f }) => f), bots: Object.fromEntries(shut.map((s) => [s.b, !s.no.length])) }, null, 1));
if (!deep) fs.writeFileSync(path.join(out, 'pages.csv'), 'address,status,redirects to,indexable,canonical,title,description,main heading,words,links in,in sitemap,data types\n' + all.map((p) => [show(p.url), p.status, p.hops.length ? show(p.final) : '', p.html && p.status === 200 && !p.hops.length ? (noindex(p) ? 'no' : canon(p) && canon(p) !== p.url ? 'points elsewhere' : 'yes') : '', p.canonicals?.[0]?.raw, p.title, p.description, p.headings?.find((h) => h.level === 1)?.text, p.words, links.get(p.url)?.size || 0, inMap.has(p.url) ? 'yes' : 'no', [...new Set((p.nodes || []).flatMap(typ))].join(' ')].map(q).join(',')).join('\n'));

const line = (f) => `- ${f.what}\n${f.where.length ? `  ${f.where.slice(0, 3).join('\n  ')}${f.where.length > 3 ? `\n  and ${f.where.length - 3} more` : ''}\n` : ''}  → ${f.do}`;
const F = found.filter((f) => f.sort === 'fix'), L = found.filter((f) => f.sort === 'look'), MAXF = 10, MAXL = deep ? 5 : 7;
if (deep) {
  const p = pages.get(first.final), v = p.text.split(' ').slice(0, 70).join(' '), acts = [...p.buttons, ...p.anchors.filter((a) => p.inMain.has(a.to)).map((a) => a.text)].filter((t) => t && t.length < 45);
  console.log(`${p.url}\nTitle: ${p.title || '(none)'} [${p.title.length} characters]\nDescription: ${p.description || '(none)'}\nMain heading: ${p.headings.find((h) => h.level === 1)?.text || '(none)'}\nThe 200 characters after it: ${p.lead || '(none)'}\nHeadings: ${p.headings.filter((h) => h.level === 2).map((h) => h.text).slice(0, 14).join(' | ') || '(none)'}\nWords in the page as sent: ${p.words}${drawn.length ? `, after scripts: ${drawn[0].words}` : ''}\nThe first words on it: ${v}\nThings to press: ${[...new Set(acts)].slice(0, 12).join(' | ') || '(none)'}\nForms: ${p.forms.map((f) => `${f.fields.join(', ') || 'no fields'} [${f.submit}]`).slice(0, 4).join(' | ') || '(none)'}\nData types: ${[...new Set(p.nodes.flatMap(typ))].join(', ') || '(none)'}\n`);
} else {
  const mapped = good.filter((p) => inMap.has(p.url)).length;
  console.log(`${start.href}: read ${good.length} page${good.length === 1 ? '' : 's'}${inMap.size ? `, ${mapped} of the ${inMap.size} in the sitemap${good.length > mapped ? ` and ${good.length - mapped} found through links` : ''}` : ''}${left() < 5000 ? ' (stopped at the time limit)' : ''}. ${listed.length} can be indexed.${drawn.length ? ` Also opened in a browser: ${drawn.map((x) => show(x.was.url)).join(', ')}` : ''}\n`);
}
console.log(F.length ? `Fix (${F.length}), worst first\n${F.slice(0, MAXF).map(line).join('\n')}` : 'Fix: nothing found.');
if (F.length > MAXF) console.log(`- and ${F.length - MAXF} smaller ones in ${kept(deep ? 'page.json' : 'site.json')}`);
if (L.length) console.log(`\nLook at (may be deliberate)\n${L.slice(0, MAXL).map(line).join('\n')}`);
if (L.length > MAXL) console.log(`- and ${L.length - MAXL} more in the file`);
if (since) {
  const key2 = (w) => w.replace(/\d+/g, '#').replace(/\b(pages?|links?|titles?|prices?|canonicals?|blocks?|address(es)?|say|says|do|does|have|has|are|is)\b/g, '').replace(/\s+/g, ' ').slice(0, 60), was = new Set(since.found.map(key2)), now = new Set(found.map((f) => key2(f.what)));
  const goneF = since.found.filter((w) => !now.has(key2(w))), newF = found.filter((f) => !was.has(key2(f.what))).map((f) => f.what), worse = [];
  for (const [u, a] of Object.entries(since.sig)) { const b = sig[u]; if (!b || a.status !== 200) continue; if (b.status !== 200) worse.push(`${u} opened before, now ${b.status}`); else { if (b.noindex && !a.noindex) worse.push(`${u} is now noindex`); if (a.canonical && b.canonical !== a.canonical && b.canonical !== u) worse.push(`${u} canonical is now ${b.canonical || 'gone'}`); if (a.title && !b.title) worse.push(`${u} lost its title`); if (a.h1 && !b.h1) worse.push(`${u} lost its main heading`); if (a.words > 80 && b.words < a.words * 0.5) worse.push(`${u} went from ${a.words} to ${b.words} words`); const lostD = a.data.split(' ').filter((t) => t && !b.data.split(' ').includes(t)); if (lostD.length) worse.push(`${u} lost structured data: ${lostD.join(', ')}`); } }
  console.log(`\nSince ${gap > 12 * 36e5 ? 'the last visit' : 'the first run'} (${since.on.slice(0, 16).replace('T', ' ')} UTC)\nGone: ${goneF.join('. ') || 'nothing'}\nNew: ${newF.join('. ') || 'nothing'}${worse.length ? `\nCheck these, they may be side effects:\n  ${worse.slice(0, 8).join('\n  ')}${worse.length > 8 ? `\n  and ${worse.length - 8} more` : ''}` : ''}`);
}
console.log(`\nMay read ${deep ? 'this page' : 'the home page'}, going by robots.txt (a firewall can still refuse the real crawler, and this cannot see that): ${shut.filter((s) => s.kind !== 'train').map((s) => `${s.b} ${s.no.includes(key[0]) ? 'NO' : 'yes'}`).join(', ')}. Training only: ${shut.filter((s) => s.kind === 'train').map((s) => `${s.b} ${s.no.includes(key[0]) ? 'no' : 'yes'}`).join(', ')}.`);
if (wrongTrain.length) console.log('Shutting out training crawlers does not remove a site from search or live answers. It is the owner’s choice.');
if (!deep) console.log(`Every page read: ${kept('pages.csv')}. Not checked here: ${unopened ? 'what only appears after scripts run (no installed Chrome, Edge or Brave opened the page in time), ' : ''}rankings, links from other sites, speed for real visitors, and whether the pages are any good.`);
