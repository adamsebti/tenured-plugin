// Where the skill keeps what it knows about a site: one folder per site on this computer, readable and deletable. Sent nowhere.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const hostOf = (site) => {
  try { return new URL(/^https?:/i.test(site) ? site : 'https://' + site).host.toLowerCase().replace(/^www\./, '').replace(/[^\w.-]/g, '_'); } catch { return ''; }
};
const can = (dir) => { try { fs.mkdirSync(dir, { recursive: true }); fs.accessSync(dir, fs.constants.W_OK); return true; } catch { return false; } };

/** ~/.tenured/seo/example.com. A folder `seo-record` beside the work is used instead when it exists, when asked for, or when home is closed to us. */
export function folder(site, { project = false, make = true } = {}) {
  const host = hostOf(site), here = path.resolve('seo-record', host), home = path.join(os.homedir(), '.tenured', 'seo', host);
  if (project || fs.existsSync(here)) { if (make) can(here); return here; }
  return !make || can(home) ? home : (can(here), here);
}

/** How a tool is called, for the hints the tools print. The `tenured` command says how it was started, and a script run on its own goes by its file name. */
export const call = (tool) => (process.env.TENURED_COMMAND ? `${process.env.TENURED_COMMAND} seo ${tool}` : `node ${tool}.mjs`);

export const today = () => new Date().toLocaleDateString('sv'); // 2026-12-23, by this computer's clock
export const plus = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const isDay = (s) => /^20\d\d-[01]\d-[0-3]\d$/.test(s || '') && !Number.isNaN(Date.parse(s));

/** /pricing for any way of writing that page's address, "*" for the whole site */
export const pagePath = (p) => {
  if (!p || /^(\*|all|site|the whole site)$/i.test(p.trim())) return '*';
  // Git Bash on Windows hands over /pricing as C:/Program Files/Git/pricing
  if (process.env.MSYSTEM) p = p.replace(/^[a-z]:[\\/](.*?[\\/])?(Portable)?Git[\\/]/i, '/');
  try { const u = new URL(p.trim(), 'https://x.example'); return decodeURI(u.pathname).replace(/\/(index\.html?)?$/i, '') || '/'; } catch { return p.trim(); }
};

const TABLES = {
  changes: { heading: '## Changes', columns: ['No.', 'Page', 'What changed', 'Hoping for', 'Live since', 'Look again', 'Result'] },
  answers: { heading: '## What assistants answered', columns: ['Day', 'Assistant', 'Question', 'Named', 'Pages cited', 'Named instead'] },
};
const FACTS = '## The site';
const cell = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
const row = (cells) => `| ${cells.map(cell).join(' | ')} |`;
const START = (host) => [`# ${host}`, '', 'Kept by the Tenured SEO + AEO skill, on this computer only. Read it, change it or delete it.', '', FACTS, '',
  ...Object.values(TABLES).flatMap((t) => [t.heading, '', row(t.columns), row(t.columns.map(() => '---')), ''])].join('\n');

/** The record as data. Everything a person wrote elsewhere in the file stays where it is. */
export function open(site, options) {
  const dir = folder(site, options), file = path.join(dir, 'log.md'), known = fs.existsSync(file);
  let lines = (known ? fs.readFileSync(file, 'utf8') : START(hostOf(site))).split(/\r?\n/);
  const span = (heading) => {
    let a = lines.findIndex((l) => l.trim() === heading);
    if (a < 0) {
      const t = Object.values(TABLES).find((x) => x.heading === heading);
      lines.push('', heading, '', ...(t ? [row(t.columns), row(t.columns.map(() => '---'))] : []));
      a = lines.lastIndexOf(heading);
    }
    let z = a + 1;
    while (z < lines.length && !/^#{1,2} /.test(lines[z])) z++;
    return [a, z];
  };
  const read = (name) => {
    const [a, z] = span(TABLES[name].heading);
    return lines.slice(a, z).map((l, i) => ({ at: a + i, l })).filter(({ l }) => /^\s*\|/.test(l)).slice(2)
      .map(({ at, l }) => ({ at, cells: l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()) }));
  };
  const insert = (heading, line, isRow) => {
    const [a, z] = span(heading);
    let i = z;
    while (i > a + 1 && !lines[i - 1].trim()) i--;
    lines.splice(i, 0, ...(isRow || i > a + 1 ? [line] : ['', line]));
  };
  return {
    file, known,
    facts: () => { const [a, z] = span(FACTS); return lines.slice(a + 1, z).filter((l) => /^\s*[-*] /.test(l)).map((l) => l.trim().slice(2)); },
    changes: () => read('changes').map(({ at, cells: c }) => ({ at, n: +c[0], page: c[1], what: c[2], hope: c[3], live: isDay(c[4]) ? c[4] : '', look: isDay(c[5]) ? c[5] : '', result: c[6] || '' })).filter((c) => c.n),
    answers: () => read('answers').map(({ cells: c }) => ({ day: c[0], from: c[1], question: c[2], named: c[3], cited: c[4], instead: c[5] })).filter((c) => isDay(c.day)),
    addFact: (text) => insert(FACTS, `- ${today()}: ${cell(text)}`),
    addRow: (name, cells) => insert(TABLES[name].heading, row(cells), true),
    setChange: (c) => { lines[c.at] = row([c.n, c.page, c.what, c.hope, c.live, c.look, c.result]); },
    save: () => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, lines.join('\n').replace(/\n*$/, '\n')); },
  };
}
