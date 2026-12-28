// Runs inside the page. Returns short sentences about things that are measurably wrong.
export const inspect = (mode) => {
  const W = document.documentElement.clientWidth,
    out = [],
    root = document.body;
  const shown = (e) => {
    if (!e.getClientRects().length || !e.checkVisibility()) return false; // the inside of a closed <details> has a place but is not painted
    for (let n = e; n && n !== document; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === 'hidden' || +s.opacity < 0.06) return false;
    }
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const say = (e) => {
    const t = (e.innerText || e.getAttribute('aria-label') || e.alt || '').replace(/\s+/g, ' ').trim(),
      c = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '';
    return `<${e.tagName.toLowerCase()}${c}>${t ? ` "${t.slice(0, 42)}${t.length > 42 ? '…' : ''}"` : ''}`;
  };
  const list = (items, words, max = 4) => {
    if (items.length)
      out.push(`${words}: ${items.slice(0, max).join('; ')}${items.length > max ? `; and ${items.length - max} more` : ''}`);
  };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()),
    texts = [...root.querySelectorAll('*')].filter(
      (e) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'OPTION'].includes(e.tagName) && own(e).length,
    );

  const clip = (e) => {
    const b = { l: -1e9, r: 1e9, t: -1e9, b: 1e9 };
    for (let n = e; n && n !== root; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const r = n.getBoundingClientRect();
      b.l = Math.max(b.l, r.left);
      b.r = Math.min(b.r, r.right);
      b.t = Math.max(b.t, r.top);
      b.b = Math.min(b.b, r.bottom);
    }
    return b;
  }; // the part of the page an element is allowed to paint in
  if (mode === 'hidden') {
    // content that only appears after a script or a scroll
    const lost = texts.filter(
      (e) =>
        !e.closest(
          'dialog,[hidden],[aria-hidden=true],[role=dialog],[role=menu],[role=tooltip],[role=status],[aria-live],nav,details,label',
        ) &&
        e.getClientRects().length &&
        (() => {
          let o = 1;
          for (let n = e; n && n !== document.documentElement; n = n.parentElement) o *= +getComputedStyle(n).opacity;
          return o < 0.06;
        })(),
    );
    if (lost.length > 2)
      list(lost.map(say), 'invisible until the visitor scrolls (print, previews and a failed script show nothing here)', 2);
    return out;
  }
  if (document.documentElement.scrollWidth > W + 1) {
    // sideways scrolling, with the widest culprits
    const wide = [...root.querySelectorAll('*')].filter((e) => {
      const r = e.getBoundingClientRect();
      if (r.right <= W + 1 || r.width < 2) return false;
      for (let n = e.parentElement; n && n !== root; n = n.parentElement)
        if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(n).overflowX)) return false;
      return true;
    });
    list(
      wide
        .filter((e) => !wide.some((o) => o !== e && e.contains(o)))
        .map((e) => `${say(e)} ends ${Math.round(e.getBoundingClientRect().right - W)}px past the edge`),
      'the page scrolls sideways',
      3,
    );
    if (!wide.length) out.push(`the page scrolls sideways by ${document.documentElement.scrollWidth - W}px`);
  }
  const cut = texts.filter((e) => {
    const s = getComputedStyle(e);
    return (
      shown(e) &&
      /(hidden|clip)/.test(s.overflowX + s.overflowY) &&
      s.textOverflow !== 'ellipsis' &&
      !+s.webkitLineClamp &&
      (e.scrollWidth > e.clientWidth + 3 || e.scrollHeight > e.clientHeight + 6) &&
      e.clientWidth > 4
    );
  });
  list(cut.map(say), 'text is cut off');
  const rects = [];
  for (const e of texts) {
    if (!shown(e) || e.closest('svg,[aria-hidden=true],marquee')) continue;
    const s = getComputedStyle(e);
    let fixed = false;
    for (let n = e; n; n = n.parentElement) if (/(fixed|sticky)/.test(getComputedStyle(n).position)) fixed = true;
    if (fixed) continue;
    const box = clip(e);
    for (const n of own(e)) {
      const g = document.createRange();
      g.selectNodeContents(n);
      for (const r of g.getClientRects())
        if (
          r.width > 6 &&
          r.height > 6 &&
          r.left < box.r &&
          r.right > box.l &&
          r.top + r.height * 0.3 < box.b &&
          r.bottom - r.height * 0.3 > box.t
        )
          rects.push({
            e,
            l: r.left,
            r: r.right,
            t: r.top + r.height * 0.22,
            b: r.bottom - r.height * 0.22,
            a: r.width * r.height * 0.56,
          });
    }
  }
  rects.sort((a, b) => a.t - b.t);
  const clash = [];
  for (let i = 0; i < rects.length && clash.length < 6; i++)
    for (let j = i + 1; j < rects.length && rects[j].t < rects[i].b; j++) {
      const a = rects[i],
        b = rects[j];
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const w = Math.min(a.r, b.r) - Math.max(a.l, b.l),
        h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (w > 3 && h > 3 && w * h > 0.12 * Math.min(a.a, b.a)) {
        clash.push(`${say(a.e)} and ${say(b.e)}`);
        break;
      }
    }
  list(clash, 'text sits on top of other text', 3);
  if (mode === 'width') return out;

  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const tiny = texts
    .filter((e) => shown(e) && !e.closest('svg,[aria-hidden=true],sup,sub') && parseFloat(getComputedStyle(e).fontSize) < 11.5)
    .map((e) => `${say(e)} ${getComputedStyle(e).fontSize}`);
  list(tiny, 'text under 12px', 3);
  const failed = [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family.replace(/["']/g, ''));
  list([...new Set(failed)], 'typeface did not load');
  const probe = (f, g) => {
      cx.font = `40px ${f},${g}`;
      return cx.measureText('mmmwwwiiiQRagef0123').width;
    },
    named = new Set(
      texts
        .filter(shown)
        .slice(0, 400)
        .map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim()),
    );
  list(
    [...named].filter(
      (f) =>
        !/^(system-ui|-apple-system|ui-|sans-serif|serif|monospace|BlinkMac|Arial|Helvetica|Georgia|Times|Courier|Segoe|Menlo|SF|inherit)/i.test(
          f.replace(/["']/g, ''),
        ) &&
        probe(f, 'monospace') === probe('monospace', 'monospace') &&
        probe(f, 'serif') === probe('serif', 'serif'),
    ),
    'typeface is named but not available, so a fallback is showing',
  );
  list(
    [...document.images].filter((i) => shown(i) && i.complete && !i.naturalWidth).map((i) => i.getAttribute('src')?.slice(0, 80)),
    'picture did not load',
  );
  list([...document.images].filter((i) => shown(i) && !i.hasAttribute('alt')).map(say), 'picture has no alt text', 2);
  const section = (href) => {
    try {
      return decodeURIComponent(href.slice(1));
    } catch {
      return href.slice(1); // such as #50%
    }
  };
  const controls = [
    ...root.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],summary'),
  ].filter(shown);
  list(
    controls
      .filter((e) => {
        const n = (
          e.innerText ||
          e.getAttribute('aria-label') ||
          e.getAttribute('title') ||
          e.querySelector('img[alt]')?.alt ||
          e.querySelector('svg title')?.textContent ||
          e.labels?.[0]?.innerText ||
          (e.getAttribute('aria-labelledby') && 'x') ||
          ''
        ).trim();
        return !n && !(e.type === 'submit' && e.value);
      })
      .map((e) => `${say(e)}${e.id ? '#' + e.id : ''}`),
    'control has no name for a screen reader',
    3,
  );
  list(
    [
      ...new Set(
        controls.filter((e) => e.tagName === 'A' && /^(#|javascript:.*)?$/.test(e.getAttribute('href').trim())).map(say),
      ),
    ],
    'link goes nowhere',
    3,
  );
  list(
    [
      ...new Set(
        controls
          .filter(
            (e) =>
              e.tagName === 'A' &&
              /^#.+/.test(e.getAttribute('href')) &&
              !document.getElementById(section(e.getAttribute('href'))) &&
              !/^#\//.test(e.getAttribute('href')),
          )
          .map((e) => `${say(e)} to ${e.getAttribute('href')}`),
      ),
    ],
    'link points at a section that does not exist',
    3,
  );
  if (W < 700) {
    list(
      controls
        .filter((e) => {
          const r = e.getBoundingClientRect(),
            s = getComputedStyle(e);
          if (e.type === 'radio' || e.type === 'checkbox') {
            const l = e.labels?.[0]?.getBoundingClientRect();
            return !l || l.height < 28;
          }
          return s.display !== 'inline' && (r.height < 32 || r.width < 28);
        })
        .map(
          (e) => `${say(e)} ${Math.round(e.getBoundingClientRect().width)} by ${Math.round(e.getBoundingClientRect().height)}`,
        ),
      'hard to tap, aim for 44',
      4,
    );
    list(
      controls
        .filter(
          (e) =>
            /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) &&
            !['checkbox', 'radio', 'range', 'color', 'button', 'submit'].includes(e.type) &&
            parseFloat(getComputedStyle(e).fontSize) < 16,
        )
        .map((e) => `${say(e)} ${getComputedStyle(e).fontSize}`),
      'field text under 16px makes an iPhone zoom in',
      2,
    );
  }
  const heads = [...root.querySelectorAll('h1,h2')].filter(shown);
  list(
    heads
      .filter((e) => {
        const g = document.createRange();
        g.selectNodeContents(e);
        const rows = {};
        for (const r of g.getClientRects()) {
          const k = Math.round(r.top / 6);
          rows[k] = Math.max(rows[k] || 0, r.right) - 0;
        }
        const lefts = [...g.getClientRects()].map((r) => r.left),
          x = Math.min(...lefts),
          v = Object.keys(rows)
            .map(Number)
            .sort((a, b) => a - b)
            .map((k) => rows[k] - x);
        return v.length > 1 && getComputedStyle(e).textAlign !== 'center' && v.at(-1) < 0.2 * Math.max(...v);
      })
      .map(say),
    'heading leaves one short word on its last line',
    3,
  );
  const touching = [];
  for (const e of texts) {
    // the tail of a g or y running into the line below, measured glyph by glyph
    const s = getComputedStyle(e),
      px = parseFloat(s.fontSize);
    if (px < 32 || !shown(e) || e.closest('[aria-hidden=true]') || s.writingMode !== 'horizontal-tb') continue;
    cx.font = `${s.fontStyle} ${s.fontWeight} ${px}px ${s.fontFamily}`;
    const marks = [];
    for (const n of own(e))
      for (let i = 0; i < Math.min(n.length, 160); i++) {
        let ch = n.data[i];
        if (!ch.trim()) continue;
        if (s.textTransform === 'uppercase') ch = ch.toUpperCase();
        const g = document.createRange();
        g.setStart(n, i);
        g.setEnd(n, i + 1);
        const r = g.getBoundingClientRect(),
          m = cx.measureText(ch);
        if (!r.width) continue;
        const base = r.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        marks.push({
          ch,
          l: r.left,
          r: r.right,
          top: base - m.actualBoundingBoxAscent,
          end: base + m.actualBoundingBoxDescent,
          base,
        });
      }
    const hit = marks.flatMap((a) =>
      marks
        .filter(
          (b) =>
            b.base > a.base + px * 0.4 &&
            b.base < a.base + px * 1.6 &&
            Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 &&
            a.end > b.top - px * 0.03,
        )
        .map((b) => [a.ch, b.ch]),
    )[0];
    if (hit) touching.push(`${say(e)} (the ${hit[0]} meets the ${hit[1]} below it)`);
  }
  list(touching, 'lines are so tight that letters touch', 2);
  list(
    controls
      .filter(
        (e) =>
          e.tagName === 'INPUT' &&
          e.value &&
          !['checkbox', 'radio', 'range', 'color', 'button', 'submit', 'date', 'time', 'number', 'password'].includes(e.type) &&
          e.scrollWidth > e.clientWidth + 2,
      )
      .map((e) => `"${e.value.slice(0, 42)}"`),
    'the value does not fit in its field',
    3,
  );
  list(
    [...document.images]
      .filter((i) => shown(i) && i.naturalWidth && getComputedStyle(i).objectFit === 'cover' && i.clientWidth > W * 0.4)
      .map((i) => {
        const a = i.clientWidth / i.clientHeight,
          n = i.naturalWidth / i.naturalHeight;
        return [i, Math.min(a, n) / Math.max(a, n)];
      })
      .filter(([, k]) => k < 0.5)
      .map(([i, k]) => `${(i.getAttribute('src') || '').split('/').pop().slice(0, 40)} shows ${Math.round(k * 100)}% of itself`),
    'the crop hides most of a picture, check that its subject is still there',
    3,
  );
  if (root.querySelectorAll('h1').length !== 1)
    out.push(`the page has ${root.querySelectorAll('h1').length} h1 headings, it needs one`);
  const seen = new Map();
  for (const e of texts) {
    if (!shown(e) || e.closest('nav,footer,button,option,li,tr,[role=row],[role=listitem],svg,[aria-hidden=true]')) continue;
    const t = e.innerText.replace(/\s+/g, ' ').trim();
    if (t.split(' ').length > 7) seen.set(t.toLowerCase(), (seen.get(t.toLowerCase()) || 0) + 1);
  }
  list(
    [...seen].filter(([, n]) => n > 1).map(([t, n]) => `"${t.slice(0, 60)}" ${n} times`),
    'the same sentence appears again',
    3,
  );
  const boxes = [...root.querySelectorAll('*')]
    .filter(
      (e) => (own(e).length || /^(IMG|SVG|CANVAS|VIDEO|INPUT|BUTTON|SELECT|TEXTAREA|IFRAME|HR)$/i.test(e.tagName)) && shown(e),
    )
    .map((e) => {
      const r = e.getBoundingClientRect();
      return [r.top + scrollY, r.bottom + scrollY];
    })
    .sort((a, b) => a[0] - b[0]);
  let end = 0;
  const gaps = [];
  for (const [t, b] of boxes) {
    if (t - end > innerHeight * 0.42 && end > 0) gaps.push(`${Math.round(t - end)}px of nothing at ${Math.round(end)}px down`);
    end = Math.max(end, b);
  }
  list(gaps, 'long empty stretch', 3);
  return out;
};

// Taking a tall picture resizes the page for a moment, which starts entrance animations again and catches them invisible. So let every animation be over at once.
// An adopted sheet, here and in blank, because a page may forbid style elements that are not its own.
export const still = () => {
  const s = new CSSStyleSheet();
  s.replaceSync(
    '*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}',
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, s];
};

// A bar that stays at the bottom of the window goes to the end of the page, or it would cover the middle of the whole-page picture.
export const settle = (H) => {
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e),
      r = e.getBoundingClientRect();
    if (r.width < 40 || r.height < 8 || r.top < innerHeight * 0.5) continue;
    if (s.position === 'sticky' && s.bottom !== 'auto') {
      e.style.setProperty('position', 'relative', 'important');
      e.style.setProperty('bottom', 'auto', 'important');
    } else if (s.position === 'fixed' && r.bottom > innerHeight - 60) e.style.setProperty('translate', `0 ${H - innerHeight}px`);
  }
};

// Every piece of text with its colour and where it is painted, so its contrast can be measured on the picture itself. Also makes the text invisible, or visible again.
export const inks = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }),
    rgba = (s) => {
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = '#000';
      cx.fillStyle = s;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    },
    out = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (
      ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'OPTION'].includes(e.tagName) ||
      e.closest('svg,[aria-hidden=true],:disabled,[aria-disabled=true]') ||
      !e.getClientRects().length
    )
      continue;
    const nodes = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!nodes.length) continue;
    const s = getComputedStyle(e);
    let o = 1,
      stuck = false;
    for (let n = e; n && n !== document; n = n.parentElement) {
      const q = getComputedStyle(n);
      o *= +q.opacity;
      if (q.visibility === 'hidden') o = 0;
      if (/fixed|sticky/.test(q.position)) stuck = true;
    }
    if (o < 0.06 || stuck || /text/.test(s.webkitBackgroundClip)) continue;
    const c = rgba(s.webkitTextFillColor || s.color);
    c[3] *= o;
    if (c[3] < 0.05) continue;
    const g = document.createRange();
    g.selectNodeContents(nodes[0]);
    const box = { l: -1e9, r: 1e9, t: -1e9, b: 1e9 };
    for (let n = e; n && n !== document.body; n = n.parentElement) {
      const q = getComputedStyle(n),
        z = n.getBoundingClientRect();
      if (q.clip !== 'auto' || q.overflowX !== 'visible' || q.overflowY !== 'visible') {
        box.l = Math.max(box.l, z.left);
        box.r = Math.min(box.r, q.clip !== 'auto' ? z.left + 1 : z.right);
        box.t = Math.max(box.t, z.top);
        box.b = Math.min(box.b, z.bottom);
      }
    }
    const r = [...g.getClientRects()].find(
      (q) =>
        q.width > 5 &&
        q.height > 5 &&
        q.left > box.l - 2 &&
        q.right < box.r + 2 &&
        q.top > box.t - 2 &&
        q.bottom < box.b + 2 &&
        q.left + scrollX >= 0 &&
        q.top + scrollY >= 0 &&
        q.right <= document.documentElement.clientWidth + 1,
    );
    if (!r) continue;
    // Under the layer of an open dialog, text is meant to be dim. A see-through link that covers a whole card is no such layer.
    const at = [r.left + scrollX, r.top + scrollY];
    scrollTo({ top: at[1] - innerHeight / 2, behavior: 'instant' });
    const over = document.elementFromPoint(at[0] - scrollX + r.width / 2, at[1] - scrollY + r.height / 2);
    if (
      over &&
      !e.contains(over) &&
      !over.contains(e) &&
      s.pointerEvents !== 'none' &&
      rgba(getComputedStyle(over).backgroundColor)[3] > 0.05
    )
      continue;
    const px = parseFloat(s.fontSize),
      t = e.innerText.replace(/\s+/g, ' ').trim();
    out.push({
      t: `<${e.tagName.toLowerCase()}> "${t.slice(0, 42)}${t.length > 42 ? '…' : ''}"`,
      c,
      need: px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5,
      x: at[0],
      y: at[1],
      w: r.width,
      h: r.height,
    });
    if (out.length > 700) break;
  }
  scrollTo({ top: 0, behavior: 'instant' });
  return out;
};
export const blank = (on) => {
  const s = (window.lookBlank ||= new CSSStyleSheet());
  s.replaceSync(
    on
      ? '*,*::before,*::after{-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important;caret-color:transparent!important}'
      : '',
  );
  if (on) document.adoptedStyleSheets = [...document.adoptedStyleSheets, s];
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1))));
};
// Runs in a spare tab: reads the picture without text and compares each piece of text with the worst part of what is behind it.
export const measure = async (src, inks, k = 1) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  const c = document.createElement('canvas');
  c.width = i.naturalWidth;
  c.height = i.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  const lum = (v) => {
      const f = v.map((x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
    },
    bad = [],
    seen = new Set();
  for (const q of inks) {
    const x = Math.max(0, Math.round(q.x * k)),
      y = Math.max(0, Math.round(q.y * k)),
      w = Math.min(Math.round(q.w * k), c.width - x),
      h = Math.min(Math.round(q.h * k), c.height - y);
    if (w < 4 || h < 4) continue;
    const d = g.getImageData(x, y, w, h).data,
      rs = [];
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 4; b++) {
        const p = (Math.floor(((b + 0.5) * h) / 4) * w + Math.floor(((a + 0.5) * w) / 16)) * 4,
          bg = [d[p], d[p + 1], d[p + 2]],
          ink = bg.map((v, n) => q.c[n] * q.c[3] + v * (1 - q.c[3])),
          m = lum(ink),
          n = lum(bg);
        rs.push((Math.max(m, n) + 0.05) / (Math.min(m, n) + 0.05));
      }
    rs.sort((a, b) => a - b);
    const r = rs[8];
    if (r < q.need - 0.05) {
      const key = q.c.join() + Math.round(r * 5);
      if (!seen.has(key)) {
        seen.add(key);
        bad.push(`${q.t} ${r.toFixed(1)} to 1, needs ${q.need}`);
      }
    }
  }
  return bad;
};
