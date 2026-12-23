// Working With Me: the two ways to write hang from one nail, the second under the first, as the plates
// of a shop sign do. They are loose. A pointer that runs into them sets them swinging; they can be
// taken, carried and let go. Each cord is tied at both ends and stays so: it hangs slack when a plate
// is lifted, and when one is pulled it draws tight and gives a little, no more. A press still opens
// the link. Without this script, or with reduced motion, they hang still as the page draws them.
// Markup: _pages/join.md. Styles: _sass/_join.scss.
(() => {
  // --- the mechanics: two plates, four cords and a hand; nothing of the page in it -----------------
  const IN = 22; // a cord is tied this far in from a plate's end
  const TUCK = 3; // and this far behind its edge, so that its end is never seen
  const STEP = 1 / 480; // seconds
  const G = 2300; // px/s²: slower than the world's, so that the eye can follow
  const STIFF = 14500; // a cord gives a little under a hard pull
  const DULL = 400; // and is dead: it swallows a jolt and does not bounce
  const GRIP = 17 * G; // the most a hand pulls with: seventeen times a plate's weight
  const NEAR = 14; // px: how far behind the hand a plate is when half of that pull is on it
  const FIRM = 112; // a plate does not tremble in the hand
  const TWIST = 150000; // nor turn freely: fingers hold it
  const KEEL = 60000; // a plate rights itself: none comes to rest upside down
  const AIR = 1.3; // per second
  const HUSH = 3; // more of it for the last small swaying, which dies sooner
  const FAST = 1300; // px/s, no plate goes faster
  const SPIN = 9; // rad/s
  const WALL = 20000; // the window's edges hold them in
  const LAZY = 0.985; // how much of its sway a slack cord keeps from one step to the next

  function rig(w, h, drop, gap) {
    const inertia = (w * w + h * h) / 12;
    const reach = w / 2 - IN;
    const top = TUCK - h / 2;
    const plate = (y) => ({ hy: y, x: 0, y, a: 0, vx: 0, vy: 0, va: 0, fx: 0, fy: 0, fa: 0, c: 1, s: 0 });
    const first = plate(drop + h / 2);
    const second = plate(drop + h + gap + h / 2);
    const plates = [first, second];

    // a place on a plate, as the plate lies now, seen from its middle; and how fast that place moves
    const turn = (p, x, y) => [x * p.c - y * p.s, x * p.s + y * p.c];
    const speed = (p, r) => [p.vx - p.va * r[1], p.vy + p.va * r[0]];
    const push = (p, r, fx, fy) => {
      p.fx += fx;
      p.fy += fy;
      p.fa += r[0] * fy - r[1] * fx;
    };

    // from the nail (a is null) or a place on plate a to a place on plate b; `load` is what it carries at rest
    function cord(a, ax, ay, b, bx, by, load) {
      const y0 = a ? a.hy + ay : ay;
      const dx = bx - ax;
      const dy = b.hy + by - y0;
      const full = Math.hypot(dx, dy);
      const links = Math.max(2, Math.round(full / 12));
      return {
        a, ax, ay, b, bx, by,
        len: full - (load * full) / dy / STIFF, // its load stretches it to `full`: so all hangs where the page drew it
        dots: Array.from({ length: links + 1 }, (_, i) => {
          const x = ax + (dx * i) / links;
          const y = y0 + (dy * i) / links;
          return { x, y, px: x, py: y, hx: x, hy: y };
        }),
      };
    }
    // on each side one cord runs from the nail to the first plate and, behind it, on to the second: both
    // plates are held by their upper edge, so neither is ever pulled up from below and turned over
    const cords = [];
    for (const side of [-1, 1]) cords.push(cord(null, 0, 0, first, side * reach, top, G), cord(first, side * reach, top, second, side * reach, top, G / 2));

    // where its two ends are now, and how far apart
    function ends(k) {
      k.rb = turn(k.b, k.bx, k.by);
      k.x1 = k.b.x + k.rb[0];
      k.y1 = k.b.y + k.rb[1];
      k.ra = k.a ? turn(k.a, k.ax, k.ay) : [0, 0];
      k.x0 = k.a ? k.a.x + k.ra[0] : k.ax;
      k.y0 = k.a ? k.a.y + k.ra[1] : k.ay;
      k.far = Math.hypot(k.x1 - k.x0, k.y1 - k.y0);
      k.nx = (k.x1 - k.x0) / (k.far || 1);
      k.ny = (k.y1 - k.y0) / (k.far || 1);
    }
    cords.forEach(ends);

    // what is seen of a cord: drawn tight it is a straight line; slack, its links fall and sway, each as long as it was
    function sway(k) {
      ends(k);
      const dots = k.dots;
      const n = dots.length - 1;
      const tight = k.far >= k.len;
      dots.forEach((dot, i) => {
        if (tight || i === 0 || i === n) {
          const x = k.x0 + ((k.x1 - k.x0) * i) / n;
          const y = k.y0 + ((k.y1 - k.y0) * i) / n;
          dot.px = tight ? dot.x : x;
          dot.py = tight ? dot.y : y;
          dot.x = x;
          dot.y = y;
          return;
        }
        const vx = (dot.x - dot.px) * LAZY;
        const vy = (dot.y - dot.py) * LAZY;
        dot.px = dot.x;
        dot.py = dot.y;
        dot.x += vx;
        dot.y += vy + G * STEP * STEP;
      });
      if (tight) return;
      const link = k.len / n;
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < n; i++) {
          const a = dots[i];
          const b = dots[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const far = Math.hypot(dx, dy) || 1e-6;
          const off = (far - link) / far;
          const share = i === 0 ? 0 : i === n - 1 ? 1 : 0.5; // an end stays where it is tied
          a.x += dx * off * share;
          a.y += dy * off * share;
          b.x -= dx * off * (1 - share);
          b.y -= dy * off * (1 - share);
        }
      }
    }

    const world = {
      plates,
      cords,
      walls: [-1e9, 1e9],

      // hand: null, or { plate, lx, ly: the place it holds; tx, ty: where the pointer is; x, y: where the hand is }
      step(hand) {
        // what acts from outside: weight, a plate's own wish to hang level, the hand, the window's edges
        for (const p of plates) {
          p.fx = 0;
          p.fy = G;
          p.fa = -KEEL * p.a;
        }
        if (hand) {
          // the pointer comes in jumps, the hand goes smoothly
          const ease = 1 - Math.exp(-STEP / 0.008);
          const hx = hand.x + (hand.tx - hand.x) * ease;
          const hy = hand.y + (hand.ty - hand.y) * ease;
          const hvx = (hx - hand.x) / STEP;
          const hvy = (hy - hand.y) / STEP;
          hand.x = hx;
          hand.y = hy;
          const p = hand.plate;
          const r = turn(p, hand.lx, hand.ly);
          const ex = hx - p.x - r[0];
          const ey = hy - p.y - r[1];
          const [ux, uy] = speed(p, r);
          const soft = GRIP / (Math.hypot(ex, ey) + NEAR);
          let fx = soft * ex - FIRM * (ux - hvx);
          let fy = soft * ey - FIRM * (uy - hvy);
          const f = Math.hypot(fx, fy);
          if (f > GRIP) {
            // a hand has only so much pull: against a cord drawn tight the plate stays behind it
            fx *= GRIP / f;
            fy *= GRIP / f;
          }
          push(p, r, fx, fy);
          p.fa -= TWIST * p.a + 2 * Math.sqrt(TWIST * inertia) * p.va;
        }
        for (const p of plates) {
          for (const x of [-w / 2, w / 2]) {
            for (const y of [-h / 2, h / 2]) {
              const r = turn(p, x, y);
              const at = p.x + r[0];
              const over = at > world.walls[1] ? at - world.walls[1] : at < world.walls[0] ? at - world.walls[0] : 0;
              if (!over) continue;
              const f = -WALL * over - 100 * speed(p, r)[0];
              if (f * over < 0) push(p, r, f, 0); // a wall does not pull
            }
          }
          p.vx += p.fx * STEP;
          p.vy += p.fy * STEP;
          p.va += (p.fa / inertia) * STEP;
        }
        // the cords. A drawn one pulls its two ends together as a stiff, dead spring would; the pull is
        // worked out for the end of the step, which holds for any stiffness, and it never turns into a push
        for (const k of cords) {
          ends(k);
          k.pull = 0;
          k.lb = k.rb[0] * k.ny - k.rb[1] * k.nx;
          k.la = k.ra[0] * k.ny - k.ra[1] * k.nx;
          k.give = 1 + (k.lb * k.lb) / inertia + (k.a ? 1 + (k.la * k.la) / inertia : 0);
        }
        const soft = STEP * STEP * STIFF + STEP * DULL;
        for (let pass = 0; pass < 6; pass++) {
          for (const k of cords) {
            if (k.far <= k.len) continue; // slack
            const [ux, uy] = speed(k.b, k.rb);
            const [vx, vy] = k.a ? speed(k.a, k.ra) : [0, 0];
            const apart = (ux - vx) * k.nx + (uy - vy) * k.ny;
            const more = Math.max(-k.pull, (STEP * STIFF * (k.far - k.len) + soft * apart - k.pull) / (1 + soft * k.give));
            k.pull += more;
            k.b.vx -= more * k.nx;
            k.b.vy -= more * k.ny;
            k.b.va -= (k.lb * more) / inertia;
            if (!k.a) continue;
            k.a.vx += more * k.nx;
            k.a.vy += more * k.ny;
            k.a.va += (k.la * more) / inertia;
          }
        }
        for (const p of plates) {
          const pace = Math.hypot(p.vx, p.vy);
          const slow = Math.exp(-STEP * (AIR + HUSH / (1 + ((pace + 60 * Math.abs(p.va)) / 40) ** 2)));
          const cap = slow * Math.min(1, FAST / (pace || 1));
          p.vx *= cap;
          p.vy *= cap;
          p.va = Math.max(-SPIN, Math.min(SPIN, p.va * slow));
          p.x += p.vx * STEP;
          p.y += p.vy * STEP;
          p.a += p.va * STEP;
          if (p.a > Math.PI) p.a -= 2 * Math.PI;
          if (p.a < -Math.PI) p.a += 2 * Math.PI;
          p.c = Math.cos(p.a);
          p.s = Math.sin(p.a);
        }
        cords.forEach(sway);
      },

      // where the point (x, y) lies on a plate, from its middle, and whether that is on it
      place(p, x, y) {
        const dx = x - p.x;
        const dy = y - p.y;
        return [dx * p.c + dy * p.s, dy * p.c - dx * p.s];
      },
      on(p, x, y) {
        const [lx, ly] = world.place(p, x, y);
        return Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2;
      },

      // a knock at the point (x, y): that place of the plate takes up about this much speed
      knock(p, x, y, vx, vy) {
        const far = Math.hypot(vx, vy);
        if (!far) return;
        const lever = ((x - p.x) * vy - (y - p.y) * vx) / far;
        const j = far / (1 + (lever * lever) / inertia);
        p.vx += (j * vx) / far;
        p.vy += (j * vy) / far;
        p.va += (lever * j) / inertia;
      },

      // all of it as the page drew it
      home() {
        for (const p of plates) Object.assign(p, { x: 0, y: p.hy, a: 0, vx: 0, vy: 0, va: 0, c: 1, s: 0 });
        for (const k of cords) for (const dot of k.dots) Object.assign(dot, { x: dot.hx, y: dot.hy, px: dot.hx, py: dot.hy });
      },
      still() {
        return plates.every((p) => Math.hypot(p.x, p.y - p.hy) < 0.25 && Math.abs(p.a) < 0.003 && Math.hypot(p.vx, p.vy) < 5 && Math.abs(p.va) < 0.05);
      },
    };
    return world;
  }

  // --- the page ------------------------------------------------------------------------------------
  const stage = document.querySelector(".wm-ways");
  const svg = stage && stage.querySelector(".wm-cords");
  const links = svg ? [...stage.querySelectorAll(".wm-way")] : [];
  const lines = svg ? [...svg.querySelectorAll("path")] : [];
  if (links.length !== 2 || lines.length !== 4) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const DIP = 7; // px: a pressed plate is pushed as if the pointer had gone this far down; it gives about 2px
  const THROW = 620; // px/s: a plate leaves the hand no faster
  let world = null;
  let hand = null;
  let raf = 0;
  let last = 0;
  let spare = 0;
  let quiet = 0;
  let stirred = 0;
  let shy = 0;
  let seen = null;

  // the nail is where the drawing of the cords begins: everything is counted from it
  const where = (event) => {
    const pin = svg.getBoundingClientRect();
    return [event.clientX - pin.left, event.clientY - pin.top];
  };

  function curve(dots) {
    const end = dots.length - 1;
    let d = `M${dots[0].x.toFixed(1)} ${dots[0].y.toFixed(1)}`;
    for (let i = 1; i < end; i++) {
      const to = i === end - 1 ? dots[end] : { x: (dots[i].x + dots[i + 1].x) / 2, y: (dots[i].y + dots[i + 1].y) / 2 };
      d += `Q${dots[i].x.toFixed(1)} ${dots[i].y.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
    }
    return d;
  }

  function draw(flat) {
    world.plates.forEach((p, i) => {
      links[i].style.transform = flat ? "" : `translate(${p.x.toFixed(2)}px, ${(p.y - p.hy).toFixed(2)}px) rotate(${p.a.toFixed(4)}rad)`;
    });
    world.cords.forEach((k, i) => lines[i].setAttribute("d", curve(k.dots)));
  }

  // back exactly where the page drew them, and nothing runs
  function settle() {
    cancelAnimationFrame(raf);
    raf = 0;
    world.home();
    draw(true);
    stage.classList.remove("is-moving");
  }

  function frame(now) {
    spare += Math.min(0.034, Math.max(0, now - last) / 1000);
    last = now;
    for (; spare >= STEP; spare -= STEP) world.step(hand);
    quiet = !hand && world.still() ? quiet + 1 : 0;
    if (quiet > 10 || (!hand && now - stirred > 15000)) return settle();
    draw();
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (!world || calm.matches) return false;
    stirred = performance.now();
    quiet = 0;
    if (!raf) {
      last = stirred;
      spare = 0;
      stage.classList.add("is-moving");
      raf = requestAnimationFrame(frame);
    }
    return true;
  }

  function drop(pressed) {
    const { el, id, moved, plate } = hand;
    hand = null;
    el.classList.remove("is-held");
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    if (moved && pressed) shy = performance.now() + 400; // it was carried, not pressed: the click that follows opens nothing
    const pace = Math.hypot(plate.vx, plate.vy);
    if (pace > THROW) {
      plate.vx *= THROW / pace;
      plate.vy *= THROW / pace;
    }
    wake();
  }

  // the edges of the window, counted from the nail: the plates do not swing out of the page
  function fence() {
    const pin = svg.getBoundingClientRect();
    world.walls = [4 - pin.left, document.documentElement.clientWidth - 4 - pin.left];
  }

  function measure() {
    if (hand) drop();
    if (world) settle(); // nothing is turned while it is measured
    const pin = svg.getBoundingClientRect();
    const [one, two] = links.map((el) => el.getBoundingClientRect());
    if (!one.width) return (world = null);
    world = rig(one.width, one.height, one.top - pin.top, two.top - one.bottom);
    fence();
  }

  links.forEach((el, i) => {
    el.draggable = false;
    el.addEventListener("pointerdown", (event) => {
      if (hand || event.button || !event.isPrimary || !wake()) return;
      shy = 0;
      const [x, y] = where(event);
      const plate = world.plates[i];
      const [lx, ly] = world.place(plate, x, y);
      hand = { plate, el, id: event.pointerId, lx, ly, x, y, tx: x, ty: y + DIP, from: [event.clientX, event.clientY], moved: false };
      el.setPointerCapture(event.pointerId);
    });
    el.addEventListener("pointermove", (event) => {
      if (!hand || hand.id !== event.pointerId) return;
      if (event.pointerType === "mouse" && !event.buttons) return drop(); // the button came up where the page did not see it
      // a finger moves a little even when it only taps
      if (!hand.moved && Math.hypot(event.clientX - hand.from[0], event.clientY - hand.from[1]) > (event.pointerType === "mouse" ? 4 : 10)) {
        hand.moved = true;
        el.classList.add("is-held");
      }
      [hand.tx, hand.ty] = where(event);
      if (!hand.moved) hand.ty += DIP;
      wake();
    });
    el.addEventListener("pointerup", (event) => hand && hand.id === event.pointerId && drop(true));
    for (const type of ["pointercancel", "lostpointercapture"]) el.addEventListener(type, (event) => hand && hand.id === event.pointerId && drop());
    el.addEventListener("contextmenu", () => hand && drop());
    el.addEventListener("click", (event) => {
      if (performance.now() > shy) return;
      shy = 0;
      event.preventDefault();
      event.stopPropagation();
    });
  });
  addEventListener("blur", () => hand && drop());

  // a pointer that runs into a plate knocks it; one that comes slowly, to press it, hardly does
  (stage.closest(".wm-sheet") || stage).addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || hand || !world || calm.matches) return (seen = null);
      const [x, y] = where(event);
      const now = event.timeStamp;
      const ms = seen ? now - seen[2] : 0;
      const vx = ms > 0 && ms < 60 ? ((x - seen[0]) / ms) * 1000 : 0;
      const vy = ms > 0 && ms < 60 ? ((y - seen[1]) / ms) * 1000 : 0;
      const pace = Math.hypot(vx, vy);
      for (const plate of world.plates) {
        const under = world.on(plate, x, y);
        if (under && !plate.under && pace > 180 && wake()) {
          const share = Math.min(0.3 * pace, 520) / pace;
          world.knock(plate, x, y, vx * share, Math.max(-240, vy * share)); // never thrown up over the other plate
        }
        plate.under = under;
      }
      seen = [x, y, now];
    },
    { passive: true }
  );

  calm.addEventListener("change", () => {
    stage.classList.toggle("is-live", !calm.matches);
    if (!calm.matches || !world) return;
    if (hand) drop();
    settle();
  });
  stage.classList.toggle("is-live", !calm.matches);
  new ResizeObserver(measure).observe(stage);
  addEventListener("resize", () => world && fence());
  // a breath of air when they first come into view
  new IntersectionObserver(
    (entries, watch) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watch.disconnect();
      setTimeout(() => {
        if (hand || raf || !wake()) return;
        const [first, second] = world.plates;
        world.knock(first, first.x, first.y, 120, 0);
        world.knock(second, second.x, second.y + 12, -75, 0);
      }, 400);
    },
    { threshold: 0.9 }
  ).observe(stage);
})();
