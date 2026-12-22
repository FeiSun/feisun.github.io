(() => {
  document.querySelectorAll('.fm-avatar img').forEach((photo) => {
    const fallback = () => { photo.hidden = true; };
    photo.addEventListener('error', fallback);
    if (photo.complete && photo.naturalWidth === 0) fallback();
  });

  document.querySelectorAll('[data-erasure]').forEach((figure) => {
    const controls = figure.querySelector('[data-erasure-controls]');
    const buttons = controls.querySelectorAll('button');
    controls.hidden = false;
    buttons.forEach((button) => button.addEventListener('click', () => {
      const after = button.dataset.state === 'after';
      figure.classList.toggle('is-after', after);
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    }));
  });
})();
