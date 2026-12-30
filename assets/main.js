// Put your WhatsApp number here: country code + number, digits only (e.g. 2567XXXXXXXX).
const WHATSAPP = '';
const EMAIL = 'kastineaugak@gmail.com';
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

const burger = document.querySelector('.burger'), nav = document.querySelector('nav');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('on')));
document.querySelectorAll('.sub-t').forEach(b => b.addEventListener('click', () =>
  b.setAttribute('aria-expanded', b.parentElement.classList.toggle('open'))));
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  nav.classList.remove('on'); document.querySelectorAll('li.open').forEach(li => li.classList.remove('open'));
  document.activeElement.blur();
});

if (WHATSAPP) document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = waLink('Hello Averse, I would like to talk about a project.'); a.target = '_blank'; a.rel = 'noopener';
});
const waNote = document.getElementById('wa-note');
if (waNote && WHATSAPP) waNote.textContent = 'Opens a chat with the studio.';

const form = document.getElementById('inquiry');
if (form) {
  const plan = new URLSearchParams(location.search).get('plan');
  if (plan && [...form.plan.options].some(o => o.value === plan)) form.plan.value = plan;
  const q = new URLSearchParams(location.search);
  if (q.get('service')) form.service.value = q.get('service');
  // Only the service selection is carried from the homepage; project details stay on the contact page.
  // There is no server: we prepare the message and the visitor sends it from their own app.
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const body = `Name: ${d.get('name')}\nReply to: ${d.get('email')}\nPhone: ${d.get('phone')}\nService: ${d.get('service')}\nBudget: ${d.get('budget')}\nPackage: ${d.get('plan')}\n\n${d.get('message')}`;
    document.getElementById('msg').value = body;
    document.getElementById('mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project inquiry: ' + d.get('plan'))}&body=${encodeURIComponent(body)}`;
    if (WHATSAPP) { const w = document.getElementById('wasend'); w.href = waLink(body); w.hidden = false; }
    const out = document.getElementById('out'); out.classList.add('on'); out.scrollIntoView({block: 'nearest'});
  });
}




// Carousels are intentionally user-controlled: no automatic movement.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.crs').forEach(c => {
  const track = c.querySelector('.track');
  const slides = () => [...track.children];
  const go = dir => {
    const all = slides(); if (all.length < 2) return;
    const step = all[1].offsetLeft - all[0].offsetLeft, end = track.scrollWidth - track.clientWidth;
    let x = track.scrollLeft + dir * step;
    if (dir > 0 && track.scrollLeft >= end - 5) x = 0;
    if (dir < 0 && track.scrollLeft <= 5) x = end;
    track.scrollTo({left: x, behavior: still ? 'auto' : 'smooth'});
  };
  // A slide whose picture cannot load is dropped rather than shown empty.
  track.querySelectorAll('figure img').forEach(i => {
    const drop = () => i.closest('.slide').remove();
    if (i.complete && !i.naturalWidth && i.loading !== 'lazy') drop(); else i.addEventListener('error', drop);
  });
  c.querySelector('[data-prev]').onclick = () => go(-1);
  c.querySelector('[data-next]').onclick = () => go(1);
});

const themeBtn = document.querySelector('.theme'), root = document.documentElement;
const setPressed = () => themeBtn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
setPressed();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  setPressed();
});

// Keep the homepage background still; no automatic image rotation.
const bg = document.querySelector('.hero-bg');
if (bg) bg.querySelectorAll('img').forEach(i => i.addEventListener('error', () => i.remove()));


// Help centre search: every word typed must appear in an article or answer. Nothing leaves the browser.
const q = document.getElementById('q');
if (q) {
  const rows = [...document.querySelectorAll('#results [data-k]')];
  const run = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    rows.forEach(r => { r.hidden = !words.every(w => r.dataset.k.includes(w)); if (words.length && !r.hidden) n++; });
    document.getElementById('results').hidden = !words.length;
    document.getElementById('browse').hidden = !!words.length;
    document.getElementById('rcount').textContent = `${n} result${n === 1 ? '' : 's'}`;
    document.getElementById('none').hidden = n > 0;
  };
  q.value = new URLSearchParams(location.search).get('q') || '';
  q.addEventListener('input', run);
  document.getElementById('hsearch').addEventListener('submit', e => { e.preventDefault(); run(); });
  run();
}

// Article feedback is not collected anywhere, so a "No" offers to email the studio.
document.querySelectorAll('.feedback').forEach(box => box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const said = box.querySelector('.said');
  if (b.dataset.v === 'yes') { said.textContent = 'Good to hear. Your answer stays on this device and is not sent.'; return; }
  said.innerHTML = `Tell us what was missing: <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Help article: ' + box.dataset.title)}">email the studio</a>.`;
})));

// Join form: there is no server, so the answers become an email the applicant sends.
const apply = document.getElementById('apply-form');
if (apply) apply.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(apply), names = [...new Set(d.keys())];
  if (!names.includes('stack')) names.push('stack');
  const body = names.map(n => `${n === 'stack' ? 'Skills' : n}: ${d.getAll(n).join(', ') || '-'}`).join('\n');
  document.getElementById('apply-msg').value = body;
  document.getElementById('apply-mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Application to join: ' + d.get('Name'))}&body=${encodeURIComponent(body)}`;
  const out = document.getElementById('apply-out'); out.hidden = false; out.scrollIntoView({block: 'nearest'});
});

// Progressive scroll reveals: only non-interactive headings and introductory copy are animated.
// Nothing is hidden until JavaScript and IntersectionObserver are both available.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const revealStyle = document.createElement('style');
  revealStyle.dataset.averseReveal = '';
  revealStyle.textContent = `
    [data-averse-reveal] { opacity: 0; transform: translate3d(var(--averse-x, 0), var(--averse-y, 0), 0); transition: opacity 460ms ease-out, transform 460ms cubic-bezier(.2,.7,.2,1); }
    [data-averse-reveal].is-visible { opacity: 1; transform: translate3d(0,0,0); }
    @media (prefers-reduced-motion: reduce) { [data-averse-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; } }
  `;
  const targets = [...document.querySelectorAll('main > section:not(.hero) h2, main > section:not(.hero) p.intro')]
    .filter(el => !el.querySelector('a,button,input,select,textarea,[tabindex]'));
  if (!targets.length) return;
  let observer;
  try {
    observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    document.head.append(revealStyle);
    targets.forEach((el, index) => {
      const direction = index % 3;
      el.style.setProperty('--averse-x', direction === 0 ? '-18px' : direction === 1 ? '18px' : '0');
      el.style.setProperty('--averse-y', direction === 2 ? '-14px' : '0');
      el.style.transitionDelay = `${Math.min(index % 3 * 45, 90)}ms`;
      el.dataset.averseReveal = '';
      observer.observe(el);
    });
  } catch {
    observer?.disconnect();
    targets.forEach(el => { delete el.dataset.averseReveal; el.classList.remove('is-visible'); el.style.removeProperty('--averse-x'); el.style.removeProperty('--averse-y'); el.style.removeProperty('transition-delay'); });
    revealStyle.remove();
  }
})();

// Show the existing back-to-top link only after the hero has left the viewport.
(() => {
  const top = document.querySelector('.top-fab'), hero = document.querySelector('.hero');
  if (!top || !hero) return;
  top.hidden = true;
  top.style.display = 'none';
  top.setAttribute('aria-hidden', 'true');
  top.tabIndex = -1;
  const sync = () => {
    const shouldShow = hero.getBoundingClientRect().bottom <= 0 || document.activeElement === top;
    top.hidden = !shouldShow;
    top.style.display = shouldShow ? '' : 'none';
    top.setAttribute('aria-hidden', String(!shouldShow));
    top.tabIndex = shouldShow ? 0 : -1;
  };
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync, { passive: true });
  top.addEventListener('blur', sync);
  sync();
})();

// Keep the homepage loader name stable while its percentage counter runs.
(() => {
  const loader = document.querySelector('.loader'), label = loader?.querySelector('.box span');
  if (!label || !('MutationObserver' in window)) return;
  const keepName = new MutationObserver(() => { if (label.textContent !== 'Averse') label.textContent = 'Averse'; });
  keepName.observe(label, { childList: true, characterData: true, subtree: true });
  const removalWatch = new MutationObserver(() => {
    if (!loader.isConnected) { keepName.disconnect(); removalWatch.disconnect(); }
  });
  removalWatch.observe(loader.parentNode, { childList: true });
})();

// On phones the floating buttons would sit on top of form fields, so they step aside while a form is on screen.
const forms = document.querySelectorAll('#apply-form, #inquiry');
if (forms.length && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => document.body.classList.toggle('in-form', en.isIntersecting))).observe(forms[0]);

// Numbers count towards their value the first time they are seen; the page already holds the final figure.
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calmMotion && 'IntersectionObserver' in window) {
  const seenOnce = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    seenOnce.unobserve(en.target);
    const el = en.target, from = +el.dataset.from, to = +el.dataset.to, final = el.textContent, t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / 1800, 1), v = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      el.textContent = p === 1 ? final : final.includes(',') ? v.toLocaleString('en') : v;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), {threshold: .6});
  document.querySelectorAll('.count').forEach(el => seenOnce.observe(el));

  document.querySelectorAll('.type').forEach(box => {
    const word = box.dataset.word, shown = box.querySelector('[aria-hidden]');
    let n = 0, dir = 1;
    const tick = () => {
      shown.textContent = word.slice(0, n) || '\u200b';
      let wait = dir > 0 ? 160 : 80;
      if (n === word.length) { dir = -1; wait = 2200; } else if (n === 0) { dir = 1; wait = 500; }
      n += dir;
      setTimeout(tick, wait);
    };
    tick();
  });
}


// Averse page-specific footer motion. The video is decorative and never covers footer content.
(() => {
  const footer = document.querySelector('footer');
  if (!footer || footer.dataset.averseVideoReady === 'true') return;
  footer.dataset.averseVideoReady = 'true';
  footer.classList.add('averse-footer');
  footer.querySelectorAll('.footer-video, .footer-shade').forEach(el => el.remove());

  const page = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const clips = {
    'index.html': ['5725780','office'],
    'about.html': ['38855172','people'],
    'team.html': ['7989689','people'],
    'founders.html': ['36636985','people'],
    'moses-kamps.html': ['8201419','people'],
    'kastine-augak.html': ['6804109','technology'],
    'paul-byamukama.html': ['8632606','technology'],
    'services.html': ['6803583','technology'],
    'projects.html': ['8632604','technology'],
    'products.html': ['29451670','technology'],
    'pricing.html': ['26773217','business'],
    'journey.html': ['36636985','people'],
    'blog.html': ['8201419','learning'],
    'blog-why-averse.html': ['38855172','learning'],
    'blog-school-ict.html': ['8632604','learning'],
    'blog-how-we-build.html': ['6804109','learning'],
    'contact.html': ['7882916','business'],
    'join.html': ['7989689','people'],
    'support.html': ['5725780','business'],
    'help.html': ['8632606','learning'],
    'privacy.html': ['29451670','technology'],
    'terms.html': ['26773217','business'],
    'refunds.html': ['7882916','business'],
    'guide-web-design.html': ['6804109','technology'],
    'guide-seo.html': ['8632604','technology'],
    'guide-ecommerce.html': ['26773217','business'],
    'guide-digital-marketing.html': ['7882916','business'],
    'guide-custom-software.html': ['6803583','technology'],
    'help-start-project.html': ['38855172','people'],
    'help-choose-service.html': ['6803583','technology'],
    'help-prepare-content.html': ['8632604','learning'],
    'help-domain.html': ['29451670','technology'],
    'help-hosting.html': ['29451670','technology'],
    'help-email.html': ['7989689','business'],
    'help-publish.html': ['6804109','technology'],
    'help-use-site.html': ['8632606','learning'],
    'help-contact-form.html': ['7882916','business'],
    'help-offline.html': ['29451670','technology'],
    'help-jobora-search.html': ['26773217','business'],
    'help-jobora-account.html': ['7989689','business'],
    'help-somagpt.html': ['8632604','learning'],
    'help-iverifyai.html': ['6804109','technology'],
    'help-analytics.html': ['26773217','business'],
    'help-quotes.html': ['7882916','business'],
    'help-after-launch.html': ['38855172','people'],
    'help-site-down.html': ['29451670','technology'],
    'help-browser.html': ['8632606','learning'],
    'help-account-safety.html': ['6803583','technology'],
    'somagpt.html': ['8632604','learning'],
    'soma-analytics.html': ['26773217','business'],
    'jobora.html': ['7989689','business'],
    'iverifyai.html': ['6804109','technology']
  };
  const selected = clips[page] || clips['index.html'];
  const id = selected[0];
  const poster = 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1600';
  const layer = document.createElement('div');
  layer.className = 'footer-video';
  layer.style.backgroundImage = 'url("' + poster + '")';
  layer.setAttribute('aria-hidden','true');
  const video = document.createElement('video');
  video.muted = true; video.defaultMuted = true; video.loop = true;
  video.autoplay = true; video.playsInline = true; video.preload = 'none';
  video.setAttribute('muted',''); video.setAttribute('playsinline','');
  video.setAttribute('aria-hidden','true'); video.poster = poster;
  const source = document.createElement('source');
  source.src = id === '5725780'
    ? 'https://videos.pexels.com/video-files/5725780/5725780-hd_3840_2160_30fps.mp4'
    : 'https://videos.pexels.com/video-files/' + id + '/' + id + '-hd_1920_1080_25fps.mp4';
  source.type = 'video/mp4';
  video.append(source);
  video.addEventListener('playing', () => layer.classList.add('is-playing'), { once: true });
  video.addEventListener('error', () => { video.hidden = true; layer.classList.remove('is-playing'); }, { once: true });
  layer.append(video);
  const shade = document.createElement('div');
  shade.className = 'footer-shade'; shade.setAttribute('aria-hidden','true');
  footer.prepend(shade); footer.prepend(layer);
  const start = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        matchMedia('(prefers-reduced-data: reduce)').matches ||
        navigator.connection?.saveData) return;
    const play = video.play();
    if (play && typeof play.catch === 'function') play.catch(() => {});
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        start(); observer.disconnect();
      }
    }, {rootMargin:'180px'});
    observer.observe(footer);
  } else start();
})();


// Keep the human-readable sitemap beside the privacy link in the site-wide legal footer.
(() => {
  const legal = document.querySelector('footer .legal');
  const privacy = legal?.querySelector('a[href$="privacy.html"]');
  if (!legal || !privacy || legal.querySelector('a[href$="sitemap.html"]')) return;
  const link = document.createElement('a');
  link.href = 'sitemap.html';
  link.textContent = 'Sitemap';
  privacy.insertAdjacentText('afterend', ' · ');
  privacy.insertAdjacentElement('afterend', link);
})();
