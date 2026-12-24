// Bib and Abs come on a sheet of paper from under their entry. The abstract's is drawn out and put
// back; the first time, characters run out of the title and settle on it as the text. Into the other go the entry's own words: the entry stays as it is, a copy of each word comes
// off it, changes its letters on the way and lands in its field; closed, the copies go back. Copying
// puts the day's stamp on the sheet. common.js opens and closes the panels, copy_code.js copies; this
// file only sets, moves and stamps. Styles: _sass/_bib_slip.scss.
(() => {
  const publications = document.querySelector(".publications");
  if (!publications) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
  const make = (className, ...content) => {
    const span = document.createElement("span");
    span.className = className;
    span.append(...content);
    return span;
  };

  // ---------------------------------------------------------------- the record

  // One field a line, as jekyll-scholar writes them, but a value may go on over the next lines.
  function parse(raw) {
    const [first, ...rest] = raw.split("\n");
    const lines = [];
    rest.slice(0, -1).forEach((line) => {
      if (/^\s*[\w-]+\s*=/.test(line) || !lines.length) lines.push(line);
      else lines[lines.length - 1] += ` ${line.trim()}`;
    });
    const [, type, key] = first.match(/^@(\w+)\{(.*?),?\s*$/);
    const fields = lines.map((line) => {
      const [, name, text, comma] = line.match(/^\s*([\w-]+)\s*=\s*(.*?)(,?)\s*$/);
      const braced = /^\{.*\}$/.test(text);
      return { name, words: words(name, braced ? text.slice(1, -1) : text), open: braced ? "{" : "", close: (braced ? "}" : "") + comma };
    });
    return { type, key, fields };
  }

  // The words of a field the entry shows too have a name, `k`, to be followed by; other values are one piece.
  const LINES = { title: "t", booktitle: "v", journal: "v", month: "m", year: "y" };
  function words(name, value) {
    if (LINES[name]) return value.split(/\s+/).map((text, i) => ({ text, k: LINES[name] + i }));
    if (name !== "author") return [{ text: value }];
    return value.split(/\s+and\s+/).flatMap((person, i) => {
      // "Family, Given" or "Given Family"
      const [before, after] = person.split(/\s*,\s*/);
      const all = before.split(/\s+/);
      const given = after ? after.split(/\s+/) : all.slice(0, -1);
      const family = after ? all : all.slice(-1);
      return [
        ...(i ? [{ text: "and", quiet: true }] : []),
        ...(after ? family.map((text, j) => ({ text: text + (j === family.length - 1 ? "," : ""), k: `a${i}f${j}` })) : []),
        ...given.map((text, j) => ({ text, k: `a${i}g${j}` })),
        ...(after ? [] : family.map((text, j) => ({ text, k: `a${i}f${j}` }))),
      ];
    });
  }

  // Names of fields end in one column, values begin in the next. It is one line of text a field, so
  // that a part of it can be selected and copied as it stands.
  function setRecord(code) {
    if (code.dataset.copy) return;
    code.dataset.copy = code.textContent.trim();
    const bare = (text) => text.replace(/\s+/g, "");
    try {
      const lines = columns(parse(code.dataset.copy));
      // a record written in some other way stays as it came
      if (bare(lines.map((line) => line.textContent).join("")) === bare(code.dataset.copy)) code.replaceChildren(...lines);
    } catch {}
  }

  function columns({ type, key, fields }) {
    const wide = Math.max(...fields.map(({ name }) => name.length));
    const keyButton = make("nl mx", key); // not a <button>: its text would be left out of a selection
    keyButton.setAttribute("role", "button");
    keyButton.tabIndex = 0;
    keyButton.title = "Copy the key";
    keyButton.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      keyButton.click();
    });
    const head = make("slip-line slip-head", make("nc mx", `@${type}{`), make("slip-whole", keyButton, make("p mx", ",")));
    let saying;
    keyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(key);
      } catch {
        return getSelection().selectAllChildren(keyButton);
      }
      // seen beside the key, but no part of the text, which may be selected meanwhile (_bib_slip.scss)
      const figure = head.closest("figure");
      const status = figure.querySelector(".slip-status") ?? figure.appendChild(make("slip-status sr-only"));
      const say = (said) => {
        head.classList.toggle("is-said", said);
        status.textContent = said ? "copied" : "";
      };
      status.setAttribute("role", "status");
      clearTimeout(saying);
      say(true);
      saying = setTimeout(say, 1600, false);
    });

    const lines = fields.map(({ name, words, open, close }) => {
      const line = make("slip-line", " ".repeat(wide - name.length), make("na mx", name), " ", make("p mx", "="), " ");
      line.style.setProperty("--in", `${wide + 3}ch`);
      if (!words[0].k) {
        line.append(make(`mx slip-long${words[0].text.includes(" ") ? "" : " slip-solid"}`, make("p", open), words[0].text, make("p", close)));
        return line;
      }
      words.forEach((word, i) => {
        const piece = make(word.quiet ? "p mx" : "s mx", word.text);
        if (word.k) piece.dataset.k = word.k;
        const before = i ? [" "] : [];
        // a bracket never stands alone at the end or the beginning of a line
        const whole = [...(i || !open ? [] : [make("p mx", open)]), piece, ...(i < words.length - 1 ? [] : [make("p mx", close)])];
        line.append(...before, whole.length > 1 ? make("slip-whole", ...whole) : piece);
      });
      return line;
    });
    return [head, ...lines, make("slip-line", make("p mx", "}"))];
  }

  // ---------------------------------------------------------------- the entry's words, only read

  const norm = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const FOLDED = '.more-authors:not([aria-expanded="true"])';

  function read(root) {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest(`.pub-note, ${FOLDED}`)) continue;
      for (const { 0: text, index } of node.data.matchAll(/\S+/g)) {
        if (!norm(text)) continue;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + text.length);
        found.push({ text, parent: node.parentElement, boxes: range.getClientRects() });
      }
    }
    return found;
  }

  // name of a record's word → where that word stands in the entry
  function match(entry, sheet) {
    const from = new Map();
    const named = (letter) => [...sheet.querySelectorAll(`[data-k^="${letter}"]`)].map((piece) => ({ k: piece.dataset.k, text: norm(piece.textContent) }));
    // in order, a few words of slack
    const follow = (list) => {
      let at = 0;
      return (word) => {
        const next = list.slice(at, at + 3).findIndex(({ text }) => text === norm(word.text));
        if (next < 0) return false;
        from.set(list[at + next].k, word);
        at += next + 1;
        return true;
      };
    };
    read(entry.querySelector(".title")).forEach(follow(named("t")));

    // a name belongs to the author being read, or to the next one who has it
    const authors = [];
    named("a").forEach((word) => (authors[parseInt(word.k.slice(1))] ??= []).push(word));
    let reading = 0;
    read(entry.querySelector(".author")).forEach((word) => {
      for (let i = reading; i < authors.length; i++) {
        const own = authors[i].find(({ k, text }) => !from.has(k) && text === norm(word.text));
        if (!own) continue;
        from.set(own.k, word);
        reading = i;
        return;
      }
    });
    // those behind "2 more authors" come out of these words
    const folded = entry.querySelector(FOLDED);
    if (folded) named("a").forEach(({ k }) => from.has(k) || from.set(k, { parent: folded, boxes: folded.getClientRects(), folded }));

    const venue = follow(named("v"));
    const date = [...named("m"), ...named("y")];
    read(entry.querySelector(".periodical")).forEach((word, i) => {
      if (!i && word.text === "In") return; // the page's own word
      if (venue(word)) return;
      const own = date.find(({ k, text }) => !from.has(k) && text === norm(word.text));
      if (own) from.set(own.k, word);
    });
    return from;
  }

  // ---------------------------------------------------------------- the words' way

  const OPEN = 880; // ms
  const BACK = 1.55; // times as fast
  const EDGE = 0.5; // the sheet is open after this part of the whole
  const WAY = 0.56; // one word's way
  // The lowest line of the entry leaves first and the title last, so that no line goes through another.
  const LEAVE = { a: 0.16, t: 0.32 }; // when a line begins to leave; venue and date at once
  const SPREAD = 0.12; // how long it takes until its last word is off
  const GIVEN = 0.07; // given names follow the family names: the two change places and would meet

  const clamp = (t) => Math.max(0, Math.min(1, t));
  const smooth = (t) => t * t * (3 - 2 * t);
  const fall = (t) => 1 - (1 - t) ** 2.4;
  const flights = new WeakMap(); // panel → its flight

  // `held`: the height the sheet takes over from an abstract that was open in its place
  function fly(panel, open, held) {
    const pace = (animation) => (animation.playbackRate = open ? 1 : -BACK);
    if (flights.has(panel)) return flights.get(panel).anims.forEach(pace); // pressed again on the way: it turns round where it is

    const entry = panel.closest(".pub-body");
    const sheet = panel.querySelector("figure");
    [panel, sheet].forEach(still);
    panel.classList.add("is-out"); // laid out in full, whichever way it goes
    const from = match(entry, sheet);
    const base = panel.getBoundingClientRect();
    const tall = sheet.offsetHeight;
    const pieces = [...sheet.querySelectorAll(".mx, .copy, .slip-stamp")].map((piece) => [piece, piece.getBoundingClientRect()]);
    const flying = pieces.filter(([{ dataset }]) => from.get(dataset.k)?.boxes.length);
    const anims = [];
    const play = (element, frames, more) => anims.push(element.animate(frames, { duration: OPEN, fill: "both", ...more }));

    const edge = (property, start, end) => [
      { [property]: `${start}px`, offset: 0, easing: EASE },
      { [property]: `${end}px`, offset: EDGE },
      { [property]: `${end}px`, offset: 1 },
    ];
    play(panel, edge("height", held, base.height));
    play(sheet, edge("height", held, tall), { pseudoElement: "::before" });

    const lines = {};
    flying.forEach(([{ dataset }]) => (lines[dataset.k[0]] ??= []).push(dataset.k));
    const layer = make("slip-words");
    layer.ariaHidden = "true";
    flying.forEach(([piece, q]) => {
      const { k } = piece.dataset;
      const { text, parent, boxes, folded } = from.get(k);
      const [p] = boxes;
      const style = getComputedStyle(parent);
      const size = parseFloat(style.fontSize) / parseFloat(getComputedStyle(piece).fontSize);
      const wide = folded ? size : p.width / q.width;
      const dx = p.left + p.width / 2 - (q.left + q.width / 2);
      const dy = p.top + p.height / 2 - (q.top + q.height / 2);
      const line = lines[k[0]];
      const leaves = (LEAVE[k[0]] ?? 0) + (SPREAD * line.indexOf(k)) / line.length + (/^a\d+g/.test(k) ? GIVEN : 0);
      const way = (at) => {
        const steps = Array.from({ length: 19 }, (unused, n) => ({ ...at(n / 18), offset: Math.min(1, leaves + (n / 18) * WAY) }));
        return [{ ...at(0), opacity: 0, offset: 0 }, { ...at(0), opacity: 0, offset: leaves }, ...steps, { ...at(1), offset: 1 }];
      };
      // down first, then sideways: a copy is clear of the line it came from before it goes along it
      const place = (t) => ({ x: smooth(clamp((t - 0.12) / 0.88)), y: fall(t), size: smooth(t) });

      play(
        piece,
        way((t) => {
          const now = place(t);
          return {
            transform: `translate(${dx * (1 - now.x)}px, ${dy * (1 - now.y)}px) scale(${1 + (wide - 1) * (1 - now.size)}, ${1 + (size - 1) * (1 - now.size)})`,
            opacity: clamp((t - 0.22) / 0.2),
          };
        })
      );
      if (folded || boxes.length > 1) return;
      const copy = make("", text);
      const px = { left: p.left - base.left, top: p.top - base.top, width: p.width, height: p.height, lineHeight: p.height };
      for (const name in px) copy.style[name] = `${px[name]}px`;
      for (const name of ["fontFamily", "fontSize", "fontStyle", "fontWeight", "letterSpacing", "color"]) copy.style[name] = style[name];
      layer.append(copy);
      play(
        copy,
        way((t) => {
          const now = place(t);
          return {
            transform: `translate(${-dx * now.x}px, ${-dy * now.y}px) scale(${1 + (1 / wide - 1) * now.size}, ${1 + (1 / size - 1) * now.size})`,
            opacity: 1 - clamp((t - 0.26) / 0.2),
          };
        })
      );
    });

    // the rest comes in where it belongs, behind the edge of the sheet; the first line last, the title goes through it
    const moving = new Set(flying.map(([piece]) => piece));
    pieces.forEach(([piece, q]) => {
      if (moving.has(piece)) return;
      const s = piece.closest(".slip-head") ? 0.7 : 0.3 + 0.36 * clamp((q.top - base.top) / base.height);
      const seen = piece.matches(".slip-stamp") ? 0.92 : 1;
      play(piece, [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: s },
        { opacity: seen, offset: s + 0.26 },
        { opacity: seen, offset: 1 },
      ]);
    });
    panel.append(layer);

    if (!open)
      anims.forEach((animation) => {
        // held while it is set to the end: at its end and still forward, it would count as finished
        animation.pause();
        pace(animation);
        animation.currentTime = OPEN;
        animation.play();
      });
    flights.set(panel, { anims, layer });
    anims[0].onfinish = () => land(panel); // all of them last equally long
  }

  function land(panel) {
    const flight = flights.get(panel);
    if (!flight) return;
    flights.delete(panel);
    panel.classList.remove("is-out");
    flight.anims.forEach((animation) => animation.cancel());
    flight.layer.remove();
  }

  // ---------------------------------------------------------------- the abstract's characters

  const SIGNS = "αβπδλσθ∑∫≈∞+–=()[]?!·";
  const FIRST = 380; // ms until the first line is there
  const SETTLE = 760; // from the first line to the last
  const FLIGHT = 620; // one character's way
  const MOST = 460; // characters in the air; the rest of the text comes with its line
  const shown = new WeakSet(); // abstracts that have had it: from then on the text is there at once
  const ribbons = new WeakMap(); // panel → what ends its ribbon

  // at most `most` of the characters, spread evenly, and where they stand
  function characters(root, most = Infinity) {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      for (const { 0: char, index } of node.data.matchAll(/\S/gu)) found.push({ node, char, index });
    }
    const range = document.createRange();
    const step = Math.max(1, found.length / most);
    return Array.from({ length: Math.min(found.length, most) }, (unused, i) => {
      const { node, char, index } = found[Math.floor(i * step)];
      range.setStart(node, index);
      range.setEnd(node, index + char.length);
      const box = range.getBoundingClientRect();
      return { char, x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
  }

  // A ribbon of loose characters, as on the way out of the Marginalia typewriter. A line can be read
  // as soon as they reach it.
  function ribbon(panel) {
    const sheet = panel.querySelector(":scope > p");
    if (!sheet || shown.has(panel)) return;
    shown.add(panel);
    const entry = panel.closest(".pub-body");
    const title = entry.querySelector(".title");
    const text = make("slip-text", ...sheet.childNodes);
    sheet.append(text);

    const base = entry.getBoundingClientRect();
    const block = text.getBoundingClientRect();
    // the sheet is still on its way out: count from where it will lie
    const down = panel.getBoundingClientRect().top + parseFloat(getComputedStyle(sheet).marginTop) - sheet.getBoundingClientRect().top;
    const sources = characters(title);
    const letters = characters(text, MOST).map((to, i) => {
      const from = sources[(i * 7) % sources.length];
      return {
        from: { char: from.char, x: from.x - base.left, y: from.y - base.top },
        to: { char: to.char, x: to.x - base.left, y: to.y + down - base.top },
        lands: FIRST + (SETTLE * (to.y - block.top)) / block.height + Math.random() * 60,
        lane: Math.random() - 0.5,
        turn: (Math.random() - 0.5) * 1.6,
        big: 0.8 + Math.random() * 0.6,
        sign: SIGNS[Math.floor(Math.random() * SIGNS.length)],
        red: Math.random() < 0.12,
      };
    });

    const style = getComputedStyle(text);
    const small = parseFloat(style.fontSize);
    const large = parseFloat(getComputedStyle(title).fontSize);
    const canvas = document.createElement("canvas");
    canvas.className = "slip-ribbon";
    canvas.ariaHidden = "true";
    const size = { width: base.width, height: block.bottom + down - base.top + 20 };
    const scale = Math.min(2, devicePixelRatio);
    for (const side in size) {
      canvas[side] = size[side] * scale;
      canvas.style[side] = `${size[side]}px`;
    }
    entry.append(canvas);
    const pen = canvas.getContext("2d");
    const body = large * 1.4 * scale; // the largest a character gets
    let look;
    let type;

    // A veil in the sheet's colour goes down off the text. It is only moved; the text is painted once.
    const veil = make("slip-veil", make(""));
    veil.ariaHidden = "true";
    text.append(veil);
    const total = FIRST + SETTLE + 160;
    const edge = (time) => ({ transform: `translateY(${((time - FIRST) / SETTLE - 0.01) * block.height}px)` });
    const clock = veil.firstChild.animate([edge(0), edge(total)], { duration: total, fill: "forwards" });

    let frame;
    const end = () => {
      cancelAnimationFrame(frame);
      canvas.remove();
      veil.remove();
      ribbons.delete(panel);
    };
    const draw = () => {
      // set again when the signs' font has come, or in the other theme's ink
      const now = `${style.color} ${document.fonts.check('600 1em "Libertinus Serif"', SIGNS)}`;
      if (look !== now) type = cast(letters, [style.color, style.getPropertyValue("--slip-red")], body);
      look = now;
      const { sheet, cell, places } = type;
      const time = clock.currentTime ?? 0; // real time: after a slow frame it skips, the text is not kept back
      pen.resetTransform();
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (const { from, to, lands, lane, turn, big, sign, red } of letters) {
        const t = (time - lands + FLIGHT) / FLIGHT;
        if (t <= 0 || t > 1.12) continue;
        const way = clamp(t);
        const air = Math.sin(Math.PI * way);
        const x = from.x + (to.x - from.x) * smooth(clamp((way - 0.1) / 0.9)) + air * 46 * Math.sin(way * 5 + time / 260 + lane);
        const y = from.y + (to.y - from.y) * smooth(way) + air * lane * 54;
        const px = (large + (small - large) * smooth(way)) * (1 + (big - 1) * air);
        const ink = red && way < 0.94 ? 1 : 0;
        const [left, top] = places.get(way < 0.2 ? `a${ink}${from.char}` : way < 0.76 ? `b${ink}${sign}` : `c${ink}${to.char}`);
        const cos = ((px * scale) / body) * Math.cos(turn * air);
        const sin = ((px * scale) / body) * Math.sin(turn * air);
        pen.globalAlpha = way < 0.12 ? way / 0.12 : t > 1 ? 1 - (t - 1) / 0.12 : 0.9;
        pen.setTransform(cos, sin, -sin, cos, x * scale, y * scale);
        pen.drawImage(sheet, left, top, cell, cell, -cell / 2, -cell / 2, cell, cell);
      }
      frame = requestAnimationFrame(draw);
    };
    ribbons.set(panel, end);
    clock.onfinish = end;
    draw();
  }

  // Every character the ribbon needs, set once in each ink: drawing text anew in every frame is slow.
  function cast(letters, inks, body) {
    const faces = { a: "600 # Poppins, sans-serif", b: '600 # "Libertinus Serif", Georgia, serif', c: "400 # Poppins, sans-serif" };
    const keys = new Set();
    letters.forEach(({ from, to, sign, red }) =>
      (red ? [0, 1] : [0]).forEach((ink) => [`a${ink}${from.char}`, `b${ink}${sign}`, `c${ink}${to.char}`].forEach((key) => keys.add(key)))
    );
    const cell = Math.ceil(body * 1.5);
    const row = Math.floor(2048 / cell);
    const sheet = document.createElement("canvas");
    sheet.width = row * cell;
    sheet.height = Math.ceil(keys.size / row) * cell;
    const pen = sheet.getContext("2d");
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const places = new Map([...keys].sort().map((key, i) => [key, [(i % row) * cell, Math.floor(i / row) * cell]]));
    places.forEach(([left, top], key) => {
      pen.font = faces[key[0]].replace("#", `${body}px`);
      pen.fillStyle = inks[key[1]];
      pen.fillText(key.slice(2), left + cell / 2, top + cell / 2);
    });
    return { sheet, cell, places };
  }

  // ---------------------------------------------------------------- a sheet drawn out and put back

  // the script's own movements; the style sheet's transition, which hides a closed panel late, is left alone
  const moves = (element) => element.getAnimations().filter((animation) => !(animation instanceof CSSTransition));
  const still = (element) => moves(element).forEach((animation) => animation.cancel());
  const height = (panel, open) =>
    flights.has(panel) || moves(panel).length ? panel.getBoundingClientRect().height : open ? 0 : panel.scrollHeight;

  // The sheet and the list below it move as one.
  function slide(panel, open) {
    const sheet = panel.querySelector("figure, :scope > p");
    const from = height(panel, open);
    land(panel);
    const full = panel.scrollHeight;
    const to = open ? full : 0;
    const timing = { duration: open ? 420 : 280, easing: EASE };
    [panel, sheet].forEach((element) => element && still(element));
    panel.animate([{ maxHeight: `${from}px` }, { maxHeight: `${to}px` }], timing);
    sheet?.animate([{ transform: `translateY(${from - full}px)` }, { transform: `translateY(${to - full}px)` }], timing);
  }

  new MutationObserver((changes) => {
    let held = 0;
    changes.forEach(({ target: panel, oldValue }) => {
      if (!panel.matches("li .hidden")) return;
      const open = panel.classList.contains("open");
      if (open === /\bopen\b/.test(oldValue)) return;
      // out of reach from the press on, though it is seen until it has moved back
      if (!open && panel.contains(document.activeElement)) {
        panel.parentElement.querySelector(`.links button.${panel.classList[0]}`)?.focus({ preventScroll: true });
      }
      panel.inert = !open;
      const record = panel.querySelector("figure code");
      if (open && record) setRecord(record);
      ribbons.get(panel)?.(); // closed on its way: the text is whole again
      if (calm.matches) return land(panel);
      const other = panel.parentElement.querySelector(":scope > .hidden.open");
      if (record && (open || !other)) return fly(panel, open, held);
      if (open) panel.parentElement.querySelectorAll(":scope > .is-out").forEach(land); // a record still on its way back would be pushed down
      if (!open && other?.matches(".bibtex")) {
        // Abs gives way to Bib: gone at once, and the other sheet begins as tall as it was, so nothing below jumps
        held = height(panel, open);
        return [panel, ...panel.children].forEach(still);
      }
      slide(panel, open); // also Bib that gives way to Abs, which opens above it and would push the words off their way
      if (open) ribbon(panel);
    });
  }).observe(publications, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class"] });

  publications.addEventListener("notcopied", ({ target }) => target.closest("figure")?.querySelector(".slip-stamp")?.remove());

  // Worn rubber: a few patches of the frame take no ink, and the letters have a rough edge.
  publications.addEventListener("copied", (event) => {
    const slip = event.target.closest("figure");
    if (!slip) return;
    slip.querySelector(".slip-stamp")?.remove();
    const between = (a, b) => a + Math.random() * (b - a);
    const [, month, day, year] = new Date().toDateString().split(" ");
    const seed = Math.floor(between(1, 90));
    const id = `stamp-${seed}-${Date.now()}`;
    const stamp = document.createElement("div");
    stamp.className = "slip-stamp";
    stamp.ariaHidden = "true";
    // beside the closing bracket, where no entry has words
    stamp.style.right = `${between(14, 20)}px`;
    stamp.style.bottom = `${between(5, 8)}px`;
    stamp.innerHTML = `<svg viewBox="0 0 126 46" width="112" height="41"><defs>
      <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="${seed}"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.5" result="gaps"/>
        <feComposite in="SourceGraphic" in2="gaps" operator="in" result="frame"/>
        <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="${seed + 3}" result="grain"/>
        <feDisplacementMap in="frame" in2="grain" scale="1.3"/>
      </filter>
      <filter id="${id}-words" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="1" seed="${seed}" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.1"/>
      </filter></defs>
      <rect filter="url(#${id})" x="2" y="2" width="122" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <g filter="url(#${id}-words)" fill="currentColor" text-anchor="middle">
        <text x="64.5" y="19.5" font-size="12" letter-spacing="3">COPIED</text>
        <text x="63.5" y="35.5" font-size="14.5" letter-spacing=".8">${+day} ${month.toUpperCase()} ${year}</text>
      </g></svg>`;
    slip.append(stamp);
    const turn = -between(1.5, 3.5);
    if (calm.matches) return void (stamp.style.transform = `rotate(${turn}deg)`);
    stamp.animate(
      [
        { transform: `rotate(${turn - 5}deg) scale(1.7)`, opacity: 0 },
        { transform: `rotate(${turn - 1}deg) scale(1.2)`, opacity: 0.25, offset: 0.55, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" },
        { transform: `rotate(${turn}deg) scale(0.965)`, opacity: 1, offset: 0.82 },
        { transform: `rotate(${turn}deg)`, opacity: 0.92 },
      ],
      { duration: 270, fill: "forwards" }
    );
    slip.animate([{ transform: "none" }, { transform: "translateY(1.5px)", offset: 0.3 }, { transform: "none" }], {
      duration: 230,
      delay: 205,
      easing: "ease-out",
    });
  });
})();
