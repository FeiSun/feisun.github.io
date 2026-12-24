(function () {
  const shelf = document.querySelector(".ps");
  const books = [...shelf.querySelectorAll(".ps-book")];
  const items = [...document.querySelectorAll(".publications li[data-topics]")];
  const groups = [...document.querySelectorAll(".publications h2.bibliography")].map((heading) => {
    let list = heading.nextElementSibling;
    while (list && list.tagName !== "OL") list = list.nextElementSibling;
    return { heading, list };
  });
  const status = document.querySelector(".ps-status");
  let current = "";

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const has = (item, topic) => item.dataset.topics.split(" ").includes(topic);
  const bookOf = (topic) => books.find((book) => book.dataset.topic === topic);
  const moved = [...items, ...groups.map((group) => group.heading)];
  const onScreen = (rect) => rect.height && rect.bottom > 0 && rect.top < innerHeight;
  let fades = [];
  let slides = [];
  let timer = 0;

  function apply() {
    items.forEach((item) => (item.hidden = !!current && !has(item, current)));
    groups.forEach(({ heading, list }) => {
      heading.hidden = list.hidden = [...list.children].every((item) => item.hidden);
    });
  }

  // The rows that stay close the gaps, and rows that come back fade in. Nothing leaves its column.
  function settle() {
    const before = new Map(moved.map((element) => [element, element.getBoundingClientRect()]));
    [...fades, ...slides].forEach((animation) => animation.cancel());
    fades = [];
    apply();
    const after = new Map(moved.map((element) => [element, element.getBoundingClientRect()]));
    slides = [];
    after.forEach((now, element) => {
      const old = before.get(element);
      if (!now.height || !(onScreen(old) || onScreen(now))) return;
      const by = Math.max(-innerHeight, Math.min(old.top - now.top, innerHeight));
      if (!old.height) slides.push(element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 140, fill: "backwards" }));
      else if (by) slides.push(element.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }));
    });
  }

  // A chosen book is tipped out by the head, turns and stands with its cover to the reader, and the
  // others make room. It is a copy that moves: the button itself stays, unseen, and keeps the focus.
  // The draft only straightens up.
  const lane = shelf.querySelector(".ps-scroll");
  const TURN = 550;
  const pose = (z, x, y) => `translateZ(${z.toFixed(1)}px) rotateX(${x}deg) rotateY(${y.toFixed(1)}deg)`;
  const turned = new Map(); // volume -> its copy

  function copyOf(vol, book) {
    const width = vol.offsetWidth;
    const height = vol.offsetHeight;
    const cover = Math.round(Math.max(height * 0.68, width * 1.02));
    // it turns until about 32px of the spine are left to see, and its edge always comes equally near
    const degrees = Math.max(50, Math.min(74, (Math.acos(Math.min(1, 32 / width)) * 180) / Math.PI));
    const angle = (degrees * Math.PI) / 180;
    const z = 120 - width * Math.sin(angle);
    const style = [...book.classList].find((name) => /^ps-[a-e]$/.test(name));
    const print = `<span class="ps-face"></span>${book.querySelector(".ps-title").outerHTML}${book.querySelector(".ps-orn").outerHTML}`;
    const box = document.createElement("div");
    box.className = "ps-turn";
    box.ariaHidden = "true";
    box.style.cssText = `--spine:${width}px;--tall:${height}px;--cover:${cover}px`;
    box.innerHTML = `<div class="ps-foot"></div><div class="ps-solid"><div class="ps-side ps-book ${style}">${print}</div><div class="ps-cover ${style}">${print}<i></i></div></div>`;
    vol.append(box);
    vol.classList.add("is-out");
    const title = box.querySelector(".ps-cover .ps-title");
    const wide = Math.max(...[...title.children].map((line) => line.scrollWidth));
    if (wide > cover - 62) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * (cover - 62)) / wide + "px";
    // how wide it stands, seen in the perspective of _pubs_shelf.scss
    const near = 1500 / (1380 + cover * Math.cos(angle));
    const stands = (2 * ((width * Math.cos(angle) + cover * Math.sin(angle)) * near + 7)) / (1 + near);
    return { box, z, degrees, stands, solid: box.querySelector(".ps-solid"), foot: box.querySelector(".ps-foot") };
  }

  // The turned book's share of the row, as a flex-grow; the others divide what is left. The one with
  // its title set across the spine keeps 141px (_pubs_shelf.scss), or the words would cross their frame.
  function share(vol, stands) {
    const row = [...vol.parentElement.children].filter((other) => !other.matches(".is-draft"));
    const soft = row.filter((other) => other !== vol && !other.querySelector(":scope > .ps-a"));
    const total = row.reduce((sum, other) => sum + other.offsetWidth, 0) - 141 * (row.length - 1 - soft.length);
    const weights = soft.reduce((sum, other) => sum + parseFloat(other.style.getPropertyValue("--w")), 0);
    return (stands * weights) / (total - stands);
  }

  // Once it stands, spine and cover each get the whole view, perspective included, as a matrix of
  // their own. It looks the same, but WebKit's picture of the page for a view transition knows no
  // space: it lost the cover. It also drops the perspective, so the matrix is exact, and 1 deep, at
  // the edge the two share.
  function flatten({ box, z, degrees }) {
    const { width, height } = getComputedStyle(box);
    const spine = parseFloat(box.style.getPropertyValue("--spine"));
    const tall = parseFloat(box.style.getPropertyValue("--tall"));
    const x = parseFloat(width) * 0.5 - spine;
    const y = parseFloat(height) * 0.42 - (parseFloat(height) - tall); // the eye, seen from the top of that edge
    const edge = new DOMMatrix(
      `translate(${x}px, ${y}px) perspective(1500px) translate(${-x - spine}px, ${tall - y}px) ${pose(z, 0, -degrees)} translate(${spine}px, ${-tall}px)`
    );
    const deep = edge.m44;
    box.style.setProperty("--edge", `matrix3d(${[...edge.toFloat64Array()].map((n) => (n / deep).toFixed(9)).join(",")})`);
    box.classList.add("is-set");
  }

  function takeOut(book, animate) {
    if (calm.matches || book.matches(".ps-draft")) return;
    const vol = book.parentElement;
    const copy = turned.get(vol) || copyOf(vol, book);
    const { solid, foot, z, degrees } = copy;
    const ms = animate ? TURN : 0;
    turned.set(vol, copy);
    vol.style.setProperty("--room", share(vol, copy.stands).toFixed(2));
    vol.style.setProperty("--turn", ms * 0.8 + "ms");
    vol.classList.add("is-turned");
    copy.box.classList.remove("is-set");
    const from = getComputedStyle(solid).transform;
    solid.getAnimations().forEach((animation) => animation.cancel());
    solid
      .animate(
        [
          { transform: from === "none" ? pose(0, 0, 0) : from, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
          { transform: pose(18, -11, 0), offset: 0.2, easing: "cubic-bezier(0.45, 0, 0.4, 1)" },
          { transform: pose(z + 50, -3, -degrees * 0.54), offset: 0.52, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
          { transform: pose(z + 4, 0, -degrees - 3.5), offset: 0.84, easing: "ease-in-out" },
          { transform: pose(z, 0, -degrees) },
        ],
        { duration: ms, fill: "forwards" }
      )
      .finished.then(
        () => {
          flatten(copy);
          // on a phone the shelf is wider than the screen: the cover comes into view
          const cover = copy.box.getBoundingClientRect();
          const view = lane.getBoundingClientRect();
          const by = Math.max(0, cover.right + 12 - view.right) || Math.min(0, cover.left - 12 - view.left);
          if (by && lane.scrollWidth > lane.clientWidth) lane.scrollBy({ left: by, behavior: animate ? "smooth" : "instant" });
        },
        () => {}
      );
    foot.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: ms, fill: "forwards" });
    if (!animate) return;
    // the books on either side rock into the gap and stand up again
    for (const [side, by] of [
      [vol.previousElementSibling, 2.2],
      [vol.nextElementSibling, -1.8],
    ]) {
      if (!side || side.matches(".is-draft, .is-lean, .is-out")) continue;
      side.animate([{ rotate: "0deg" }, { rotate: `${by}deg`, offset: 0.45 }, { rotate: `${-by * 0.3}deg`, offset: 0.75 }, { rotate: "0deg" }], {
        duration: ms * 0.84,
        delay: ms * 0.12,
        easing: "ease-in-out",
      });
    }
  }

  function discard(vol) {
    turned.get(vol)?.box.remove();
    turned.delete(vol);
    vol.classList.remove("is-out", "is-turned");
  }

  function putBack(book) {
    const vol = book.parentElement;
    const copy = turned.get(vol);
    if (!copy) return;
    copy.box.classList.remove("is-set");
    const from = getComputedStyle(copy.solid).transform;
    vol.style.setProperty("--turn", "340ms");
    vol.classList.remove("is-turned");
    [copy.solid, copy.foot].forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
    copy.solid
      .animate(
        [
          { transform: from, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
          { transform: pose(46, -4, -6), offset: 0.62, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
          { transform: pose(0, 0, 0) },
        ],
        { duration: 360, fill: "forwards" }
      )
      .finished.then(
        () => discard(vol),
        () => {} // taken out again before it stood
      );
  }

  // at another width the books are others: the turned one is measured afresh
  let pageWidth = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === pageWidth) return;
    pageWidth = innerWidth;
    [...turned.keys()].forEach((vol) => {
      shelf.classList.add("is-still");
      discard(vol);
      const book = vol.querySelector(".ps-book");
      if (book.dataset.topic === current) takeOut(book, false);
      void vol.offsetWidth;
      shelf.classList.remove("is-still");
    });
  });

  function select(topic, animate = true) {
    if (topic === current) return;
    const open = bookOf(current);
    if (open) {
      open.parentElement.classList.add("is-settling");
      setTimeout(() => open.parentElement.classList.remove("is-settling"), 520);
      putBack(open);
    }
    current = topic;
    books.forEach((book) => book.setAttribute("aria-pressed", String(book.dataset.topic === topic)));
    if (topic) takeOut(bookOf(topic), animate);
    shelf.classList.toggle("is-filtered", !!topic);
    status.textContent = topic ? bookOf(topic).getAttribute("aria-label") : "All papers";
    clearTimeout(timer);
    fades.forEach((animation) => animation.cancel());
    fades = [];
    if (!animate || calm.matches) {
      slides.forEach((animation) => animation.cancel());
      slides = [];
      return apply();
    }
    // first the rows that go fade where they are, then the list closes up
    const leaving = items.filter((item) => topic && !item.hidden && !has(item, topic) && onScreen(item.getBoundingClientRect()));
    fades = leaving.map((item) => item.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: "forwards" }));
    timer = setTimeout(settle, leaving.length ? 130 : 0);
  }

  // the address carries the topic, so it can be shared
  function address(topic) {
    const url = new URL(location.href);
    if (topic) {
      url.searchParams.set("topic", topic);
      url.hash = "";
    } else {
      url.searchParams.delete("topic");
    }
    history.replaceState(history.state, "", url);
  }

  function choose(topic) {
    address(topic);
    select(topic);
  }

  // The list as the address has it, on arrival and after Back: its topic, unless it links to a paper
  // outside that topic. A link to one paper always shows it.
  function follow() {
    const before = current;
    const asked = bookOf(new URLSearchParams(location.search).get("topic"));
    const target = [...document.querySelectorAll(".publications .pub")].find((pub) => "#" + pub.id === location.hash);
    const fits = asked && (!target || has(target.closest("li"), asked.dataset.topic));
    if (asked && !fits) address("");
    if (fits && !target && asked.dataset.topic !== before) asked.scrollIntoView({ block: "nearest", inline: "nearest" });
    select(fits ? asked.dataset.topic : "", false);
    if (target && current !== before) target.scrollIntoView();
  }

  shelf.addEventListener("click", (event) => {
    const book = event.target.closest(".ps-book");
    if (book) {
      book.scrollIntoView({ block: "nearest", inline: "nearest" });
      choose(current === book.dataset.topic ? "" : book.dataset.topic);
    }
  });
  // in the capture phase, before the handler that closes the menu on the same key
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !current) return;
      if (document.querySelector(".dropdown-menu.show, .navbar-collapse.show")) return;
      choose("");
    },
    true
  );
  window.addEventListener("popstate", follow); // also comes with a change of the hash
  follow();
})();
