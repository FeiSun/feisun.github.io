// The theme button lets a drop of ink fall on the page. It soaks the paper from there to the far
// corner and the night page stands right behind its edge; by day the ink is drawn back into the
// button. The page is swapped by a view transition; the ink itself is one fragment shader.
// theme.js calls themeInk(button, flip). It answers false where this cannot run (no view
// transitions or WebGL 2, or reduced motion), and theme.js then fades the colours instead.
(() => {
  // The edge is drawn by the shader and followed by the page (edge() below), so both use the same
  // noise, on whole numbers only: floats differ between the two.
  const FRAGMENT = `#version 300 es
precision highp float; precision highp int;
out vec4 color;
uniform vec2 drop, seed, dries; uniform float reach, scale, height, uneven; uniform vec3 wet, dry;
float hash(ivec2 i) { uvec2 q = uvec2(i + ivec2(seed)) * uvec2(1597334677u, 3812015801u); return float(((q.x ^ q.y) * 1597334677u) >> 8) / 16777216.; }
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + ivec2(1, 0)), f.x), mix(hash(i + ivec2(0, 1)), hash(i + ivec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float fibre(vec2 p, float angle) { float s = sin(angle), c = cos(angle); p = mat2(c, -s, s, c) * p; return noise(vec2(p.x * .045, p.y * .36)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / scale, d = p - drop; float r = length(d); vec2 u = d / max(r, 1.);
  float lobes = fbm(u * 2.1) - .5, soft = fbm(p * .0058) - .5, fine = fbm(p * .026 + (soft + .5) * 2.4) - .5;
  vec2 w = p + vec2(soft, fine) * 60.;
  float grain = fibre(w, .42) * .36 + fibre(w, -.95) * .34 + fibre(w, 1.75) * .3 - .5; // the fibres it creeps along
  float far = smoothstep(0., 170., r); // a drop is round before it runs
  float behind = reach - r - far * (lobes * min(r * .42, 190.) + soft * 170. + fine * 74.); // px inside the wet edge
  float ink = smoothstep(-22., 6., behind + grain * 40. * far) * (1. - smoothstep(dries.x, dries.y, behind + (soft * 150. + fine * 60.) * uneven));
  float damp = .16 * smoothstep(-64., -6., behind + grain * 46.) * far * (1. - smoothstep(-22., 6., behind + grain * 40. * far));
  float rim = smoothstep(46., 0., abs(behind - 10.));
  vec3 shade = mix(dry, wet, clamp(.55 * (1. - smoothstep(0., 240., behind)) + .45 * rim, 0., 1.));
  color = vec4(shade * ink + wet * damp, ink + damp);
}`;
  const VERTEX = `#version 300 es
in vec2 corner; void main() { gl_Position = vec4(corner, 0, 1); }`;

  // How far behind its edge the ink has dried (from, to, in px), and how unevenly.
  const toNight = () => (innerWidth < 576 ? [60, 108, 0.2] : [84, 158, 0.4]);
  const TO_DAY = [210, 370, 1];

  function painter(canvas, x, y, seed, [from, to, uneven]) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(program, name);
    const scale = Math.min(devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(at("scale"), scale);
    gl.uniform1f(at("height"), canvas.height);
    gl.uniform2f(at("drop"), x, y);
    gl.uniform2f(at("seed"), ...seed);
    gl.uniform2f(at("dries"), from, to);
    gl.uniform1f(at("uneven"), uneven);
    gl.uniform3f(at("dry"), 0x1d / 255, 0x1c / 255, 0x1a / 255); // the paper at night (_sass/_themes.scss)
    gl.uniform3f(at("wet"), 0x0d / 255, 0x0f / 255, 0x18 / 255);
    const reach = at("reach");
    return {
      draw(px) {
        gl.uniform1f(reach, px);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
    };
  }

  // The edge once more: how far the ink must have run to reach the point r px from the drop.
  function edge(ox, oy, seed) {
    const hash = (x, y) => (Math.imul(Math.imul(x + seed[0], 1597334677) ^ Math.imul(y + seed[1], -482951495), 1597334677) >>> 8) / 16777216;
    const ease = (f) => f * f * f * (f * (f * 6 - 15) + 10);
    const mix = (a, b, t) => a + (b - a) * t;
    const noise = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = ease(x - i);
      return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), ease(y - j));
    };
    const fbm = (x, y) => {
      let sum = 0;
      for (let a = 0.5; a > 0.02; a /= 2) {
        sum += a * noise(x, y);
        [x, y] = [1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y];
      }
      return sum;
    };
    return {
      lobes: (ux, uy) => fbm(ux * 2.1, uy * 2.1) - 0.5,
      at(ux, uy, r, lobes) {
        const x = ox + ux * r,
          y = oy + uy * r,
          soft = fbm(x * 0.0058, y * 0.0058),
          fine = fbm(x * 0.026 + soft * 2.4, y * 0.026 + soft * 2.4),
          t = Math.min(1, r / 170);
        return r + t * t * (3 - 2 * t) * (lobes * Math.min(r * 0.42, 190) + (soft - 0.5) * 170 + (fine - 0.5) * 74);
      },
    };
  }

  // To night the page is covered evenly: as much paper in every tenth of a second, with a soft start
  // and a soft end. Then the last of the ink dries.
  function pace(ox, oy, ink, ms) {
    const COLS = 26,
      ROWS = 18,
      STEPS = 40;
    const needed = [];
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const x = (innerWidth * (i + 0.5)) / COLS - ox,
          y = (innerHeight * (j + 0.5)) / ROWS - oy,
          r = Math.hypot(x, y) || 1;
        needed.push(ink.at(x / r, y / r, r, ink.lobes(x / r, y / r)));
      }
    needed.sort((a, b) => a - b);
    const all = needed.at(-1) + 30,
      rise = 0.3,
      fall = 0.16,
      v = 1 / (1 - rise / 2 - fall / 2);
    const covered = (t) => (t < rise ? (v * t * t) / (2 * rise) : t > 1 - fall ? 1 - (v * (1 - t) ** 2) / (2 * fall) : v * (t - rise / 2));
    let reach = Array.from({ length: STEPS + 1 }, (_, i) => {
      if (i === STEPS) return all;
      const c = covered(i / STEPS) * (needed.length - 1),
        j = Math.floor(c);
      return needed[j] + ((needed[j + 1] ?? all) - needed[j]) * (c - j);
    });
    reach[0] = 0;
    for (let k = 0; k < 6; k++) reach = reach.map((x, i) => (i && i < STEPS ? (reach[i - 1] + 2 * x + reach[i + 1]) / 4 : x));
    const speed = (reach[STEPS] - reach[STEPS - 6]) / 6, // px a step
      step = ms / STEPS,
      total = ms + ((toNight()[1] + 40) / speed) * step;
    return {
      ms: total,
      reach(t) {
        const x = (t * total) / step,
          i = Math.floor(x);
        return i >= STEPS ? all + (x - STEPS) * speed : reach[i] + (reach[i + 1] - reach[i]) * (x - i);
      },
    };
  }

  // The night page is cut out along the edge, a little inside the wet ink.
  function outline(ox, oy, ink) {
    const W = innerWidth,
      H = innerHeight,
      nx = Math.ceil(W / 24),
      ny = Math.ceil(H / 24);
    const side = (n, point) => Array.from({ length: n }, (_, i) => point(i / n));
    const rim = [
      ...side(nx, (t) => [t * W, 0]),
      ...side(ny, (t) => [W, t * H]),
      ...side(nx, (t) => [W - t * W, H]),
      ...side(ny, (t) => [0, H - t * H]),
    ];
    const rays = rim.map(([x, y]) => {
      const end = Math.hypot(x - ox, y - oy) || 1,
        ux = (x - ox) / end,
        uy = (y - oy) / end;
      return { ux, uy, end, r: 0, lobes: ink.lobes(ux, uy) };
    });
    return (reach) => {
      const points = rays.map((ray) => {
        while (ray.r < ray.end && ink.at(ray.ux, ray.uy, ray.r, ray.lobes) < reach) ray.r = Math.min(ray.end, ray.r + 6);
        return `${(ox + ray.ux * ray.r).toFixed(1)}px ${(oy + ray.uy * ray.r).toFixed(1)}px`;
      });
      return `polygon(${points.join(",")})`;
    };
  }

  const root = document.documentElement;
  const isNight = () => root.dataset.theme === "dark";
  let running = null;

  async function run(button, flip) {
    if (running) {
      running.skipTransition();
      await running.finished.catch(() => {});
    }
    const was = isNight(),
      box = button.getBoundingClientRect(),
      x = box.left + box.width / 2,
      y = box.top + box.height / 2,
      seed = [Math.floor(Math.random() * 4e4), Math.floor(Math.random() * 4e4)];
    const canvas = document.createElement("canvas");
    canvas.id = "theme-ink";
    let ink = null,
      clip = null;
    root.classList.add("is-inking");
    const transition = document.startViewTransition(() => {
      flip();
      root.classList.toggle("is-inking-day", !isNight());
      if (isNight() === was) return; // pressed again within the same moment, it may be back where it was
      ink = painter(canvas, x, y, seed, was ? TO_DAY : toNight());
      if (ink) document.body.append(canvas);
    });
    running = window.liveTransition = transition;
    const done = () => {
      if (running === transition) running = null;
      if (window.liveTransition === transition) window.liveTransition = null;
      clip?.cancel(); // left on <html>, it would cut the next transition as well
      canvas.remove();
      ink?.end();
      root.classList.remove("is-inking", "is-inking-day");
    };
    transition.finished.then(done, done);
    await transition.ready.catch(() => {});
    if (!ink) return transition.skipTransition();

    let ms, reach, cut;
    if (was) {
      const corners = [0, innerWidth].flatMap((cx) => [0, innerHeight].map((cy) => Math.hypot(cx - x, cy - y))),
        far = Math.max(...corners) + 200;
      ms = 640;
      reach = (t) => far * (1 - t) ** 1.55;
      cut = (px) => `circle(${Math.max(0, px - 118).toFixed(1)}px at ${x}px ${y}px)`;
    } else {
      const line = edge(x, y, seed),
        even = pace(x, y, line, 600),
        shape = outline(x, y, line);
      ms = even.ms;
      reach = even.reach;
      cut = (px) => shape(px - 34);
    }
    clip = root.animate(
      { clipPath: [cut(reach(0)), cut(reach(0))] },
      { duration: 1e6, fill: "both", pseudoElement: `::view-transition-${was ? "old" : "new"}(root)` }
    );
    clip.pause();
    const start = performance.now();
    (function frame(now) {
      if (running !== transition) return;
      const t = Math.max(0, Math.min(1, (now - start) / ms)),
        px = reach(t),
        path = cut(px);
      clip.effect.setKeyframes({ clipPath: [path, path] });
      ink.draw(px);
      if (t < 1) requestAnimationFrame(frame);
      else clip.finish();
    })(start);
  }

  window.themeInk = (button, flip) => {
    if (!document.startViewTransition || !window.WebGL2RenderingContext || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    run(button, flip);
    return true;
  };

  // While a transition runs, also one from page to page, the browser gives every press to <html>.
  // Such a press ends it and goes on to what lies under it.
  const live = () => document.activeViewTransition || window.liveTransition;
  let held = false;
  addEventListener(
    "pointerdown",
    (event) => {
      held = !!live() && event.target === root;
      if (held) live().skipTransition();
    },
    true
  );
  addEventListener(
    "click",
    (event) => {
      if (event.target !== root || !(held || live())) return;
      held = false;
      live()?.skipTransition(); // it began under the press
      const { clientX, clientY } = event;
      const again = new MouseEvent("click", event);
      requestAnimationFrame(() => requestAnimationFrame(() => document.elementFromPoint(clientX, clientY)?.dispatchEvent(again)));
    },
    true
  );
})();
