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




// Carousels: advance on their own unless the visitor is using them or prefers less motion.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.crs').forEach(c => {
  const track = c.querySelector('.track'), pause = c.querySelector('[data-pause]');
  let stopped = still, held = false;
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
  if (still) pause.hidden = true;
  pause.onclick = () => { stopped = !stopped; pause.textContent = stopped ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', stopped); };
  c.addEventListener('mouseenter', () => held = true); c.addEventListener('mouseleave', () => held = false);
  track.addEventListener('focusin', () => held = true); track.addEventListener('focusout', () => held = false);
  track.addEventListener('touchstart', () => { held = true; clearTimeout(c.t); c.t = setTimeout(() => held = false, 8000); }, {passive: true});
  setInterval(() => { if (!stopped && !held && !document.hidden) go(1); }, 4500);
});

const themeBtn = document.querySelector('.theme'), root = document.documentElement;
const setPressed = () => themeBtn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
setPressed();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  setPressed();
});

// Background pictures behind the home headline. A picture that fails to load is removed.
const bg = document.querySelector('.hero-bg');
if (bg) {
  bg.querySelectorAll('img').forEach(i => i.addEventListener('error', () => i.remove()));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let at = 0;
    bg.querySelectorAll('img').forEach(i => i.loading = 'eager');
    setInterval(() => {
      const all = [...bg.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth);
      if (document.hidden || all.length < 2) return;
      at = (at + 1) % all.length;
      bg.querySelectorAll('img').forEach(i => i.classList.toggle('on', i === all[at]));
    }, 5000);
  }
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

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

const mqStop = document.querySelector('.mq-stop');
if (mqStop) mqStop.addEventListener('click', () => {
  const on = mqStop.parentElement.classList.toggle('stop');
  mqStop.setAttribute('aria-pressed', on);
  mqStop.textContent = on ? 'Play' : 'Pause';
});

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
