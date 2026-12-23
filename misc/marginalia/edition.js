// Match the site switcher without loading third-party scripts on the writing desk.
(() => {
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  let mode;
  try { mode = localStorage.getItem('theme'); } catch {}
  if (mode !== 'light' && mode !== 'dark') mode = 'system';
  function update() {
    root.dataset.theme = mode === 'system' ? (dark.matches ? 'dark' : 'light') : mode;
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'dark' ? '#1d1c1a' : '#fffef9';
  }
  root.lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh-CN';
  update();
  dark.addEventListener('change', update);
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('#navbar');
    const toggle = bar.querySelector('.navbar-toggler');
    const links = bar.querySelector('#navbarNav');
    const progress = document.querySelector('#progress');
    const desktop = matchMedia('(min-width: 992px)');
    function expand(open) {
      links.classList.toggle('show', open);
      toggle.classList.toggle('collapsed', !open);
      toggle.setAttribute('aria-expanded', open);
    }
    toggle.onclick = () => expand(!links.classList.contains('show'));
    desktop.addEventListener('change', () => expand(false));
    document.addEventListener('pointerdown', e => {
      if (links.classList.contains('show') && !bar.contains(e.target)) expand(false);
    });
    bar.addEventListener('focusout', e => {
      if (e.relatedTarget && !bar.contains(e.relatedTarget)) expand(false);
    });
    bar.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('show')) {
        expand(false);
        toggle.focus();
      }
    });
    bar.querySelector('#light-toggle').onclick = () => {
      mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (mode === (dark.matches ? 'dark' : 'light')) mode = 'system';
      try { localStorage.setItem('theme', mode); } catch {}
      update();
    };
    function measureHeader() {
      if (!links.classList.contains('show')) root.style.setProperty('--site-top', bar.offsetHeight + 'px');
    }
    measureHeader();
    new ResizeObserver(measureHeader).observe(bar);
    if (progress) {
      function readProgress() {
        progress.max = Math.max(1, root.scrollHeight - innerHeight);
        progress.value = scrollY;
      }
      addEventListener('scroll', readProgress, {passive: true});
      new ResizeObserver(readProgress).observe(document.body);
      readProgress();
    }
  });
})();
