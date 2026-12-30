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



(() => {
  const hero = document.querySelector('.hero');
  const slides = [...document.querySelectorAll('.hero-bg [data-hero-slide]')];
  const controls = hero?.querySelector('.hero-carousel-controls');
  if (!hero || slides.length < 2 || !controls) return;
  const previous = controls.querySelector('[data-hero-prev]');
  const next = controls.querySelector('[data-hero-next]');
  if (!previous || !next) return;

  hero.classList.add('has-hero-carousel');
  let current = Math.max(0, slides.findIndex(image => image.classList.contains('on')));
  let timer = null;
  let changing = false;
  let pointerInside = false;
  let focusInside = false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const show = async direction => {
    if (changing) return;
    changing = true;
    const index = (current + direction + slides.length) % slides.length;
    const image = slides[index];
    if (!image.getAttribute('src') && image.dataset.src) image.src = image.dataset.src;
    try {
      if (!image.complete) await new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', reject, { once: true });
        if (image.complete) image.naturalWidth ? resolve() : reject(new Error('Image failed to load'));
      });
    } catch { changing = false; return; }
    if (!image.naturalWidth) { changing = false; return; }
    slides[current].classList.remove('on');
    image.classList.add('on');
    current = index;
    changing = false;
  };

  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const start = () => {
    if (reducedMotion || document.hidden || pointerInside || focusInside || timer) return;
    timer = setInterval(() => show(1), 7000);
  };
  previous.addEventListener('click', () => { stop(); show(-1).then(start); });
  next.addEventListener('click', () => { stop(); show(1).then(start); });
  hero.addEventListener('pointerenter', () => { pointerInside = true; stop(); });
  hero.addEventListener('pointerleave', () => { pointerInside = false; start(); });
  hero.addEventListener('focusin', () => { focusInside = true; stop(); });
  hero.addEventListener('focusout', event => {
    if (!hero.contains(event.relatedTarget)) focusInside = false;
    start();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  start();
})();

(() => {
  const scene = document.querySelector('[data-footer-scene]');
  const video = scene?.querySelector('video[data-src]');
  if (!scene || !video) return;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (reducedMotion || connection?.saveData) return;

  let started = false;
  let observer = null;
  const loadVideo = () => {
    if (started) return;
    started = true;
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    video.addEventListener('canplay', () => video.play().catch(() => {}), { once: true });
    video.src = video.dataset.src;
    video.load();
    observer?.disconnect();
    window.removeEventListener('scroll', checkNear, passiveScroll);
    window.removeEventListener('resize', checkNear);
  };
  const checkNear = () => {
    if (started) return;
    const rect = scene.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 220 && rect.bottom >= -220) loadVideo();
  };
  const passiveScroll = { passive: true };

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadVideo();
    }, { rootMargin: '220px 0px' });
    observer.observe(scene);
  }
  window.addEventListener('scroll', checkNear, passiveScroll);
  window.addEventListener('resize', checkNear);
  checkNear();
})();
