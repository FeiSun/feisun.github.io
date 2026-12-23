// What is pressed goes along: a mark in Figure 1 of News lands beside its item and stays there while
// the item is the one in the address. A link with data-follow takes the picture it names along, to
// the same picture at its goal. Nothing else moves on its own; the page slides to its new place
// under them. Without view transitions the link simply jumps.
// Styles: _sass/_follow.scss.
(() => {
  const root = document.documentElement;
  if (!document.startViewTransition) return;

  function beside(item, mark) {
    item.querySelector(".nf-here")?.remove();
    const here = document.createElement("i");
    here.className = `nf-here nw-g ${[...mark.classList].find((name) => name.startsWith("nw-g--"))}`;
    here.ariaHidden = "true";
    item.append(here);
    return here;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a.nf-mark, a[data-follow]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const goal = document.getElementById(link.hash.slice(1));
    if (!goal) return;
    event.preventDefault();
    const isMark = link.matches(".nf-mark");
    const piece = isMark ? link : link.querySelector(link.dataset.follow);
    const from = scrollY;
    let landed = null;
    piece.style.viewTransitionName = "follow-piece";
    root.style.setProperty("--follow-hop", isMark ? 2.2 : 1.25);
    root.classList.add("is-following");
    const transition = (window.liveTransition = document.startViewTransition(() => {
      piece.style.viewTransitionName = "";
      location.hash = link.hash;
      goal.scrollIntoView({ behavior: "instant", block: "start" });
      landed = isMark ? beside(goal, link) : goal.querySelector(link.dataset.follow);
      landed.style.viewTransitionName = "follow-piece";
      // more than a screen away the two views only pass each other
      const by = scrollY - from;
      const far = Math.abs(by) > innerHeight * 0.92;
      root.classList.toggle("is-far", far);
      root.style.setProperty("--follow-by", `${far ? Math.sign(by) * 70 : by}px`);
    }));
    const done = () => {
      if (window.liveTransition === transition) window.liveTransition = null;
      piece.style.viewTransitionName = "";
      if (landed) landed.style.viewTransitionName = "";
      root.classList.remove("is-following", "is-far");
      if (isMark && landed)
        landed.animate([{ boxShadow: "0 0 0 0 color-mix(in srgb, currentColor 45%, transparent)" }, { boxShadow: "0 0 0 11px transparent" }], {
          duration: 520,
          easing: "ease-out",
        });
    };
    transition.finished.then(done, done);
  });
})();
