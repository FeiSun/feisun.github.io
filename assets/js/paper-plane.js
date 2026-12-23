// Back to top: a small sheet of paper folds itself into a dart and waits, nose up. Pressed, it flies
// to the top and the page goes with it. Styles: _sass/_paper_plane.scss.
(() => {
  const WIDE = 26; // the sheet
  const TALL = 34;
  const MIDDLE = WIDE / 2;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const swing = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const mirror = ([x, y]) => [WIDE - x, y];

  const button = document.createElement("button");
  button.type = "button";
  button.id = "back-to-top";
  button.ariaLabel = "Back to top";
  button.innerHTML = `<svg viewBox="-20 -14 66 66" width="66" height="66" aria-hidden="true">
    <polygon class="sheet"/><path class="print" d="M5 8H21M5 13H21M5 18H21M5 23H21M5 28H14"/>
    <polygon class="left"/><polygon class="right"/><polygon class="keel"/></svg>`;
  document.body.append(button);
  const part = (name) => button.querySelector("." + name);
  const [sheet, print, left, right, keel] = ["sheet", "print", "left", "right", "keel"].map(part);
  const shape = (polygon, points) => polygon.setAttribute("points", points.map((point) => point.map((v) => v.toFixed(2)).join(",")).join(" "));

  // 0 a flat sheet, 1 its corners folded in, 2 folded again to the middle, 3 wings out and ready to go
  function fold(f) {
    const nose = [MIDDLE, 0];
    const edge = [0, 13];
    if (f <= 1) {
      const corner = between([0, 0], [MIDDLE, 13], swing(clamp(f)));
      shape(
        sheet,
        f < 0.02
          ? [
              [0, 0],
              [WIDE, 0],
              [WIDE, TALL],
              [0, TALL],
            ]
          : [nose, mirror(edge), [WIDE, TALL], [0, TALL], edge]
      );
      shape(left, [nose, edge, corner]);
      shape(right, [nose, edge, corner].map(mirror));
      shape(keel, []);
    } else if (f <= 2) {
      const low = [0, 31.4];
      const inner = between(edge, [MIDDLE, 18.4], swing(f - 1));
      shape(sheet, [nose, mirror(low), [WIDE, TALL], [0, TALL], low]);
      shape(left, [nose, low, inner]);
      shape(right, [nose, low, inner].map(mirror));
      shape(keel, []);
    } else {
      const t = swing(clamp(f - 2));
      const tail = between([0, TALL], [MIDDLE - 14.5, TALL - 3], t);
      const inner = between([MIDDLE, TALL], [MIDDLE - 3.2, TALL], t);
      const notch = between([MIDDLE, TALL], [MIDDLE, TALL - 5.5], t);
      shape(sheet, [nose, mirror(tail), mirror(inner), notch, inner, tail]);
      shape(left, [nose, tail, inner]);
      shape(right, [nose, tail, inner].map(mirror));
      shape(keel, [nose, inner, notch, mirror(inner)]);
    }
    print.style.opacity = 1 - clamp(f * 1.6);
    button.style.setProperty("--shade", clamp(f / 2.4));
  }

  const play = (ms, step) =>
    new Promise((done) => {
      const start = performance.now();
      (function frame(now) {
        const t = clamp((now - start) / ms);
        step(t);
        if (t < 1) requestAnimationFrame(frame);
        else done();
      })(start);
    });

  let shown = false;
  let flying = false;
  let turn = 0;
  function sync() {
    if (flying || scrollY > 1 === shown) return;
    shown = !shown;
    button.classList.toggle("is-up", shown);
    const mine = ++turn;
    if (!shown) return;
    if (calm.matches) fold(3);
    else play(440, (t) => mine === turn && fold(3 * t));
  }
  fold(0);
  addEventListener("scroll", sync, { passive: true });
  sync();

  button.addEventListener("click", async () => {
    if (flying) return;
    if (calm.matches) return scrollTo({ top: 0, behavior: "instant" });
    flying = true;
    turn++;
    fold(3);
    button.classList.add("is-flying");
    const box = button.getBoundingClientRect();
    const from = scrollY;
    const way = box.top + 80;
    const trail = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    trail.setAttribute("class", "plane-trail");
    trail.innerHTML = "<path/>";
    document.body.append(trail);
    // the reader's own hand on the page goes first
    let leads = true;
    const watch = new AbortController();
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) =>
      addEventListener(type, () => (leads = false), { passive: true, signal: watch.signal })
    );
    let points = [];
    let last = [0, 1];
    await play(Math.min(680, 480 + from * 0.05), (t) => {
      const x = -Math.sin(t * Math.PI * 1.5) * 34 * Math.sqrt(t) - t ** 1.6 * 24;
      const y = -(t ** 1.6) * way;
      const lean = Math.max(-30, Math.min(30, (Math.atan2(x - last[0], last[1] - y) * 180) / Math.PI)) * Math.min(1, t * 8); // it leaves straight
      last = [x, y];
      button.style.transform = `translate(${x}px, ${y}px) rotate(${lean}deg) scaleX(${1 - Math.abs(lean) / 130})`;
      if (leads) scrollTo({ top: from * (1 - t) ** 3, behavior: "instant" });
      points.push([box.left + 22 + x, box.top + 33 + y, t]);
      points = points.filter((point) => t - point[2] < 0.42);
      trail.firstChild.setAttribute("d", "M" + points.map((point) => `${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join("L"));
      trail.style.opacity = 1 - clamp((t - 0.75) / 0.25);
    });
    watch.abort();
    trail.remove();
    button.classList.remove("is-up");
    button.style.transform = "";
    fold(0);
    shown = false;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        button.classList.remove("is-flying");
        flying = false;
        sync();
      })
    );
  });
})();
