// The Misc ribbon resolves into a typeset paper. The cover echoes the closing chapter.
(() => {
  const canvas = document.querySelector('.mg-print canvas, .mg-cover canvas');
  const cover = canvas.closest('.mg-cover');
  const ctx = canvas.getContext('2d');
  const {sin, cos, sqrt, PI} = Math;
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };

  // Start time (ms), letter, key centre in the SVG, and destination line.
  const strikes = [
    [0, 'p', 134.6, 106, -2], [358, 'a', 40.5, 117, 2],
    [663, 'p', 134.6, 106, -3], [1050, 'e', 65.2, 106, 3],
    [1340, 'r', 75.1, 106, 1], [1910, '?', 149.4, 117, -1]
  ];
  const contact = 78, flight = 2010;
  const lastKey = strikes.at(-1)[0], duration = lastKey + contact + flight * 1.25;
  const rewindAt = lastKey + 340, rewindTime = 445;
  const ramp = 570, period = duration - ramp;
  let ribbon;

  function draw() {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    const scale = Math.min(3, devicePixelRatio || 1);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.scale(scale, scale);
    // The site animates color during a theme change. Read the destination ink.
    const ink = getComputedStyle(canvas).getPropertyValue('--mg-ink').trim();
    const red = !cover && document.documentElement.dataset.theme === 'dark' ? '#ff8268' : '#ce3823';
    let seed = 2026;
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    function line(ax, ay, bx, by, width) {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    function glyph(char, x, y, angle, size, color) {
      if (!cover) {
        const inset = .62 * size + 1;
        y = Math.max(inset, Math.min(h - inset, y));
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px Georgia, serif';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!cover) {
      const machine = canvas.parentElement.querySelector('.mg-typewriter').getBoundingClientRect();
      const box = canvas.getBoundingClientRect();
      const start = machine.left - box.left + machine.width * .925;
      const outlet = machine.top - box.top + machine.height * .355;
      const paper = Math.min(h * .88, w * .43) / 152;
      const left = w * .962 - 112 * paper;
      const top = (h - 152 * paper) / 2;
      const black = '#262522', printRed = '#bb3424';
      ctx.save();
      ctx.translate(left, top);
      ctx.scale(paper, paper);
      ctx.shadowColor = '#30231433';
      ctx.shadowOffsetY = 3 * scale;
      ctx.shadowBlur = 6 * scale;
      ctx.fillStyle = '#fffef9';
      ctx.fillRect(0, 0, 112, 152);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#c9c5ba';
      ctx.lineWidth = .8;
      ctx.strokeRect(0, 0, 112, 152);
      ctx.fillStyle = printRed;
      ctx.font = 'bold 5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('M A R G I N A L I A', 9, 9);
      ctx.textAlign = 'right';
      ctx.fillText('2026', 103, 9);
      ctx.strokeStyle = printRed;
      line(9, 14, 103, 14, .85);
      ctx.textAlign = 'center';
      ctx.fillStyle = black;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('A Year of', 56, 25);
      ctx.fillText('Revisions', 56, 37);
      ctx.fillRect(40, 46, 32, 1.5);
      ctx.strokeStyle = '#a29d8f';
      line(9, 53, 103, 53, .6);
      line(9, 140, 103, 140, .6);
      ctx.font = '6px Georgia, serif';
      ctx.fillText('1', 56, 146);
      for (const x of [9, 59]) {
        for (let j = 0; j < 22; j++) {
          if (x === 59 && j >= 6 && j < 14) continue;
          const heading = j === 0 || j === 15;
          const width = heading ? 24 : j === 5 || j === 14 || j === 21 ? 30 : 44;
          ctx.fillStyle = heading ? black : '#88867e';
          const y = 59 + 3.6 * j;
          ctx.fillRect(x, y, width - 3 * random(), heading ? 1.8 : .95);
          ctx.fillStyle = '#fffef9';
          for (let k = 0; k < 4; k++) ctx.fillRect(x + width * random(), y, 1.1, 1.8);
        }
      }
      for (const [i, height] of [21, 10, 6.5, 4.5, 2.5, 1.5].entries()) {
        ctx.fillStyle = i === 0 ? printRed : black;
        ctx.fillRect(62 + i * 6.6, 103 - height, 4.6, height);
      }
      ctx.strokeStyle = black;
      line(59, 104, 103, 104, .8);
      ctx.restore();

      // Keep the typeset sheet and the original scatter fixed between resizes.
      const sheet = document.createElement('canvas');
      const edge = Math.floor((left - 16) * scale);
      sheet.width = canvas.width - edge;
      sheet.height = canvas.height;
      sheet.getContext('2d').drawImage(canvas, -edge, 0);
      const run = left + 9 * paper - start;
      const rows = run < 190 ? 5 : 7;
      const chars = 'αabcdeghikmnprtxyβπδλσ∑∫≈∞+–=()[]';
      const phase = Math.min(1, run / 320);
      const placed = [], marks = [];
      function baseline(t, offset, jitter = 0) {
        const destination = top + (59.5 + 3.6 * (10 + offset * 12)) * paper;
        const wave = t * 2.2 * PI + offset * 1.1;
        const drift = h * sin(PI * t) * (.4 * offset - .158 * phase * sin(wave) + jitter);
        return destination + Math.min(1, (1 - t) / .32) * ((1 - t) * (outlet - destination) + drift);
      }
      for (let row = 0; row < rows; row++) {
        const from = marks.length;
        const offset = row / (rows - 1) - .5;
        const first = 4 + Math.abs(offset) * Math.min(110, run * .38) + random() * 5;
        for (let i = first; i < run; i += 7 + random() * (4 + 4 * phase)) {
          const t = i / run;
          const jitter = (random() - .5) * .084;
          const py = baseline(t, offset, jitter);
          const px = start + i;
          const accent = random() < .13;
          const sign = accent ? (random() < .73 ? '?' : '!') :
            random() < .42 ? '·' : chars[Math.floor(random() * chars.length)];
          const size = (accent ? 14 : 11) * (.72 + .52 * random()) * Math.min(1, w / 430 + .24);
          const alpha = .54 + random() * .45;
          const settle = t > .88 ? .88 : Math.min(.88, .68 + random() * .32);
          let tilt = 0;
          if (t <= settle) {
            tilt = .8 * random() - .4;
            const radius = sign === '·' ? 2 : .45 * size;
            if (placed.some(([x,y,r]) => (x - px) ** 2 + (y - py) ** 2 < (r + radius) ** 2)) continue;
            placed.push([px, py, radius]);
          }
          marks.push({t, offset, jitter, sign, size, tilt, settle, alpha, color: accent ? red : ink});
        }
        // Stagger adjacent lines so the type doesn't bunch up at the roller.
        for (let j = from; j < marks.length; j++) {
          const slot = (j - from + (row % 2 ? .25 : .75)) / (marks.length - from);
          marks[j].spacing = slot - marks[j].t;
        }
      }

      function paint(ages, shift, travel, moving) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(sheet, edge, 0);
        ctx.restore();
        const distribute = smooth(4 * Math.min(travel, passes - travel));
        const origin = start + shift * machine.width / 180;
        const span = start + run - origin;
        const reach = Math.min(142, run * .38);
        const bend = pointer.y - baseline((pointer.x - start) / run, 0);
        const letterSize = 10 + 11 * phase;
        // Move a section of the ribbon as a whole, keeping its two ends anchored.
        function position(t, offset, jitter) {
          let x = origin + span * t, y = baseline(t, offset, jitter);
          y += (h / 2 - y) * .075 * moving * sin(PI * t);
          const dx = pointer.x - x;
          const weight = pointer.strength * smooth(1 - (dx / reach) ** 2) * sin(PI * t);
          const lift = weight * (.42 * bend + .12 * (pointer.y - y) + .42 * pointer.vy);
          x += weight * (.14 * dx + .62 * pointer.vx);
          y += lift * Math.min(1, (lift < 0 ? y : h - y) / (h * .4));
          return {x, y, weight};
        }
        const letters = [];
        let emphasis = 0;
        for (const age of ages) {
          emphasis = Math.max(emphasis, smooth(Math.min(age, duration - age) / 300));
          for (const [beat, sign, , , lane] of strikes) {
            const step = (age - beat - contact) / flight;
            if (step < 0 || step > 1.25) continue;
            letters.push({...position(Math.min(1, step), lane / 6), step, sign});
          }
        }
        for (const mark of marks) {
          const t = (mark.t + travel + mark.spacing * distribute) % 1;
          const {x, y, weight} = position(t, mark.offset, mark.jitter);
          const fade = smooth((t - Math.abs(mark.offset) * .34) / .085) * smooth((1 - t) / .025);
          let alpha = Math.min(1, mark.alpha * (1 - moving + moving * fade * (1 - .24 * emphasis)) + .18 * weight);
          for (const letter of letters) {
            const d2 = (x - letter.x) ** 2 + (y - letter.y) ** 2;
            alpha *= .16 + .84 * smooth(d2 / (.65 * letterSize ** 2));
          }
          const flat = moving * smooth((t - mark.settle + .025) / .05) + (1 - moving) * Number(t > mark.settle);
          if (flat > 0) {
            ctx.globalAlpha = alpha * flat;
            ctx.strokeStyle = mark.color;
            line(x, y, Math.min(start + run, x + Math.max(0, t - .68) * 9 / .32), y, .7 + paper * .45);
          }
          if (flat < 1) {
            const angle = (mark.tilt - .4 * cos(t * 2.2 * PI + mark.offset * 1.1)) * sin(PI * t)
              + weight * (.01 * pointer.vy + (x - pointer.x) * .004);
            ctx.globalAlpha = alpha * (1 - flat);
            glyph(mark.sign, x, y, angle, mark.size, mark.color);
          }
        }

        // Each keystroke becomes a line of ink in the paper’s first column.
        for (const {x, y, step, sign} of letters) {
          const flatten = smooth((step - .8) / .17);
          const color = sign === '?' ? red : ink;
          ctx.globalAlpha = smooth(step / .035) * (1 - flatten);
          glyph(sign, x, y, -.32 * cos(2.2 * PI * step) * sin(PI * step), letterSize, color);
          ctx.globalAlpha = flatten * (1 - smooth((step - 1.08) / .17));
          ctx.strokeStyle = step < 1 ? color : printRed;
          const printed = 42 * paper * smooth((step - 1) / .1);
          line(x - 8 * flatten, y, x + printed, y, 1.65);
        }
        ctx.globalAlpha = 1;
      }
      ribbon = {start, left, paint};
      render(performance.now());
      return;
    }

    const radius = Math.min(w * .345, h * .365);
    const x = w * .48, y = h * .44;
    ctx.translate(x, y);
    ctx.scale(radius / 100, radius / 100);
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.globalAlpha = .86;
    ctx.beginPath();
    ctx.moveTo(-.8, 0);
    ctx.quadraticCurveTo(30, 65, -28, (h - y) * 100 / radius);
    ctx.quadraticCurveTo(35, 65, .8, 0);
    ctx.fill();

    // A golden-angle distribution keeps the seed head open at small sizes.
    const count = 332;
    for (let i = 0; i < count; i++) {
      const a = i * 2.399963;
      const r = 95 * sqrt((i + .5) / count) + random() * 7;
      const dx = r * cos(a), dy = r * sin(a);
      const accent = random() < .13;
      ctx.strokeStyle = accent ? red : ink;
      ctx.globalAlpha = .12 + random() * .53;
      line(dx * .04, dy * .04, dx, dy, .66);
      if (accent) {
        ctx.globalAlpha = .95;
        glyph('?', dx, dy, a + PI / 2, 14 + random() * 6, red);
      } else {
        for (let j = -3; j <= 3; j++) {
          const b = a + j * .42, length = 5 + random() * 7;
          line(dx, dy, dx + cos(b) * length, dy + sin(b) * length, .76);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, 2 * PI);
    ctx.fill();
    for (const [dx, dy, angle, size, color] of [
      [73, -94, .5, 16, red], [95, -64, .9, 19, ink], [111, -87, 1.1, 15, red],
      [119, -42, .65, 13, ink], [136, -71, .2, 19, red], [127, -8, 1.5, 16, red],
    ]) {
      glyph('?', dx, dy, angle, size, color);
    }
  }

  new ResizeObserver(draw).observe(canvas);
  if (cover) return;
  new MutationObserver(draw).observe(document.documentElement, {attributeFilter: ['data-theme']});

  const link = canvas.parentElement;
  const press = link.querySelector('.mg-typewriter');
  const roller = press.querySelector('.mg-roller'), feed = press.querySelector('.mg-feed');
  const key = press.querySelector('.mg-key'), hammer = press.querySelector('.mg-hammer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = {x: 0, y: 0, vx: 0, vy: 0, strength: 0};
  const starts = [];
  let flowStart = 0, passes = 0;
  let targetX = 0, targetY = 0, following = false, frame = 0, last = 0;

  function type(age) {
    if (!age || age >= rewindAt + rewindTime) {
      if (roller.hasAttribute('transform')) {
        roller.removeAttribute('transform');
        feed.removeAttribute('transform');
        for (const part of [key, hammer]) {
          part.setAttribute('opacity', 0);
          part.removeAttribute('transform');
        }
      }
      return 0;
    }
    let advance = 0, down = 0;
    for (const [beat, , x, y] of strikes) {
      const ms = age - beat;
      advance += smooth((ms - contact) / 117);
      if (ms < 0 || ms > 225) continue;
      down = smooth(ms / contact) * (1 - smooth((ms - 115) / 110));
      key.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      hammer.setAttribute('transform', 'rotate(' + (x - 90) * 1.55 * (1 - down) + ' 90 86)');
    }
    key.setAttribute('opacity', down);
    hammer.setAttribute('opacity', Math.min(1, down * 2));
    const rewind = smooth((age - rewindAt) / rewindTime);
    const shift = -3.1 * advance * (1 - rewind);
    roller.setAttribute('transform', 'translate(' + shift + ' 0)');
    feed.setAttribute('transform', 'translate(0 ' + (-3.5 * sin(PI * rewind)) + ')');
    return shift;
  }

  function render(now) {
    // The carriage can start another line while the previous letters are landing.
    while (starts.length && now - starts[0] >= duration) starts.shift();
    const ages = starts.map(start => Math.max(0, now - start));
    const age = ages.at(-1);
    // Only the first and last part of a run ease. Crossing from the keys to
    // the ribbon extends the same rightward motion, even with a still pointer.
    if (following || (ages.length && age < period)) {
      if (!passes) flowStart = now - (age || 0);
      const braking = now - flowStart - passes * period;
      if (braking >= 0) {
        flowStart += Math.min(ramp, braking) ** 2 / (2 * ramp);
        passes++;
      }
    }
    const elapsed = Math.max(0, now - flowStart);
    const left = passes * period + ramp - elapsed;
    if (left <= 0) passes = 0;
    let travel = 0, moving = 0;
    if (passes) {
      travel = elapsed < ramp ? elapsed ** 2 / (2 * ramp * period)
        : left < ramp ? passes - left ** 2 / (2 * ramp * period)
        : (elapsed - ramp / 2) / period;
      moving = smooth(Math.min(elapsed, left) / ramp);
    }
    ribbon.paint(ages, type(age), travel, moving);
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min(48, now - last);
    last = now;
    const ease = 1 - Math.exp(-dt / 76);
    pointer.vx = Math.max(-42, Math.min(42, targetX - pointer.x));
    pointer.vy = Math.max(-32, Math.min(32, targetY - pointer.y));
    pointer.x += (targetX - pointer.x) * ease;
    pointer.y += (targetY - pointer.y) * ease;
    const strength = following ? 1 : 0;
    pointer.strength += (strength - pointer.strength) * ease;
    const settling = Math.abs(strength - pointer.strength) > .005 || Math.hypot(pointer.vx, pointer.vy) > .2;
    if (!settling) pointer.strength = strength;
    render(now);
    if (passes || starts.length || following || settling) wake();
  }
  function play() {
    const now = performance.now();
    if (reduce.matches || !ribbon) return;
    if (starts.length && now - starts.at(-1) < rewindAt + rewindTime) return;
    starts.push(now);
    wake();
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    starts.length = 0;
    passes = 0;
    following = false;
    pointer.strength = 0;
    if (ribbon) render(performance.now());
  }
  press.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') play();
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) play();
  });
  function release() {
    if (!following) return;
    following = false;
    wake();
  }
  link.addEventListener('pointermove', event => {
    if (!ribbon || reduce.matches || event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    if (x < ribbon.start || x > ribbon.left) return release();
    targetX = x;
    targetY = event.clientY - box.top;
    if (!pointer.strength) { pointer.x = targetX; pointer.y = targetY; }
    following = true;
    wake();
  });
  link.addEventListener('pointerleave', release);
  link.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  reduce.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); }).observe(link);
})();
