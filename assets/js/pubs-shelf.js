(function () {
  const shelf = document.querySelector(".ps");
  const books = [...shelf.querySelectorAll(".ps-book")];
  const items = [...document.querySelectorAll(".publications li[data-topics]")];
  const groups = [...document.querySelectorAll(".publications h2.bibliography")].map((heading) => {
    let list = heading.nextElementSibling;
    while (list && list.tagName !== "OL") list = list.nextElementSibling;
    return { heading, list };
  });
  const line = document.querySelector(".ps-now");
  const status = line.querySelector(".ps-status");
  const clear = line.querySelector(".ps-clear");
  let current = "";

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const has = (item, topic) => item.dataset.topics.split(" ").includes(topic);
  const bookOf = (topic) => books.find((book) => book.dataset.topic === topic);
  const moved = [line, ...items, ...groups.map((group) => group.heading)];
  const onScreen = (rect) => rect.height && rect.bottom > 0 && rect.top < innerHeight;
  let fades = [];
  let slides = [];
  let timer = 0;

  // The line above the list: topic, count, and a way back. The address carries the topic, so it can be shared.
  function show(topic) {
    const book = bookOf(topic);
    line.classList.toggle("is-on", !!book);
    clear.hidden = !book;
    const url = new URL(location.href);
    if (book) {
      const [, name, count] = book.getAttribute("aria-label").match(/^(.*), (\d+ papers?)$/);
      const title = document.createElement("b");
      title.textContent = name;
      status.replaceChildren(title, " " + count);
      ["--mark", "--mark-dark"].forEach((mark) => line.style.setProperty(mark, book.parentElement.style.getPropertyValue(mark) || "transparent"));
      url.searchParams.set("topic", topic);
      url.hash = "";
    } else {
      status.textContent = "All papers";
      url.searchParams.delete("topic");
    }
    history.replaceState(history.state, "", url);
  }

  function apply() {
    show(current);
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

  function select(topic, animate = true) {
    if (topic === current) return;
    const open = bookOf(current);
    if (open) {
      open.parentElement.classList.add("is-settling");
      setTimeout(() => open.parentElement.classList.remove("is-settling"), 520);
    }
    current = topic;
    books.forEach((book) => book.setAttribute("aria-pressed", String(book.dataset.topic === topic)));
    shelf.classList.toggle("is-filtered", !!topic);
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

  // a link to one paper always shows it
  function showTarget() {
    const target = [...document.querySelectorAll(".publications .pub")].find((pub) => "#" + pub.id === location.hash);
    if (target && target.closest("li[hidden]")) {
      select("", false);
      target.scrollIntoView();
    }
  }

  shelf.addEventListener("click", (event) => {
    const book = event.target.closest(".ps-book");
    if (book) {
      book.scrollIntoView({ block: "nearest", inline: "nearest" });
      select(current === book.dataset.topic ? "" : book.dataset.topic);
    }
  });
  clear.addEventListener("click", () => {
    const book = bookOf(current);
    select("");
    book.focus({ preventScroll: true });
  });
  // in the capture phase, before the handler that closes the menu on the same key
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !current) return;
      if (document.querySelector(".dropdown-menu.show, .navbar-collapse.show")) return;
      if (document.activeElement === clear) clear.click();
      else select("");
    },
    true
  );
  window.addEventListener("hashchange", showTarget);

  // a shared link opens on its topic; a link to one paper goes to the paper
  const asked = bookOf(new URLSearchParams(location.search).get("topic"));
  if (asked && !location.hash) {
    asked.scrollIntoView({ block: "nearest", inline: "nearest" });
    select(asked.dataset.topic, false);
  }
})();
