document.addEventListener("input", (event) => {
  if (!event.target.matches(".pf-wipe")) return;
  const slider = event.target;
  slider.closest(".pf-compare").style.setProperty("--reveal", slider.value + "%");
  const description = slider.value === "0" ? "Original output" : slider.value + "% of edited output revealed";
  slider.setAttribute("aria-valuetext", description);
});

document.addEventListener("click", (event) => {
  const mask = event.target.closest(".pf-mask");
  if (mask) {
    const reveal = mask.getAttribute("aria-pressed") === "false";
    mask.setAttribute("aria-pressed", String(reveal));
    mask.setAttribute("aria-label", reveal ? "Mask the item again" : "Reveal the masked item");
    mask.querySelector(".pf-concealed").hidden = reveal;
    mask.querySelector(".pf-revealed").hidden = !reveal;
    mask.closest(".pf-cloze").classList.toggle("pf-solved", reveal);
  }

  const replay = event.target.closest(".pf-replay");
  if (replay) {
    const protocol = replay.closest(".pub-plate").querySelector(".pf-protocol");
    for (const animation of protocol.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  }
});
