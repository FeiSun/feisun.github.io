(() => {
  const figure = document.querySelector(".me-feature .locft-figure");
  if (!figure) return;

  const slider = figure.querySelector("input[type=range]");
  const controls = figure.querySelector(".locft-controls");
  const play = controls.querySelector("button");
  const playLabel = play.querySelector("span");
  const position = figure.querySelector(".locft-position");
  let timer = null;
  const ordinals = ["first", "second", "third"];
  const plots = Array.from(figure.querySelectorAll(".locft-plot"), (plot) => ({
    name: plot.querySelector("h4").textContent,
    order: plot.dataset.order.split(","),
    marks: plot.querySelectorAll("[data-update]"),
    label: plot.querySelector(".locft-visit-label"),
  }));

  function showUpdate() {
    const step = Number(slider.value);
    const summaries = [];
    for (const plot of plots) {
      const fact = plot.order[step - 1];
      const visits = plot.order.slice(0, step).filter((item) => item === fact).length;
      const visit = `Fact ${fact}, ${ordinals[visits - 1]} visit`;
      for (const mark of plot.marks) {
        const update = Number(mark.dataset.update);
        mark.classList.toggle("is-current", update === step);
        mark.classList.toggle("is-future", update > step);
      }
      plot.label.textContent = visit;
      plot.label.hidden = false;
      summaries.push(`${plot.name}: ${visit}`);
    }
    position.textContent = `${step} / ${slider.max}`;
    slider.setAttribute("aria-valuetext", `Update ${step} of ${slider.max}. ${summaries.join(". ")}.`);

    if (timer !== null) {
      play.dataset.action = "pause";
      playLabel.textContent = "Pause";
    } else if (step === Number(slider.max)) {
      play.dataset.action = "replay";
      playLabel.textContent = "Replay";
    } else {
      play.dataset.action = "play";
      playLabel.textContent = step === Number(slider.min) ? "Play steps" : "Resume";
    }
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    showUpdate();
  }

  play.addEventListener("click", () => {
    if (timer !== null) {
      pause();
      return;
    }
    if (slider.value === slider.max) slider.value = slider.min;
    timer = setInterval(() => {
      slider.stepUp();
      if (slider.value === slider.max) pause();
      else showUpdate();
    }, 1000);
    showUpdate();
  });
  slider.addEventListener("input", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer !== null) pause();
  });
  showUpdate();
  controls.hidden = false;
})();
