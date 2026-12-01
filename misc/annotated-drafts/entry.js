{
  const base = document.currentScript.dataset.base;
  for (const a of document.querySelectorAll('.ad-book')) {
    const { slug, n, color, title, venue } = a.dataset, host = document.createElement('span');
    host.setAttribute('aria-hidden', 'true'); a.replaceChildren(host);
    const leaves = Array.from({ length: 5 }, (_, i) => `${base}${slug}-${i + 1}.webp`);
    const b = Booklet(host, { color, title, venue, count: `${n} drafts`, leaves });
    const look = () => b.open(a.matches(':hover, :focus-visible'));
    for (const e of ['pointerenter', 'pointerleave', 'focus', 'blur']) a.addEventListener(e, look);
  }
}
