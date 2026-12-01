{
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (const shelf of document.querySelectorAll('.ad-clip .is-long')) {
    const button = (cls, label, path, way) => {
      const b = document.createElement('button');
      b.className = 'ac-go ' + cls; b.type = 'button'; b.setAttribute('aria-label', label);
      b.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${path}"/></svg>`;
      b.onclick = () => shelf.scrollBy({ left: way * shelf.clientWidth * .8, behavior: calm ? 'instant' : 'smooth' });
      shelf.parentNode.append(b); return b;
    };
    const back = button('is-back', 'Earlier papers', 'M10 3 5 8l5 5', -1), more = button('is-more', 'More papers', 'm6 3 5 5-5 5', 1);
    const state = () => { back.ariaDisabled = shelf.scrollLeft < 2; more.ariaDisabled = shelf.scrollLeft > shelf.scrollWidth - shelf.clientWidth - 2; };
    shelf.addEventListener('scroll', state, { passive: true }); new ResizeObserver(state).observe(shelf); state();
  }
}
