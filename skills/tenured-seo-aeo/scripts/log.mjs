#!/usr/bin/env node
// The record of a site: what is known about it, what was changed, what that did and what is due.
// Kept in ~/.tenured/seo/example.com/log.md on this computer. --project keeps it in seo-record/ in this folder, for a client or a team.
import os from 'node:os';
import { open, hostOf, today, plus, isDay, pagePath, call } from './record.mjs';

const argv = process.argv.slice(2),
  flag = (n) => { const i = argv.indexOf('--' + n); return i >= 0 && !!argv.splice(i, 1); },
  opt = (n) => { const i = argv.indexOf('--' + n); return i < 0 ? '' : argv.splice(i, 2)[1] || ''; };
const project = flag('project'), hope = opt('for'), liveOn = opt('live'), lookOn = opt('look'), from = opt('from'), named = opt('named'), cited = opt('cited'), instead = opt('instead');
const [site, verb, ...rest] = argv;
const stop = (words) => { console.log(words); process.exit(1); };
const me = `${call('log')} ${hostOf(site || '').includes('.') ? hostOf(site) : 'example.com'}`, usage = `Usage:
  ${me}
      What is known about this site, what was changed, what that did and what is due
  ${me} fact "Sells payroll to restaurants, from $6 a person a month"
      Remember something the next visit would ask again
  ${me} did /pricing "Price now in the first line" --for "more clicks from 'restaurant payroll price'" [--live today]
      Write down a change. "*" instead of a page means the whole site
  ${me} live 3 2026-12-30
      The day a change went live. "live all today" marks every change that waits
  ${me} result 3 "Worked: 40 to 71 clicks, pages left alone +4%"
      Close a change. Add --look 2027-01-13 to keep it open and look again that day
  ${me} answer "Who does payroll for restaurants?" --from ChatGPT --named 2/5 [--cited "addresses"] [--instead "Toast, Gusto"]
      What an assistant answered, and in how many runs it named you
Kept as plain text in ~/.tenured/seo/example.com/log.md on this computer and sent nowhere.
Options: --project keeps it in seo-record/ in this folder, for a client or a team`;
if (!site || !hostOf(site) || !hostOf(site).includes('.') && !hostOf(site).startsWith('localhost')) stop(usage);

const day = (s) => { const d = s === 'today' ? today() : s; if (!isDay(d)) stop(`Write the day as 2026-12-30 or today, not "${s}".`); return d; };
const WAIT = 31; // 28 full days, and three for Search Console's newest numbers to settle
const log = open(site, { project, make: ['fact', 'did', 'live', 'result', 'answer'].includes(verb) }); // a mistyped word leaves no folder
const nice = (f) => f.replace(os.homedir(), '~');
const finish = (words) => { try { log.save(); } catch (e) { stop(`Not saved: ${nice(log.file)} cannot be written (${e.code}). Add --project to keep the record in this folder.`); } console.log(`${words}\nSaved in ${nice(log.file)}`); };

if (verb === 'fact') {
  if (!rest[0]) stop('What should be remembered? Put it in quotes.');
  log.addFact(rest.join(' ')); finish('Noted.');
} else if (verb === 'did') {
  const [page, ...what] = rest;
  if (!page || !what.length) stop('usage: did <page, or "*" for the whole site> "what changed" --for "what it should do" [--live today]');
  const n = Math.max(0, ...log.changes().map((c) => c.n)) + 1, live = liveOn ? day(liveOn) : '';
  log.addRow('changes', [n, pagePath(page), what.join(' '), hope, live || 'not yet', live ? plus(live, WAIT) : '', '']);
  finish(live ? `Change ${n}. Look again on ${plus(live, WAIT)}.` : `Change ${n}, not live yet. When it is: live ${n} <day>.`);
} else if (verb === 'live') {
  const which = log.changes().filter((c) => (rest[0] === 'all' ? !c.live && !c.result : c.n === +rest[0])), d = day(rest[1] || 'today');
  if (!which.length) stop(rest[0] === 'all' ? 'Every change is marked live already.' : `There is no change ${rest[0]}.`);
  for (const c of which) log.setChange({ ...c, live: d, look: plus(d, WAIT) });
  finish(`${which.map((c) => c.n).join(', ')} live since ${d}. Look again on ${plus(d, WAIT)}.`);
} else if (verb === 'result') {
  const c = log.changes().find((x) => x.n === +rest[0]);
  if (!c || !rest[1]) stop('usage: result <number of the change> "what happened"');
  const next = lookOn && day(lookOn); if (next && next <= today()) stop('The next look has to be a day still to come.');
  log.setChange({ ...c, live: c.live || 'not yet', look: next || (c.look > today() ? today() : c.look), result: `${today()}: ${rest.slice(1).join(' ')}` }); finish(next ? `Change ${c.n} stays open. Look again on ${next}.` : `Change ${c.n} is closed.`);
} else if (verb === 'answer') {
  if (!rest[0] || !from || !/^\d+\/\d+$/.test(named)) stop('usage: answer "the question, word for word" --from ChatGPT --named 2/5 [--cited "addresses"] [--instead "names"]');
  log.addRow('answers', [today(), from, rest.join(' '), named.replace('/', ' of '), cited, instead]); finish('Kept.');
} else if (verb) stop(`"${verb}" is not something this does.\n${usage}`);
else {
  if (!log.known) { console.log(`Nothing is kept for ${hostOf(site)} yet. This is the first visit.`); process.exit(0); }
  const all = log.changes(), openOnes = all.filter((c) => !c.result || c.look > c.result.slice(0, 10)), due = openOnes.filter((c) => c.look && c.look <= today()), waiting = openOnes.filter((c) => c.look > today()), unseen = openOnes.filter((c) => !c.live), closed = all.filter((c) => !openOnes.includes(c));
  const line = (c) => `- ${c.n}. ${c.page === '*' ? 'whole site' : c.page}: ${c.what}${c.hope ? ` (for: ${c.hope})` : ''}${c.result && openOnes.includes(c) ? `. Last look, ${c.result}` : ''}`;
  const out = [`${hostOf(site)}. The record is ${nice(log.file)}`];
  if (due.length) {
    const first = due.map((c) => c.live).sort()[0], last = due.map((c) => c.live).sort().at(-1);
    out.push(`\nDUE NOW, so look at these before anything new:\n${due.map((c) => `${line(c)}, live since ${c.live}`).join('\n')}`,
      `Ask for a Search Console export: Performance, Date, Compare, Custom. ${plus(last, 1)} to ${plus(last, 28)} against ${plus(first, -28)} to ${plus(first, -1)}. Then: ${call('queries')} export.zip --site ${hostOf(site)}`);
  }
  if (unseen.length) out.push(`\nNot marked live. Open the page and see, then: live <number> <day>\n${unseen.map(line).join('\n')}`);
  if (waiting.length) out.push(`\nToo early to judge\n${waiting.map((c) => `${line(c)}, look on ${c.look}`).join('\n')}`);
  if (closed.length) out.push(`\nWhat earlier changes did\n${closed.slice(-8).map((c) => `${line(c)}. ${c.result}`).join('\n')}`);
  const facts = log.facts(); if (facts.length) out.push(`\nThe site\n${facts.map((f) => `- ${f}`).join('\n')}`);
  const by = new Map(); for (const a of log.answers()) { const k = `${a.from}: ${a.question}`; by.set(k, [...(by.get(k) || []), a]); }
  if (by.size) out.push(`\nWhat assistants answered\n${[...by].map(([k, l]) => `- ${k} ${l.map((a) => `${a.named} (${a.day})`).join(', then ')}${l.at(-1).instead ? `. Named instead: ${l.at(-1).instead}` : ''}`).join('\n')}`);
  // questions asked in two or more rounds, added up for each assistant: is the change larger than chance?
  for (const from of new Set(log.answers().map((a) => a.from))) {
    const twice = [...by].filter(([k, l]) => k.startsWith(from + ': ') && l[0].day !== l.at(-1).day).map(([, l]) => [l[0], l.at(-1)].map((a) => a.named.split(' of ').map(Number)));
    if (!twice.length) continue;
    const [a, n, b, m] = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([when, i]) => twice.reduce((s, t) => s + t[when][i], 0)), p = (a + b) / (n + m), room = 1.96 * Math.sqrt(p * (1 - p) * (1 / n + 1 / m)), moved = b / m - a / n;
    out.push(`\n${from}, the ${twice.length} question${twice.length > 1 ? 's' : ''} asked more than once: named ${a} of ${n} at first, ${b} of ${m} last time. ${n < 20 || m < 20 ? 'Too few answers to tell.' : Math.abs(moved) > room ? `${moved > 0 ? 'Better' : 'Worse'}, by more than chance.` : 'No clear change.'}`);
  }
  console.log(out.join('\n'));
}
