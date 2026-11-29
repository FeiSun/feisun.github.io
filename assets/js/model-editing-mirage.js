(() => {
  const figure = document.querySelector(".me-feature .me-mirage-protocol");
  if (!figure) return;

  const viewport = figure.querySelector(".me-mirage-view");
  const stage = figure.querySelector(".me-mirage-stage");
  const switcher = figure.querySelector(".me-mirage-panel-switch");
  const panels = [...switcher.querySelectorAll("button")];
  panels.forEach((button, index) => {
    button.addEventListener("click", () => {
      viewport.scrollLeft = index * (viewport.scrollWidth - viewport.clientWidth);
    });
  });
  viewport.addEventListener("scroll", () => {
    const secondPanel = viewport.scrollLeft > (viewport.scrollWidth - viewport.clientWidth) / 2;
    panels.forEach((button, index) => button.setAttribute("aria-pressed", String(index === Number(secondPanel))));
  }, { passive: true });
  switcher.hidden = false;

  const controls = figure.querySelector(".me-mirage-playback");
  const play = controls.querySelector("button");
  const playLabel = play.querySelector("span");
  const progress = controls.querySelector("input");
  const clock = controls.querySelector(".me-mirage-clock");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // The last second of the SVG's loop fades back to the opening frame.
  const end = Number(progress.max);
  const object = document.createElement("object");
  object.type = "image/svg+xml";
  object.data = stage.dataset.animation;
  object.tabIndex = -1;
  object.setAttribute("aria-hidden", "true");

  object.addEventListener("load", () => {
    const svg = object.contentDocument?.documentElement;
    if (!svg || typeof svg.pauseAnimations !== "function") return;

    let frame;
    function refresh() {
      cancelAnimationFrame(frame);
      const time = Math.min(svg.getCurrentTime(), end);
      if (time >= end) {
        svg.pauseAnimations();
        svg.setCurrentTime(end);
      }
      progress.value = time;
      clock.textContent = `${Math.floor(time)} / ${end} s`;
      let action = "play";
      let label = time > 0 ? "Resume" : "Play figure";
      if (!svg.animationsPaused()) {
        action = "pause";
        label = "Pause";
        frame = requestAnimationFrame(refresh);
      } else if (time >= end) {
        action = "replay";
        label = "Replay";
      }
      if (play.dataset.action !== action) play.dataset.action = action;
      if (playLabel.textContent !== label) playLabel.textContent = label;
    }
    function showAnimation() {
      svg.classList.add("motion-enabled");
      stage.classList.add("me-mirage-playing");
    }
    function reset() {
      svg.pauseAnimations();
      svg.setCurrentTime(0);
      svg.classList.remove("motion-enabled");
      stage.classList.remove("me-mirage-playing");
      refresh();
    }
    play.addEventListener("click", () => {
      if (svg.animationsPaused()) {
        showAnimation();
        if (svg.getCurrentTime() >= end) svg.setCurrentTime(0);
        svg.unpauseAnimations();
      } else {
        svg.pauseAnimations();
      }
      refresh();
    });
    progress.addEventListener("input", () => {
      showAnimation();
      svg.pauseAnimations();
      svg.setCurrentTime(Number(progress.value));
      refresh();
    });
    motion.addEventListener("change", reset);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        svg.pauseAnimations();
        refresh();
      }
    });
    reset();
    controls.hidden = false;
  }, { once: true });
  stage.append(object);
})();
