(() => {
  const atlas = document.querySelector(".pub-atlas");
  if (!atlas) return;

  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const items = [];
  let active;
  let pinned = false;
  let timer;

  function close(restoreFocus = false) {
    clearTimeout(timer);
    if (!active) return;
    const { plate, ref } = active;
    active = null;
    pinned = false;
    if (restoreFocus || plate.contains(document.activeElement)) ref.focus({ preventScroll: true });
    plate.hidden = true;
    plate.removeAttribute("data-playing");
    ref.setAttribute("aria-expanded", "false");
  }

  function open(item, pin = false) {
    clearTimeout(timer);
    if (item !== active) {
      close();
      active = item;
      item.plate.hidden = false;
      item.plate.setAttribute("data-playing", "");
      item.ref.setAttribute("aria-expanded", "true");
    }
    pinned ||= pin;
  }

  for (const ref of atlas.querySelectorAll(".pub-figure-ref")) {
    const paper = ref.closest(".pub");
    const plate = document.getElementById(ref.getAttribute("aria-controls"));
    const item = { paper, ref, plate };
    items.push(item);
    ref.hidden = false;

    const title = ref.closest(".title");
    title.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch" || !hover.matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => open(item), 260);
    });
    title.addEventListener("pointerleave", () => {
      if (active !== item) clearTimeout(timer);
    });
    paper.addEventListener("pointerenter", () => clearTimeout(timer));
    paper.addEventListener("pointerleave", () => {
      if (active !== item || pinned) return;
      timer = setTimeout(() => close(), 450);
    });
    ref.addEventListener("click", (event) => {
      if (active === item && pinned) return close();
      open(item, true);
      if (event.detail === 0) plate.focus();
    });
    paper.querySelector(".links .abstract")?.addEventListener("click", () => {
      if (active === item) open(item, true);
    });
    plate.querySelector(".pub-plate-close").addEventListener("click", () => close(true));
    plate.addEventListener("focusin", () => open(item, true));
  }

  function openFromHash() {
    const item = items.find(({ paper }) => "#" + paper.id === location.hash);
    if (item) open(item, true);
    else close();
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && active) close(active.plate.contains(document.activeElement));
  });
  document.addEventListener("pointerdown", (event) => {
    if (active && !active.paper.contains(event.target)) close();
  });
})();
