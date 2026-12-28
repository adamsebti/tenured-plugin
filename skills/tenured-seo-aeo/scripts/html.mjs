// Small, forgiving HTML reading. No packages. Reads what a crawler gets before any script runs.
const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', copy: '©', reg: '®', trade: '™', euro: '€', pound: '£', middot: '·', bull: '•', times: '×', rarr: '→' };
export const decode = (s = '') =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, c) => {
    if (c[0] !== '#') return named[c.toLowerCase()] ?? m;
    const n = c[1].toLowerCase() === 'x' ? parseInt(c.slice(2), 16) : +c.slice(1);
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
  });
export const tidy = (s = '') => decode(s).replace(/\s+/g, ' ').trim();
export const attrs = (tag) => {
  const out = {};
  for (const m of tag.replace(/^<[^\s/>]+/, '').matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g))
    out[m[1].toLowerCase()] ??= decode(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
};
const drop = (html, names) => html.replace(new RegExp(`<(${names})\\b[^>]*>[\\s\\S]*?(?:</\\1\\s*>|$)`, 'gi'), ' ');
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi'))].map((m) => attrs(m[0]));
const blocks = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\\s\\S]*?)</${name}\\s*>`, 'gi'))].map((m) => ({ a: attrs(`<${name} ${m[1]}>`), html: m[2], at: m.index }));
export const text = (html) => tidy(html.replace(/<(br|\/?p|\/?div|\/?li|\/?h\d|\/td|\/th|\/tr|\/section|\/option|\/button)\b[^>]*>|<\/a\s*>(?=\s*<)/gi, ' $& ').replace(/<[^>]*>/g, ''));

export function read(html, url) {
  const live = html.replace(/<!--[\s\S]*?-->/g, ' '),
    noScript = drop(live, 'script|style|template|noscript'),
    seen = drop(noScript, 'svg|iframe|object'),
    headEnd = seen.search(/<\/head\s*>|<body\b/i),
    head = headEnd < 0 ? seen : seen.slice(0, headEnd),
    bodyHtml = headEnd < 0 ? seen : seen.slice(headEnd),
    base = tags(head, 'base')[0]?.href,
    abs = (h) => { try { return new URL(h, base ? new URL(base, url) : url).href; } catch { return ''; } },
    metas = tags(seen, 'meta'),
    meta = (n) => metas.filter((m) => (m.name || m.property || '').toLowerCase() === n).map((m) => m.content || ''),
    // React and Next.js may send the title, canonical and language links late, at the end of the body, for a script to move into the head. Google reads those.
    late = headEnd >= 0 && !blocks(head, 'title').length && blocks(bodyHtml, 'title').length > 0 && /\$R[A-Z]\b|__next_f/.test(live),
    links = tags(late ? seen : head, 'link'),
    h1At = bodyHtml.search(/<h1\b/i),
    hidden = (a) => 'hidden' in a || a['aria-hidden'] === 'true' || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style || ''),
    label = (b) => text(b.html) || b.a['aria-label'] || tidy(b.a.title) || tags(b.html, 'img').map((i) => i.alt).filter(Boolean).join(' '),
    main = blocks(bodyHtml, 'main')[0]?.html || drop(bodyHtml, 'nav|header|footer|aside'),
    anchors = blocks(bodyHtml, 'a').map((b) => ({ href: b.a.href, to: b.a.href === undefined ? '' : abs(b.a.href), text: label(b), rel: (b.a.rel || '').toLowerCase(), role: b.a.role })),
    inMain = new Set(blocks(main, 'a').map((b) => (b.a.href === undefined ? '' : abs(b.a.href)))),
    ld = [];
  for (const b of blocks(live, 'script')) {
    if (!/ld\+json/i.test(b.a.type || '')) continue;
    try { ld.push({ ok: true, data: JSON.parse(b.html.trim().replace(/^<!\[CDATA\[|\]\]>$/g, '')) }); } catch (e) { ld.push({ ok: false, error: String(e.message).slice(0, 90) }); }
  }
  const nodes = [], walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (n && typeof n === 'object') { if (n['@type']) nodes.push(n); Object.values(n).forEach(walk); }
  };
  ld.filter((x) => x.ok).forEach((x) => walk(x.data));
  return {
    title: tidy(blocks(head, 'title')[0]?.html ?? blocks(seen, 'title')[0]?.html ?? ''),
    description: tidy(meta('description')[0]),
    robots: [...meta('robots'), ...meta('googlebot')].join(',').toLowerCase(),
    canonicals: links.filter((l) => /(^|\s)canonical(\s|$)/i.test(l.rel || '')).map((l) => ({ raw: l.href || '', to: abs(l.href || '') })),
    canonicalInBody: headEnd >= 0 && !late && tags(bodyHtml, 'link').some((l) => /canonical/i.test(l.rel || '')),
    hreflang: links.filter((l) => l.hreflang && /alternate/i.test(l.rel || '')).map((l) => ({ lang: l.hreflang.toLowerCase(), to: abs(l.href || '') })),
    lang: tags(live, 'html')[0]?.lang || '',
    refresh: metas.find((m) => /refresh/i.test(m['http-equiv'] || ''))?.content || '',
    headings: [...bodyHtml.matchAll(/<h([1-6])\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/h\1\s*>/gi)].filter((m) => !hidden(attrs(`<h ${m[2]}>`))).map((m) => ({ level: +m[1], text: text(m[3]) })),
    anchors, inMain,
    fakeLinks: anchors.filter((a) => a.text && (a.href === undefined || /^\s*(#?|javascript:.*)$/i.test(a.href)) && a.role !== 'button').map((a) => a.text),
    ids: new Set([...bodyHtml.matchAll(/\s(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^"'\s>]+))/gi)].map((m) => decode(m[1] ?? m[2] ?? m[3]))),
    images: tags(bodyHtml, 'img').map((i) => ({ src: i.src || i['data-src'] || '', alt: i.alt })),
    buttons: blocks(bodyHtml, 'button').map(label).filter(Boolean),
    forms: blocks(bodyHtml, 'form').map((f) => ({ action: f.a.action ?? '', fields: [...tags(f.html, 'input').filter((i) => !/^(hidden|submit|button|image|reset)$/i.test(i.type || '')), ...tags(f.html, 'select'), ...tags(f.html, 'textarea')].map((i) => i.name || i.id || i.type || 'field'), submit: blocks(f.html, 'button').map(label).concat(tags(f.html, 'input').filter((i) => /submit/i.test(i.type || '')).map((i) => i.value || 'Submit'))[0] || '' })),
    // What stands right after the main heading. ChatGPT's own index keeps the title and about 200 characters from here.
    lead: h1At < 0 ? '' : text(bodyHtml.slice(h1At).replace(/^<h1\b[\s\S]*?<\/h1\s*>/i, '').slice(0, 20000)).slice(0, 200),
    text: text(bodyHtml), main: text(main),
    // The same without what the page quotes or shows as an example
    own: text(drop(bodyHtml, 'blockquote|q|pre|code|kbd|samp|textarea')),
    // Text sent in a hidden block that a script moves into place (streaming in Next.js and other React sites)
    later: (() => { const at = live.search(/<div hidden(="")? id="S:/i); return at < 0 ? '' : text(live.slice(at).replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<div hidden(="")? id="S:/gi, '<div id="S:')); })(),
    ld, nodes,
    scripts: (live.match(/<script\b(?![^>]*type=["']?(application\/(ld\+)?json|speculationrules))/gi) || []).length,
    hole: /<(div|section|table|tbody|ul|main)\b[^>]*\bid=[^>]*>\s*(loading\W*)?<\/\1>/i.test(live) || /enable javascript|\bloading(…|\.\.\.)/i.test(live.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')),
    shell: /<div[^>]+id=["']?(root|app|__next|__nuxt|svelte)["']?[^>]*>\s*<\/div>/i.test(live),
  };
}
export const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length + Math.round((s.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length / 2);
