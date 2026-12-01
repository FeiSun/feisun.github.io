/* A folded booklet standing on a desk: a cover and a few leaves, hinged edge to edge.
   Every face is turned left or right by `turn` and seen from a little above and to the side. */
function Booklet(host, { color, title, venue, count, leaves }) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, RAD = Math.PI / 180;
  const YAW = 15 * RAD, TILT = 19 * RAD, REST = 61, OPEN = 55.500, RATIO = .707;
  host.classList.add('bk'); host.style.setProperty('--cloth', color);
  const mk = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; parent.append(e); if (text) e.textContent = text; return e; };
  const cover = mk('span', 'bk-part bk-cover', host), face = mk('span', 'bk-face', cover);
  mk('span', 'bk-venue', face, venue); mk('span', 'bk-title', face, title); mk('span', 'bk-count', face, count);
  const parts = [cover, ...leaves.map(src => {
    const e = mk('span', 'bk-part bk-leaf', host); const m = mk('img', '', e);
    m.loading = 'lazy'; m.decoding = 'async'; m.alt = ''; m.draggable = false; m.src = src; return e;
  })];
  parts.forEach((e, k) => { mk('span', 'bk-shade', e); e.classList.add(k % 2 ? 'bk-in' : 'bk-out'); });
  let W = 0, H = 0, w = 0, turn = REST, to = REST, raf = 0;
  const faces = t => parts.map((e, k) => { const a = YAW + (k % 2 ? 1 : -1) * t * RAD; return [w * Math.cos(a), -w * Math.sin(a) * Math.sin(TILT)]; });
  const box = t => { let y = 0, lo = 0, hi = 0, x = 0; for (const [dx, dy] of faces(t)) { x += dx; y += dy; lo = Math.min(lo, y); hi = Math.max(hi, y); } return { x, lo, hi }; };
  function draw() {
    let x = 0, y = -box(turn).lo + top(turn); const tall = Math.cos(TILT);
    faces(turn).forEach(([dx, dy], k) => { parts[k].style.transform = `matrix(${dx / w},${dy / w},0,${tall},${x},${y})`; x += dx; y += dy; });
  }
  // the booklet keeps its foot on the same line while it opens
  let room = 0; const top = t => { const b = box(t); return room - (b.hi - b.lo); };
  function step() { raf = 0; turn += (to - turn) * .15; if (Math.abs(to - turn) < .05) turn = to; draw(); if (turn !== to) raf = requestAnimationFrame(step); }
  function go() { if (!W) return; if (calm) { turn = to; draw(); } else raf ||= requestAnimationFrame(step); }
  function fit() {
    W = host.clientWidth; if (!W) return;
    w = W / [1, -1, 1, -1, 1, -1].reduce((a, v) => a + Math.cos(YAW - v * OPEN * RAD), 0); H = w / RATIO;
    const b = [box(REST), box(OPEN)]; room = Math.max(...b.map(v => v.hi - v.lo));
    host.style.setProperty('--w', w + 'px'); host.style.height = Math.ceil(H * Math.cos(TILT) + room) + 'px';
    parts.forEach(e => { e.style.width = w + .4 + 'px'; e.style.height = H + 'px'; });
    draw();
  }
  new ResizeObserver(() => { if (host.clientWidth !== W) fit(); }).observe(host); fit();
  return { open(v) { to = v ? OPEN : REST; go(); } };
}
