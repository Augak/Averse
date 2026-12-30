(() => {
  const loader = document.querySelector('.loader');
  if (!loader) return;

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('seen') === '1'; } catch {}
  if (seen || reduced) { loader.remove(); return; }

  const count = loader.querySelector('i');
  if (!count) { loader.remove(); return; }
  const started = performance.now(), duration = 150;
  const tick = now => {
    const progress = Math.min((now - started) / duration, 1);
    count.textContent = Math.round(progress * 100) + '%';
    if (progress < 1) { requestAnimationFrame(tick); return; }
    loader.classList.add('out');
    setTimeout(() => loader.remove(), 150);
    try { sessionStorage.setItem('seen', '1'); } catch {}
  };
  requestAnimationFrame(tick);
})();

