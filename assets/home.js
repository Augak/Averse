const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const loader = document.querySelector('.loader');
let seen; try { seen = sessionStorage.getItem('seen'); } catch {}
if (seen || calm) loader.remove();
else {
  const count = loader.querySelector('i'), label = loader.querySelector('.box span'), t0 = performance.now();
  const tick = t => {
    const n = Math.min(100, Math.round((t - t0) / 16));
    count.textContent = n + '%';
    if (n < 100) return requestAnimationFrame(tick);
    label.textContent = 'Welcome'; count.textContent = '';
    setTimeout(() => loader.classList.add('out'), 350);
    setTimeout(() => loader.remove(), 1300);
    try { sessionStorage.setItem('seen', '1'); } catch {}
  };
  requestAnimationFrame(tick);
}

