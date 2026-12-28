#!/usr/bin/env node
// Reads a Search Console "Performance" export and prints what the numbers can support: real demand against robots, pages and searches worth work,
// why clicks fell when the export compares two periods, and whether the changes kept in the record worked: pages you changed against pages left alone.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { open, pagePath, call } from './record.mjs';
const argv = process.argv.slice(2), opt = (n) => { const i = argv.indexOf('--' + n); return i < 0 ? '' : argv.splice(i, 2)[1]; };
const brand = opt('brand').toLowerCase().split(/[,|]/).map((s) => s.trim()).filter(Boolean), site = opt('site'), src = argv[0];
if (!src || !fs.existsSync(src)) {
  if (src && !/^(-h|--help)$/.test(src)) console.log(`No such file: ${src}\n`);
  console.log(`Usage:
  ${call('queries')} export.zip --brand "name, other spelling"
      Searches within reach, pages seen but not clicked, and why clicks fell when the export compares two periods
  ${call('queries')} export.zip --site example.com
      The same, and whether the changes kept in that site's record worked
Takes the zip, its folder or one csv. In Search Console: Performance, set the dates (Compare helps when clicks fell), Export, Download CSV.`);
  process.exit(1);
}
function unzip(b) { // reads the list at the end of the file, stored or deflated entries only
  const out = {}; let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) return out;
  let at = b.readUInt32LE(e + 16); for (let n = b.readUInt16LE(e + 10); n > 0 && b.readUInt32LE(at) === 0x02014b50; n--) { const how = b.readUInt16LE(at + 10), size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), name = b.toString('utf8', at + 46, at + 46 + nl), h = b.readUInt32LE(at + 42), d = h + 30 + b.readUInt16LE(h + 26) + b.readUInt16LE(h + 28), raw = b.subarray(d, d + size); if (/\.csv$/i.test(name)) out[path.basename(name)] = (how === 8 ? zlib.inflateRawSync(raw, { maxOutputLength: 2e8 }) : raw).toString('utf8'); at += 46 + nl + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32); }
  return out;
}
const csv = (t) => { const rows = [[]]; let f = '', q = false; t = t.replace(/^\ufeff/, ''); for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { rows.at(-1).push(f); f = ''; } else if (c === '\n') { rows.at(-1).push(f.replace(/\r$/, '')); f = ''; rows.push([]); } else f += c; } if (f || rows.at(-1).length) rows.at(-1).push(f); return rows.filter((r) => r.length > 1); };
const files = fs.statSync(src).isDirectory() ? Object.fromEntries(fs.readdirSync(src).filter((f) => /\.csv$/i.test(f)).map((f) => [f, fs.readFileSync(path.join(src, f), 'utf8')])) : /\.zip$/i.test(src) ? unzip(fs.readFileSync(src)) : { [path.basename(src)]: fs.readFileSync(src, 'utf8') };
const num = (s) => { const v = parseFloat(String(s ?? '').replace(/[%\s]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.')); return Number.isFinite(v) ? v : 0; };
// One table: name, then clicks, impressions, CTR, position, each once or once per period (newest first)
const table = (re) => { for (const [n, t] of Object.entries(files)) { const [h, ...r] = csv(t); if (!h || !(re.test(h[0]) || re.test(n))) continue; const col = (w) => h.map((x, i) => (new RegExp(w, 'i').test(x) && !/difference/i.test(x) ? i : -1)).filter((i) => i > 0), C = col('clicks'), I = col('impressions'), P = col('position'); if (!C.length || !I.length) continue; return { two: C.length > 1, rows: r.map((x) => ({ k: x[0].replace(/\s+/g, ' ').trim(), c: num(x[C[0]]), i: num(x[I[0]]), p: num(x[P[0]]), c0: num(x[C[1]]), i0: num(x[I[1]]), p0: num(x[P[1]]) })) }; } return null; };
// Google's own list, checked 24 December 2026. What began later is read from there when there is a network.
const UPDATES = [['2025-12-11', '2025-12-29', 'core update'], ['2026-03-24', '2026-03-25', 'spam update'], ['2026-03-27', '2026-04-08', 'core update'], ['2026-05-21', '2026-06-02', 'core update'], ['2026-06-24', '2026-06-26', 'spam update'], ['2026-08-18', '2026-08-21', 'spam update'], ['2026-09-24', '2026-10-08', 'spam update'], ['2026-11-10', '2026-11-24', 'core update'], ['2026-12-02', '2026-12-18', 'core update'], ['2026-12-08', '2026-12-09', 'spam update']];
let rolling = '';
try {
  for (const x of await (await fetch('https://status.search.google.com/incidents.json', { signal: AbortSignal.timeout(4000) })).json()) {
    // Lately Google lists an update from the day it is announced. The day it was released stands in the text.
    const kind = /\b(core|spam) update$/i.exec(x.external_desc), out = kind && x.updates.find((u) => /^Released\b/.test(u.text)), named = out && /\bon ([A-Z]\w+ \d{1,2}, 20\d\d)/.exec(out.text), from = out && (named ? new Date(`${named[1]} 12:00 UTC`).toISOString() : out.when).slice(0, 10);
    if (!from || from <= '2026-12-08') continue;
    UPDATES.push([from, (x.end || new Date().toISOString()).slice(0, 10), kind[0].toLowerCase()]); if (!x.end) rolling = from;
  }
} catch {}
const Q = table(/quer(y|ies)/i), G = table(/pages?$|^page|url/i), D = table(/date/i);
if (!Q && !G) { console.log(`No table of queries or pages found in ${Object.keys(files).join(', ') || 'that file'}. Export from the Performance report, in English if you can.`); process.exit(2); }
const sum = (r, f) => r.reduce((n, x) => n + x[f], 0), pc = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : 'n/a'), n0 = (n) => Math.round(n).toLocaleString('en-US'), ch = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round((a / b - 1) * 100)}%` : 'new');
const isBrand = (q) => brand.some((b) => q.toLowerCase().replace(/\s/g, '').includes(b.replace(/\s/g, '')));
// What a program writes: search operators, and orders to a model. Long searches are people: in one real export those of eight words were clicked as often as those of three.
const tool = (x) => !x.c && !x.c0 && /(^|[\s(-])(site|inurl|intitle|intext|filetype):|\breturn (an array|json)\b|\bmy location is\b|^(you are|act as) an? /i.test(x.k);
// Near the top, shown often, never once clicked and worded like a question to an assistant: perhaps somebody's rank tracker, which asks the same thing every day.
const tracked = (x) => !x.c && !x.c0 && x.p < 4 && x.k.split(' ').length >= 8;
if (D?.rows.length) { const d = D.rows.map((r) => r.k).filter((x) => /^\d{4}-\d\d-\d\d/.test(x)).sort(), a = d[0], z = d.at(-1); if (a) { console.log(`${a} to ${z}: ${n0(sum(D.rows, 'c'))} clicks, ${n0(sum(D.rows, 'i'))} impressions${D.two ? ` (${n0(sum(D.rows, 'c0'))} and ${n0(sum(D.rows, 'i0'))} in the period before)` : ''}.`);
  const note = []; if (a <= '2026-04-27' && z >= '2025-05-13') note.push('Google logged too many impressions from 13 May 2025 to 27 April 2026. In those dates trust clicks only, not impressions, CTR or position.'); const day = (x, n) => new Date(Date.parse(x) + n * 864e5).toISOString().slice(0, 10), a0 = D.two ? day(a, -d.length) : a, hit = UPDATES.filter(([s, e]) => s <= z && e >= a0);
  if (hit.length) { const last = hit.map((u) => u[1]).sort().at(-1), wk = day(last, 8), hol = /-(12-(19|2\d|3\d)|01-0[1-3])$/.test(wk), from = hol ? `${+wk.slice(0, 4) + (wk.slice(5, 7) === '12' ? 1 : 0)}-01-04` : wk; note.push(`Google updates inside ${D.two ? 'the two periods' : 'these dates'}: ${hit.map(([s, e, k]) => `${k} ${s} to ${e}`).join('; ')}. None is proven to be the cause. For a fair comparison take a full week from ${from} on${hol ? ' (the weeks before it are holidays)' : ''}, against a full week before the update you suspect.${rolling && z >= rolling ? ` The one from ${rolling} is still going on, so nothing after it can be judged yet.` : ''}`); }
  if (D.two) { const at = new Map(D.rows.filter((r) => /^\d{4}-/.test(r.k)).flatMap((r) => [[r.k, r.c], [day(r.k, -d.length), r.c0]])), s = [...at].sort((x, y) => (x[0] < y[0] ? -1 : 1)), avg = (r) => r.reduce((n, x) => n + x[1], 0) / r.length; let best = null; for (let i = 7; i <= s.length - 7; i++) { const x = avg(s.slice(i - 7, i)), y = avg(s.slice(i, i + 7)); if (x >= 5 && (!best || x - y > best.x - best.y)) best = { on: s[i][0], x, y }; } if (best && best.y < best.x * 0.8) note.push(`The steepest fall came around ${best.on}: from about ${n0(best.x)} clicks a day in the week before to ${n0(best.y)} in the week after. Ask what was released, and what else happened, just before it.`); }
  if (a <= '2026-12-05' && z >= '2026-12-05') note.push('On 5 December 2026 Google changed which searches it counts as branded.'); if (z >= '2026-10-31') note.push('Since 31 October 2026 some sites show clicks that no visitor made, probably bots. Set these clicks beside visits from Google in analytics, page by page, before believing a rise or a fall.'); note.forEach((x) => console.log('! ' + x)); } }
if (Q) {
  const r = Q.rows, bot = r.filter((x) => tool(x) && x.i), br = r.filter((x) => isBrand(x.k) && !tool(x)), real = r.filter((x) => !isBrand(x.k) && !tool(x)), vis = sum(r, 'c');
  console.log(`\n${n0(r.length)} searches are named in this export${D ? `, with ${pc(vis, sum(D.rows, 'c'))} of all clicks. Google hides the rest, so never treat them as non-brand` : ''}.`);
  if (brand.length) console.log(`Your name: ${n0(sum(br, 'c'))} clicks from ${n0(sum(br, 'i'))} impressions. Everything else: ${n0(sum(real, 'c'))} clicks from ${n0(sum(real, 'i'))}.`); else console.log('Add --brand to split searches for your name from the rest. Without it these numbers flatter.');
  if (bot.length) console.log(`Set aside, because programs write them: ${n0(bot.length)} search${bot.length > 1 ? 'es' : ''} with operators such as site: or orders to a model (${n0(sum(bot, 'i'))} impressions, no clicks), such as “${bot.sort((a, b) => b.i - a.i)[0].k.slice(0, 80)}”.`);
  const near = real.filter((x) => x.p >= 4 && x.p <= 16 && x.i >= 20).sort((a, b) => b.i - a.i), floor = near.length > 12 ? near[Math.floor(near.length / 2)].i : 20;
  if (near.length) console.log(`\nWithin reach (position 4 to 16), most seen first. Does the page answer exactly this, and what do the top three have that it lacks?\n${near.filter((x) => x.i >= floor).slice(0, 12).map((x) => `- ${x.k}: position ${x.p.toFixed(1)}, ${n0(x.i)} impressions, ${n0(x.c)} clicks`).join('\n')}`);
  const top = real.filter((x) => x.p > 0 && x.p < 4 && x.i >= 100), rate = pcn(top.filter((x) => !tracked(x))); const weak = top.filter((x) => x.c / x.i < rate / 2).sort((a, b) => b.i - a.i);
  if (top.length >= 6 && weak.length) console.log(`\nHigh up but seldom clicked (under half of your own usual ${(rate * 100).toFixed(1)}% there). Look at the results page first: an answer box, a map or shopping may take the click. A new title only helps if nothing does.\n${weak.slice(0, 6).map((x) => `- ${x.k}: position ${x.p.toFixed(1)}, ${n0(x.i)} impressions, ${pc(x.c, x.i)}${tracked(x) ? '. Never clicked and worded as a full question, so it may come from a rank tracker' : ''}`).join('\n')}`);
}
function pcn(r) { const v = r.map((x) => x.c / x.i).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : 0; }
const why = (x) => (x.p - x.p0 > Math.max(1, x.p0 * 0.2) ? 'ranks lower: compare the page with those now above it' : x.i < x.i0 * 0.75 ? (x.i < x.i0 * 0.35 ? 'same place, shown far less: first check it can still be indexed (noindex, redirect, canonical), then whether people stopped searching' : 'same place, shown less: fewer people searching, or a page you closed. Do not rewrite it') : x.i && x.i0 && x.c / x.i < (x.c0 / x.i0) * 0.75 ? 'same place, fewer clicks: look at what now stands above it' : 'small changes together');
for (const [name, t] of [['Pages', G], ['Searches', Q]]) if (t?.two) { const lost = t.rows.filter((x) => x.c0 - x.c >= Math.max(3, sum(t.rows, 'c0') * 0.01)).sort((a, b) => b.c0 - b.c - (a.c0 - a.c)); console.log(lost.length ? `\n${name} that lost clicks\n${lost.slice(0, 10).map((x) => `- ${x.k}: ${n0(x.c0)} to ${n0(x.c)} (position ${x.p0.toFixed(1)} to ${x.p.toFixed(1)}, impressions ${ch(x.i, x.i0)}). ${x.c === 0 && x.i === 0 ? 'Gone from results: check it still opens and is not noindex' : why(x)}`).join('\n')}` : `\n${name}: none lost more than a few clicks.`); }
if (G && !G.two) { const none = G.rows.filter((x) => x.i >= 200 && x.c === 0).sort((a, b) => b.i - a.i); if (none.length) console.log(`\nPages seen but never clicked\n${none.slice(0, 6).map((x) => `- ${x.k}: ${n0(x.i)} impressions, position ${x.p.toFixed(1)}`).join('\n')}`); if (G.rows.length >= 1000) console.log('\nThe page list stops at 1,000 rows. Take totals from the dates, not from adding up pages.'); }

// ---------- did the changes work?
if (site) {
  const log = open(site, { make: false }), mine = log.known ? log.changes().filter((c) => c.live && !c.result) : [], days = (D?.rows || []).map((r) => r.k).filter((x) => /^\d{4}-\d\d-\d\d/.test(x)).sort(), from = days[0], to = days.at(-1);
  console.log('\nThe changes in the record');
  if (!mine.length) console.log('None is marked live and still open.');
  else if (!G?.two) console.log('This export holds one period. Export again with Compare on: the 28 days after the changes against the 28 days before. The record prints the dates: ' + call('log') + ' ' + site);
  else {
    const paths = new Set(mine.map((c) => c.page)), late = mine.filter((c) => from && c.live >= from), whole = paths.has('*');
    if (late.length) console.log(`! Change ${late.map((c) => c.n).join(', ')} went live inside the newer period, so these numbers show only part of it.`);
    const rows = G.rows.map((r) => ({ ...r, path: pagePath(r.k) })), was = rows.filter((r) => paths.has(r.path)), rest = rows.filter((r) => !paths.has(r.path)), c0 = sum(was, 'c0'), c = sum(was, 'c'), r0 = sum(rest, 'c0'), r = sum(rest, 'c');
    for (const p of [...paths].filter((x) => x !== '*')) { const x = was.filter((y) => y.path === p); console.log(x.length ? `- ${p}: ${n0(sum(x, 'c0'))} to ${n0(sum(x, 'c'))} clicks, impressions ${ch(sum(x, 'i'), sum(x, 'i0'))}, position ${x[0].p0 ? x[0].p0.toFixed(1) : 'none'} to ${x[0].p ? x[0].p.toFixed(1) : 'none'}` : `- ${p}: not in this export, so Google showed it to nobody, or the address is written differently`); }
    if (whole) console.log(`- The whole site: ${n0(c0 + r0)} to ${n0(c + r)} clicks. Everything changed at once, so nothing was left alone to compare with. Season, updates and your work cannot be told apart.`);
    if (was.length) {
      console.log(`Pages you changed: ${n0(c0)} to ${n0(c)} clicks (${ch(c, c0)}). Pages left alone: ${n0(r0)} to ${n0(r)} (${ch(r, r0)}).`);
      // Clicks swing more than pure chance would, so the usual margin is widened by half.
      const few = c + c0 < 40 || r + r0 < 40, k = few ? 0 : Math.log((c || 0.5) / (c0 || 0.5) / ((r || 0.5) / (r0 || 0.5))), margin = few ? 0 : 2 * 1.5 * Math.sqrt(1 / (c || 0.5) + 1 / (c0 || 0.5) + 1 / (r || 0.5) + 1 / (r0 || 0.5));
      console.log(few ? 'Verdict: too few clicks to tell. Say so. Impressions and position are an early sign at most.' : Math.abs(k) < margin ? 'Verdict: no difference you could tell from ordinary swings. Do not call it a win or a loss.' : k > 0 ? 'Verdict: the pages you changed did better than the rest, by more than ordinary swings. A good sign, not proof.' : 'Verdict: the pages you changed did worse than the rest, by more than ordinary swings. Look at what was changed before doing more of it.');
    }
    if (to) console.log(`Write each outcome down: ${call('log')} ${site} result <number> "..."`);
  }
}
