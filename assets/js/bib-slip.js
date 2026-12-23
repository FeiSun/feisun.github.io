// Bib comes on a slip of paper, drawn out from under its entry and put back there. Copying it puts
// the day's stamp on the slip. common.js opens and closes the panels, copy_code.js copies; this file
// only moves and stamps. Styles: _sass/_bib_slip.scss.
(() => {
  const publications = document.querySelector(".publications");
  if (!publications) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Every field is a line of its own, so that what does not fit goes on under its own beginning.
  function setLines(code) {
    if (code.querySelector(".slip-line")) return;
    const lines = [];
    const next = () => {
      lines.push(document.createElement("span"));
      lines.at(-1).className = "slip-line";
    };
    next();
    [...code.childNodes].forEach((node) =>
      node.textContent.split("\n").forEach((text, i) => {
        if (i) next();
        if (!text) return;
        const piece = node.cloneNode(false);
        piece.textContent = text;
        lines.at(-1).append(piece);
      })
    );
    code.replaceChildren(...lines.filter((line) => line.textContent));
  }

  // the script's own movements; the style sheet's transition, which hides a closed panel late, is left alone
  const moves = (element) => element.getAnimations().filter((animation) => !(animation instanceof CSSTransition));

  // The slip and the list below it move as one.
  new MutationObserver((changes) =>
    changes.forEach(({ target: panel, oldValue }) => {
      if (!panel.matches("li .hidden")) return;
      const open = panel.classList.contains("open");
      if (open === /\bopen\b/.test(oldValue)) return;
      const slip = panel.querySelector("figure");
      if (open && slip) setLines(slip.querySelector("code"));
      if (calm.matches) return;
      const full = panel.scrollHeight + panel.offsetHeight - panel.clientHeight; // with its frame, if it has one
      const from = moves(panel).length ? panel.getBoundingClientRect().height : open ? 0 : full;
      const to = open ? full : 0;
      const timing = { duration: open ? 420 : 280, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
      [panel, slip].forEach((element) => element && moves(element).forEach((animation) => animation.cancel()));
      panel.animate([{ maxHeight: `${from}px` }, { maxHeight: `${to}px` }], timing);
      slip?.animate([{ transform: `translateY(${from - full}px)` }, { transform: `translateY(${to - full}px)` }], timing);
    })
  ).observe(publications, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class"] });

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
