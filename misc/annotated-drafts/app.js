const q = s => document.querySelector(s);
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };
const svgEl = (tag, cls, parent) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); e.setAttribute('class', cls); parent.append(e); return e; };
const BODY = 204, NOTE = 186, SIDE = 8, SHEET = 2 * BODY + 480, GAP = 18, TOP = 56, TALL = 750;
// trim the blank head and foot of the page
for (const P of DATA) for (const d of P.drafts) for (const m of d.marks) {
  m.rects.forEach(r => { r[1] -= TOP; }); m.strokes.forEach(s => s.forEach(q => { q[1] -= TOP; }));
  m.at[1] -= TOP;
}
const phone = () => innerWidth <= 720;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const world = q('#world'), stage = q('#stage'), body = q('#redink'), line = q('#line');
const hm = t => t.slice(11, 16);
const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/* The list: every paper under its final title, every draft as a block of its pages */
const COLS = 5, PW = 18, PH = 25, PG = 2;
for (const P of DATA) {
  const row = P.row = el('div', 'paper', q('#papers'));
  const h = el('h2', '', row), b = el('button', '', h);
  b.textContent = P.title; b.setAttribute('aria-expanded', false); P.toggle = b; b.onclick = () => P === paper ? fold() : load(P, 0, 'end');
  const a = el('a', 'venue', row); a.textContent = P.venue; a.href = P.url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', `${P.venue}: ${P.title}`);
  a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12"><path d="M3.5 2h6.5v6.5M10 2 2.5 9.500"/></svg>');
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12"><path d="m2.500 4.500 3.500 3.500 3.500-3.500"/></svg>');
  const month = t => new Date(t).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).replace('Sept', 'Sep');
  const span = [...new Set([P.drafts[0].map[0][0], P.drafts.at(-1).end].map(month))].join(' – ');
  el('p', 'by', row).textContent = [P.by, `${P.drafts.length} drafts`, span].join('  ·  ');
  const strip = el('div', 'strip', row);
  let prev = '';
  P.drafts.forEach((d, i) => {
    const k = d.block = el('button', 'draft', strip), c = d.canvas = el('canvas', '', k), s = el('span', '', k);
    const y = d.end.slice(0, 4), same = P.drafts[i - 1] && day(P.drafts[i - 1].end) === day(d.end);
    s.textContent = same ? hm(d.end) : day(d.end);
    if (y !== prev) el('b', '', s).textContent = ' ' + y;
    prev = y;
    k.setAttribute('aria-label', `Draft of ${day(d.end)} ${y}${same ? ' ' + hm(d.end) : ''}: ${P.title}`);
    d.pic = new Image(); d.pic.onload = () => paintOne(P, i); d.pic.src = `maps/${P.slug}-${i + 1}.webp`;
    k.onclick = e => {
      // a click on a marked page of the open draft slides to it
      const b = c.getBoundingClientRect(), n = e.detail ? Math.floor((e.clientX - b.left) / (PW + PG)) + COLS * Math.floor((e.clientY - b.top) / (PH + PG)) : -1;
      const j = e.detail && e.clientY < b.bottom ? d.pages.findIndex(p => p.n - 1 === n) : -1;
      if (P === paper && i === di && j >= 0 && !pending) return bring(j, true);
      aim = isPlaying ? -1 : j >= 0 ? n : -1; load(P, i, isPlaying ? 0 : 'end', isPlaying);
    };
  });
}
/* The pages of a draft in small, with the marks made by then: pen in red, highlighter in its own colour */
function paint(P, d, upto) {
  const n = P.last, dpr = Math.min(3, Math.max(2, devicePixelRatio || 1)), rows = Math.ceil(n / COLS);
  const w = Math.min(n, COLS) * (PW + PG) - PG, hgt = rows * (PH + PG) - PG, c = d.canvas, g = c.getContext('2d');
  if (c.width !== w * dpr) { c.width = w * dpr; c.height = hgt * dpr; c.style.width = w + 'px'; c.style.height = hgt + 'px'; }
  const dark = document.documentElement.dataset.theme === 'dark', shown = new Set(P === paper && d === draft ? inView() : []);
  const at = i => [i % COLS * (PW + PG), (i / COLS | 0) * (PH + PG)];
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hgt);
  for (let i = 0; i < Math.min(n, d.count); i++) {
    const [X, Y] = at(i);
    g.fillStyle = '#fffefb'; g.fillRect(X, Y, PW, PH);
    if (d.pic.complete && d.pic.naturalWidth) g.drawImage(d.pic, i % COLS * 54, (i / COLS | 0) * 75, 54, 75, X, Y, PW, PH);
  }
  for (const [t, i, k, ...r] of d.map) {
    if (t > upto) break;
    const [X, Y] = at(i);
    g.save(); g.beginPath(); g.rect(X, Y, PW, PH); g.clip();
    for (let j = 0; j < r.length; j += 4) {
      const x = X + r[j] * PW, y = Y + r[j + 1] * PH, rw = r[j + 2] * PW, rh = r[j + 3] * PH;
      if (k) { g.globalCompositeOperation = 'multiply'; g.fillStyle = k; g.fillRect(x, y - .1, Math.max(.8, rw), Math.max(.7, rh + .2)); }
      else { // a note: lines of writing
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#d0161c'; g.globalAlpha = .82;
        for (let l = 0; l < Math.max(1, rh); l += 1.15) g.fillRect(x, y + l, Math.max(1.2, rw * (l + 1.15 >= rh && rh > 1.2 ? .6 : 1)), .62);
        g.globalAlpha = 1;
      }
    }
    g.restore();
  }
  for (let i = 0; i < Math.min(n, d.count); i++) {
    const [X, Y] = at(i);
    if (dark) { g.fillStyle = '#00000026'; g.fillRect(X, Y, PW, PH); }
    g.lineWidth = .5; g.strokeStyle = shown.has(i) ? (dark ? '#fff' : '#0009') : (dark ? '#0000' : '#0003');
    g.strokeRect(X + .25, Y + .25, PW - .5, PH - .5);
  }
}
const ALL = '9999', NONE = '';
let allLit = false, aim = -1;
const paintOne = (P, i) => paint(P, P.drafts[i], allLit || P !== paper || i < di ? ALL : i > di ? NONE : cur >= N ? ALL : cur > 0 ? steps[cur - 1].m.t : NONE);
function paintAll() {
  allLit = !paper || (cur >= N && !isPlaying && !held);
  for (const P of DATA) P.drafts.forEach((d, i) => {
    paintOne(P, i);
    const on = P === paper && i === di;
    d.block.classList.toggle('on', on);
    on ? d.block.setAttribute('aria-current', 'true') : d.block.removeAttribute('aria-current');
  });
}
new MutationObserver(paintAll).observe(document.documentElement, { attributeFilter: ['data-theme'] });

/* The draft on the stage */
let paper = null, di = 0, draft, steps = [], sheets = [], N = 0, busy = 0;
let cur = -1, page = null, hover = null, timer = 0, pace = 500;

function build(d) {
  // A step is a mark with words; a wordless mark belongs to the nearest step, on its page if there is one
  const { pages, marks } = d;
  steps = marks.filter(m => m.note).map(m => ({ m, parts: [m] }));
  if (!steps.length) steps = marks.slice(0, 1).map(m => ({ m, parts: [m] }));
  for (const m of marks) if (!m.note) {
    const t = Date.parse(m.t), pool = steps.filter(s => s.m.p === m.p), after = m.kind !== 'Ink' && pool.find(s => Date.parse(s.m.t) >= t);
    const s = after || pool.toSorted((a, b) => Math.abs(Date.parse(a.m.t) - t) - Math.abs(Date.parse(b.m.t) - t))[0];
    s ? s.parts.includes(m) || s.parts.push(m) : steps.push({ m, parts: [m] });   // a page without a word
  }
  steps.sort((a, b) => a.m.t < b.m.t ? -1 : a.m.t > b.m.t ? 1 : 0);
  N = steps.length;
  world.replaceChildren();
  sheets = pages.map((p, i) => {
    const sheet = el('div', 'sheet', world);
    sheet.style.cssText = `left:${i * (SHEET + GAP)}px;width:${SHEET}px;height:${TALL}px`;
    const b = el('div', 'body', sheet), hls = el('div', '', b);
    const img = el('img', 'text', b); img.src = p.src; img.decoding = 'async'; img.alt = `Page ${p.n} of the draft`;
    const ink = svgEl('svg', 'ink', b);
    ink.setAttribute('viewBox', `0 0 ${SHEET} ${TALL}`); ink.style.height = TALL + 'px';
    sheet.onclick = () => look(i);
    sheet.onfocus = () => { if (sheet.matches(':focus-visible') && !isPlaying) bring(i); };
    sheet.tabIndex = 0; sheet.setAttribute('role', 'button'); sheet.setAttribute('aria-label', `Page ${p.n}`);
    sheet.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); look(i); } };
    return { p, sheet, hls, ink, notes: [], load: { l: 0, r: 0 }, x: i * (SHEET + GAP) };
  });
  steps.forEach((s, i) => {
    s.i = i; s.els = [];
    for (const m of s.parts) {
      const sh = sheets[m.p];
      m.rects.forEach((r, k) => {
        const h = el('div', m.kind === 'Highlight' ? 'hl' : 'hl rule', sh.hls);
        const [y, hh] = m.kind === 'Highlight' ? [r[1], r[3]] : [r[1] + r[3] * (m.kind === 'StrikeOut' ? .5 : .95), 1.3];
        h.style.cssText = `left:${r[0]}px;top:${y}px;width:${r[2]}px;height:${hh}px;--d:${k * .07}s` + (`;background:${m.color}`);
        s.els.push(h);
      });
      m.strokes.forEach((pts, k) => {
        const p = svgEl('path', 'stroke', sh.ink); p.setAttribute('pathLength', 1);
        p.setAttribute('d', 'M' + pts.map(q => `${q[0] + BODY} ${q[1]}`).join('L'));
        p.style.cssText = `--d:${.2 + k * .25}s;--c:${m.color};stroke-width:${m.w || 1.5}`; s.els.push(p);
      });
    }
    const sh = sheets[s.m.p], [x, y, w, h] = s.m.at, len = s.m.note.length;
    s.cy = Math.max(6, Math.min(TALL - 6, y + h / 2));
    if (!len) return;
    // a passage across the whole page may take either margin: the emptier one
    const wide = w > 260;
    s.left = s.m.side ? s.m.side === 'l' : wide ? sh.load.l <= sh.load.r : x + w / 2 < 240;
    sh.load[s.left ? 'l' : 'r'] += len + 12;
    const n = s.note = el('p', 'ri-note', sh.hls.parentNode.parentNode);
    s.size = len <= 8 ? 25 : len <= 18 ? 21 : len <= 40 ? 17 : len <= 90 ? 14.5 : len <= 170 ? 13 : 12;
    n.style.cssText = `font-size:${s.size}px;${s.left ? `left:${SIDE}px` : `left:${SHEET - SIDE - NOTE}px`};--r:${[-.9, .5, -.4, .7, -.6][i % 5]}deg`;
    // written in pieces so that the note is not faded in
    const c = [...s.m.note], step = Math.ceil(c.length / 60);
    for (let k = 0; k < c.length; k += step) { const e = el('i', '', n); e.textContent = c.slice(k, k + step).join(''); e.style.setProperty('--w', (.15 + k * Math.min(.03, 1 / len)).toFixed(3) + 's'); }
    n.lang = 'zh';
    n.onpointerenter = () => { hover = s; caption(); };
    n.onclick = e => { if (phone() || e.pointerType === 'touch') { e.stopPropagation(); hover = s; caption(); } };
    n.onpointerleave = e => { if (e.pointerType === 'touch') return; hover = null; caption(); };
    sh.notes.push(s); s.els.push(n);
  });
  timeline(marks);
  pace = Math.min(900, Math.max(150, 13000 / N));
  cur = -1; hover = null;
}

/* Margins: every note as near its passage as the others allow */
function layout() {
  // the theme switch animates every property, font size too: measure without it
  world.classList.add('sizing');
  for (const sh of sheets) for (const side of [true, false]) {
    const col = sh.notes.filter(s => s.left === side).sort((a, b) => a.cy - b.cy);
    if (!col.length) continue;
    const size = k => col.forEach(s => { s.note.style.fontSize = Math.max(7.5, s.size * k) + 'px'; });
    const hs = () => col.map(s => s.note.offsetHeight);
    let gap = 11, scale = 1; const room = TALL - 32;
    const total = () => hs().reduce((a, b) => a + b, 0) + gap * (col.length - 1);
    while (total() > room && scale > .3) { scale -= .05; gap = col.length > 22 ? 3 : 7; size(scale); }
    // still too much: shorten the longest; the caption has them whole
    if (total() > room) {
      const all = hs(); let lo = 9, hi = Math.max(...all);
      const free = room - gap * (col.length - 1);
      while (hi - lo > 1) { const c = (lo + hi) / 2; all.reduce((a, h) => a + Math.min(h, c), 0) > free ? hi = c : lo = c; }
      col.forEach((s, i) => { if (all[i] > lo) {
        s.note.classList.add('cut');
        s.note.style.webkitLineClamp = Math.max(1, Math.floor(lo / (parseFloat(s.note.style.fontSize) * 1.28)));
      } });
    }
    let y = 16;
    for (const s of col) { s.h = s.note.offsetHeight; s.y = Math.max(y, s.cy - s.h / 2); y = s.y + s.h + gap; }
    y = TALL - 16;
    for (const s of col.toReversed()) { s.y = Math.min(s.y, y - s.h); y = s.y - gap; }
    for (const s of col) {
      s.note.style.top = s.y + 'px';
      const nx = side ? SIDE + NOTE + 4 : SHEET - SIDE - NOTE - 4, tx = BODY + (side ? 8 : 470);
      const ny = s.y + s.h / 2, mx = (nx + tx) / 2;
      const p = svgEl('path', 'lead', sh.ink); p.setAttribute('pathLength', 1);
      p.setAttribute('d', `M${nx} ${ny}C${mx} ${ny} ${mx} ${s.cy} ${tx} ${s.cy}`);
      p.style.setProperty('--d', '.1s'); s.els.push(p);
    }
  }
}

/* Timeline of the draft: sittings to scale, the hours between them folded */
let head;
function timeline(marks) {
  line.replaceChildren();
  const sits = [];
  for (const m of marks) {
    const t = Date.parse(m.t), last = sits.at(-1);
    if (last && t - last.b < 40 * 6e4) last.b = t, last.ms.push(m); else sits.push({ a: t, b: t, ms: [m] });
  }
  const G = Math.min(3.4, 40 / sits.length), free = 100 - G * (sits.length - 1), w = s => Math.max(s.b - s.a, 14 * 6e4);
  const sum = sits.reduce((a, s) => a + w(s), 0); let x = 0, prev = '';
  for (const s of sits) {
    const W = free * w(s) / sum;
    const base = el('div', 's', line); base.style.cssText = `left:${x}%;width:${W}%`;
    const d = day(s.ms[0].t), l = el('span', 'l' + (d !== prev ? ' k' : ''), line);
    l.style.left = x + '%'; l.textContent = (d !== prev ? d + ' ' : '') + hm(s.ms[0].t); prev = d;
    for (const m of s.ms) {
      m.x = x + W * (s.b > s.a ? (Date.parse(m.t) - s.a) / (s.b - s.a) : 0);
      m.tick = el('div', 't' + (m.note ? ' n' : ''), line);
      m.tick.style.cssText = `left:${m.x}%;height:${m.note ? 5 + Math.min(27, Math.sqrt(m.note.length) * 1.7) : 3}px`;
    }
    x += W + G;
  }
  head = el('div', '', line); head.id = 'head';
  line.setAttribute('aria-valuemax', N);
}
function labels() {
  let right = -1; const end = line.getBoundingClientRect().right + 12;
  for (const l of line.querySelectorAll('.l')) {
    const r = l.getBoundingClientRect(), hit = r.left < right + 8 || r.right > end;
    l.style.visibility = hit ? 'hidden' : ''; if (!hit && r.width) right = r.right;
  }
}

/* The desk follows the hour of the mark */
const sky = [[9, '#d5dde0'], [14, '#dedcd5'], [16.5, '#ded2c0'], [17.5, '#cfae8e'], [19.8, '#3a3f52'], [21, '#232838'], [23, '#161923']];
function desk(h) {
  let k = sky.findIndex(s => s[0] >= h); if (k < 1) k = k ? sky.length - 1 : 1;
  const [a, b] = [sky[k - 1], sky[k]], f = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])));
  return `color-mix(in oklab,${a[1]},${b[1]} ${f * 100}%)`;
}

/* Put a draft on the stage */
const pics = d => Promise.all(d.pages.map(p => { const i = new Image(); i.src = p.src; return i.decode().catch(() => {}); }));
async function load(P, i, k, run, back) {
  const job = ++busy, d = P.drafts[i], moved = P !== paper, anchor = P.row;
  folded?.();
  halt(); pending = true; peek = held = false; hover = null; q('#panel').hidden = true; if (run) playing(true);
  stage.classList.remove('ready');
  await Promise.all([pics(d), calm ? 0 : new Promise(r => setTimeout(r, paper ? 260 : 0))]);
  if (job !== busy) return;
  pending = false; if (isPlaying !== !!run && (k === 0 || k === 'end')) k = isPlaying ? 0 : 'end';
  run = isPlaying;   // pause and play still count while the pages load
  q('#player').getAnimations().forEach(a => a.cancel()); q('#player').style.overflow = '';
  const from = paper, y = anchor.getBoundingClientRect().top, at = document.activeElement, lost = world.contains(at), kept = q('#player').contains(at) && !lost;
  if (moved) page = null; else if (page !== null) page = Math.min(page, d.pages.length - 1);
  if (moved) {
    for (const o of DATA) { o.row.classList.remove('open'); o.toggle.setAttribute('aria-expanded', false); } P.toggle.setAttribute('aria-expanded', true);
    P.row.classList.add('open'); P.row.append(q('#player'));
    if (kept) at.focus({ preventScroll: true });
  }
  paper = P; di = i; draft = d;
  build(d); if (lost) line.focus({ preventScroll: true }); const w = q('#was'); if (w.textContent !== d.was) { w.replaceChildren(); el('span', '', w).textContent = d.was; } q('#was').hidden = !P.drafts.some(d => d.was);
  layout(); stage.scrollLeft = left = 0; win = ''; fit();
  show(k === 'end' ? N : Math.min(k, N), true);
  if (back || (k && k !== 'end')) bring(steps[cur - 1].m.p);
  if (aim >= 0) { const j = d.pages.findIndex(p => p.n - 1 === aim); if (j >= 0) bring(j); aim = -1; }
  if (moved) {
    scrollBy({ top: anchor.getBoundingClientRect().top - y, behavior: 'instant' });
    const top = anchor.getBoundingClientRect().top;
    if ((started || location.hash) && (top < 60 || q('#bar').getBoundingClientRect().bottom > innerHeight))
      scrollTo({ top: scrollY + top - 70, behavior: calm ? 'instant' : 'smooth' });
  }
  const strip = P.row.querySelector('.strip');
  if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = d.block.offsetLeft - strip.offsetLeft - (strip.clientWidth - d.block.offsetWidth) / 2;
  stage.classList.add('ready');
  started = true;
  requestAnimationFrame(() => world.classList.remove('sizing'));
  if (P.drafts[i + 1]) pics(P.drafts[i + 1]);
  if (moved && opened && !from && !calm) {
    const p = q('#player'), h = p.offsetHeight; p.style.overflow = 'clip';
    p.animate([{ height: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { p.style.overflow = ''; };
  }
  opened = true;
  if (run) timer = setTimeout(next, 900);
}
let started = false, opened = false, pending = false;
let folded = null;
function fold() {
  busy++; pending = false; halt(); page = null; hover = null; peek = held = false;
  const row = paper.row, p = q('#player'), h = p.offsetHeight, done = folded = () => {
    folded = null; p.getAnimations().forEach(a => a.cancel());
    row.classList.remove('open'); body.append(p); p.style.overflow = '';
  };
  paper.toggle.setAttribute('aria-expanded', false); q('#panel').hidden = true; body.classList.remove('one');
  paper = null; paintAll();
  if (calm) return done();
  p.style.overflow = 'clip';
  p.animate([{ height: h + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { if (folded === done) done(); };
}

/* State of a draft: 0 clean pages, N every note written. The view never moves on its own. */
function show(k, jump) {
  const fwd = !jump && k === cur + 1 && !calm, s = steps[k - 1]; cur = k; if (!isPlaying) { hover = null; mark(null); }
  steps.forEach((t, i) => {
    const on = i < k;
    for (const e of t.els) { e.classList.toggle('on', on); e.classList.toggle('live', fwd && t === s); }
    t.note?.classList.toggle('now', t === s && k < N);
    for (const m of t.parts) m.tick.classList.toggle('on', on);
  });
  const at = s && k < N ? s.m.t : null;
  stage.style.setProperty('--desk', at ? desk(+at.slice(11, 13) + at.slice(14, 16) / 60) : 'var(--rest)');
  q('#clock').innerHTML = s ? `<b>${hm(s.m.t)}</b> ${day(s.m.t)}` : '';
  head.style.left = (s ? s.m.x : 0) + '%';
  line.setAttribute('aria-valuenow', k);
  if (!isPlaying) tell();
  q('#prev').setAttribute('aria-disabled', !k && !di); q('#next').setAttribute('aria-disabled', k === N && di === paper.drafts.length - 1);
  if (s && !jump && sheets[s.m.p]) bring(s.m.p, isPlaying);
  if (k < N) held = false;
  jump || k >= N || allLit ? paintAll() : paint(paper, draft, s ? s.m.t : NONE);
  caption();
}
/* The note pointed at or stepped to, in readable size beside its place */
const mark = s => steps.forEach(t => { for (const e of t.els) e.classList.toggle('hot', t === s); });
function caption() {
  const s = hover || (peek && !isPlaying ? steps[cur - 1] : null), p = q('#panel');
  mark(s); // on an opened page most notes can be read where they are
  p.hidden = !s?.note || (s.m.p === page && parseFloat(s.note.style.fontSize) * scale > 14 && !s.note.classList.contains('cut')); if (p.hidden) return;
  const t = s.m.note; p.style.left = 0; p.textContent = t;
  p.style.fontSize = t.length > 400 ? '15px' : t.length > 160 ? '17px' : '';
  p.style.maxWidth = `min(100%, ${t.length > 400 ? 620 : t.length > 160 ? 480 : 400}px)`;
  const W = q('#player').getBoundingClientRect(), n = s.note.getBoundingClientRect();
  const x = n.left + n.width / 2 - W.left - p.offsetWidth / 2;
  p.style.left = Math.max(0, Math.min(W.width - p.offsetWidth, x)) + 'px';
  // above the note where there is room, below it otherwise
  const up = n.top - p.offsetHeight - 8, low = n.bottom + 8;
  p.style.top = (up > 64 || n.top - 64 > innerHeight - n.bottom ? Math.max(64, up) : low) - W.top + 'px';
}
const say = () => { if (!pending && paper && !isPlaying) { peek = true; caption(); } };
function go(k) {
  if (pending) return;
  if (k < 0 && di) return load(paper, di - 1, 'end', false, true).then(say);
  if (k > N && di < paper.drafts.length - 1) return load(paper, di + 1, 1).then(say);
  show(Math.max(0, Math.min(N, k)));
}

/* All pages in one row; a click opens one page, another click goes back */
let scale = 1, pad = 0, win = '', left = 0;
function fit(glide) {
  if (!sheets.length || !stage.clientWidth) return;
  const W = stage.clientWidth, one = page !== null, small = phone(), n = sheets.length, used = sheets.at(-1).x + SHEET;
  const was = glide ? null : stage.scrollLeft / scale;
  pad = one || small ? 0 : 14;
  // three pages fill the desk; when there are more, the next one looks in from the side
  scale = one || small ? W / SHEET : (W - 2 * pad) / ((n > 3 ? 3.16 : 3) * SHEET + (n > 3 ? 3 : 2) * GAP);
  const x = one ? -sheets[page].x * scale : small ? 0 : Math.max(pad, (W - used * scale) / 2);
  if (one && stage.scrollLeft) {            // the zoom starts from where the row had been slid to
    stage.classList.remove('glide'); world.style.transform += '';
    const m = new DOMMatrix(getComputedStyle(world).transform); m.e -= stage.scrollLeft;
    stage.style.overflowX = 'clip'; stage.scrollLeft = 0; world.style.transform = m; world.offsetWidth;
  }
  if (!one && glide && left) {               // and the row comes back under it, where it was
    const m = new DOMMatrix(getComputedStyle(world).transform); m.e += left;
    stage.classList.remove('glide'); stage.style.overflowX = 'auto'; q('#end').hidden = false; stage.scrollLeft = left; world.style.transform = m; world.offsetWidth;
  }
  stage.classList.toggle('glide', !!glide && !calm);
  world.style.transform = `translate(${x}px,${pad}px) scale(${scale})`;
  world.style.width = used + 'px'; world.style.height = TALL + 'px';
  q('#end').style.left = used * scale + 2 * pad - 1 + 'px'; q('#end').hidden = one;
  stage.style.height = TALL * scale + 2 * pad + 'px';
  stage.style.overflowX = one ? 'clip' : 'auto';
  if (!one && was !== null) stage.scrollLeft = was * scale;
  body.classList.toggle('one', one);
  sheets.forEach((t, i) => { t.sheet.inert = one && i !== page; t.sheet.tabIndex = small ? -1 : 0; });
  labels(); caption(); slid();
}
/* The row slides by hand; when a page is needed it comes to the middle, and nothing moves while it is in view */
const spot = i => sheets[i].x * scale + (phone() ? 0 : pad);
function bring(i, smooth) {
  const W = stage.clientWidth, w = SHEET * scale, l = spot(i);
  if (page !== null) { const away = page !== i; if (away) { page = i; fit(); } return away; }
  if (l >= stage.scrollLeft - 2 && l + w <= stage.scrollLeft + W + 2) return false;
  stage.scrollTo({ left: l - (W - w) / 2, behavior: smooth && !calm ? 'smooth' : 'instant' });
  return true;
}
const inView = () => sheets.filter((t, i) => page !== null ? i === page : spot(i) + SHEET * scale * .5 > stage.scrollLeft && spot(i) + SHEET * scale * .5 < stage.scrollLeft + stage.clientWidth).map(t => t.p.n - 1);
function slid() {
  const v = inView().join(); q('#back').ariaDisabled = page !== null || stage.scrollLeft < 2;
  q('#more').ariaDisabled = page !== null || stage.scrollLeft > stage.scrollWidth - stage.clientWidth - 2;
  if (v !== win && paper) { win = v; paintOne(paper, di); }
}
// a hand on the row takes over from the pen
stage.addEventListener('wheel', e => { if (isPlaying && Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
stage.addEventListener('pointerdown', e => { if (isPlaying && e.pointerType !== 'mouse') stop(); });
const slide = d => stage.scrollBy({ left: d * (SHEET + GAP) * scale, behavior: calm ? 'instant' : 'smooth' });
q('#back').onclick = () => { stop(); slide(-1); }; q('#more').onclick = () => { stop(); slide(1); };
const look = i => {
  if (!paper || (phone() && page === null)) return;
  hover = null; peek = false; caption();
  if (page === null) left = stage.scrollLeft;
  const from = page; page = page === null ? i : null; fit(true);
  if (page === null) { stage.scrollLeft = left; if (from !== null) bring(from); slid(); }
  const y = (page === null ? paper.row : stage).getBoundingClientRect().top;
  if (y < 64 || page !== null) scrollBy({ top: y - 70, behavior: calm ? 'instant' : 'smooth' });
};

/* Controls */
let isPlaying = false, peek = false, held = false;
function playing(on) { if (on === isPlaying) return; isPlaying = on; body.classList.toggle('playing', on); q('#play').setAttribute('aria-label', on ? 'Pause' : 'Play'); }
function halt() { clearTimeout(timer); timer = 0; playing(false); }
function tell() {
  const s = steps[cur - 1];
  line.setAttribute('aria-valuetext', s ? `${day(s.m.t)} ${hm(s.m.t)}: ${s.m.note}` : 'Start');
}
function stop() { halt(); if (paper) { tell(); caption(); } }
function next() {
  // the pen waits for its page
  if (cur < N && bring(steps[cur].m.p, true) && !calm) { arrive(steps[cur].m.p, 0); return; }
  write();
}
function arrive(i, tries) {
  const l = spot(i) - stage.scrollLeft;
  const here = page !== null || (l > -4 && l + SHEET * scale < stage.clientWidth + 4);
  timer = here || tries > 24 ? setTimeout(write, 120) : setTimeout(arrive, 60, i, tries + 1);
}
function write() {
  if (cur < N) show(cur + 1);
  wait();
}
// after a note the next one, after the last the next draft or the end
function wait() {
  if (cur < N) { timer = setTimeout(next, pace); return; }
  held = di < paper.drafts.length - 1;
  timer = setTimeout(() => { if (held) load(paper, di + 1, 0, true); else { halt(); paintAll(); } }, 1700);
}
// from a finished draft play writes it again; paused between two drafts it goes on
function play() {
  if (!paper) return;
  if (pending) return playing(true);
  if (cur === N) return load(paper, held ? di + 1 : di, 0, true);
  peek = false; playing(true); caption(); timer = setTimeout(next, 300);
}
const step = k => {
  if (!paper) return;
  stop(); peek = true; held = false; go(k);
  const s = steps[cur - 1];
  if (s && page !== null && s.m.p !== page) { page = s.m.p; fit(); }
};
const unpeek = () => { if (hover || peek) { hover = null; peek = false; caption(); } };
q('#play').onclick = () => isPlaying ? stop() : play();
q('#prev').onclick = () => step(cur - 1);
q('#next').onclick = () => step(cur + 1);
function seek(e) {
  const r = line.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100;
  let best = 0; steps.forEach((s, i) => { if (Math.abs(s.m.x - x) < Math.abs(steps[best].m.x - x)) best = i; });
  step(x < -.4 ? 0 : best + 1);
}
line.onpointerdown = e => { if (e.button) return; line.setPointerCapture(e.pointerId); seek(e); };
line.onpointermove = e => { if (line.hasPointerCapture(e.pointerId)) seek(e); };
q('#player').addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey ) return;
  const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: N }[e.key];
  if (k !== undefined) { e.preventDefault(); step(k); }
  if (e.key === ' ' && e.target === line) { e.preventDefault(); q('#play').click(); }
});
addEventListener('pointerdown', e => { if (!e.target.closest('.ri-note, #bar')) unpeek(); });
stage.addEventListener('scroll', () => { if (paper) { caption(); slid(); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!q('#panel').hidden) unpeek(); else if (page !== null) look(); });

paintAll();
document.fonts.load('20px Hand', '论').catch(() => {}).then(() => {
  let w = 0;
  new ResizeObserver(() => { if (w !== stage.clientWidth) { w = stage.clientWidth; fit(); } }).observe(stage);
  // #paper/draft/note opens a moment, e.g. #blinded/1/40
  const visit = () => {
    const [slug, a, b] = location.hash.slice(1).split('/'), P = DATA.find(p => p.slug === slug) || DATA[0];
    const n = P.drafts.length, i = Math.min(n, Math.max(1, parseInt(a) || 1)) - 1, k = Math.max(0, parseInt(b) || 0);
    load(P, i, k || 'end');
  };
  addEventListener('hashchange', visit);
  if (!busy) visit();
});
