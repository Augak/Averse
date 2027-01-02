// Use one lightweight, repository-hosted footer image per page. No remote image service is required.
(() => {
  const footer = document.querySelector('footer');
  if (!footer || footer.querySelector('.footer-image')) return;
  footer.classList.add('averse-footer');
  const path = location.pathname.toLowerCase();
  const imageByPage = [
    [/moses-kamps/, 'moses-ncc.jpg'],
    [/kastine-augak/, 'kastine.jpg'],
    [/paul-byamukama/, 'image_7d098c07.jpg'],
    [/somagpt/, 'somagpt.jpg'],
    [/soma-analytics|analytics/, 'soma-analytics-dashboard.svg'],
    [/jobora/, 'jobora.jpg'],
    [/iverifyai/, 'iverifyai.jpg'],
    [/contact|support|join/, 'moses-ncc.jpg'],
    [/blog|guide|resource/, 'jobora.jpg'],
    [/service|pricing/, 'soma-analytics-dashboard.svg']
  ];
  const match = imageByPage.find(([pattern]) => pattern.test(path));
  const fallbackImages = ['image_7d098c07.jpg','somagpt.jpg','jobora.jpg','iverifyai.jpg','kastine.jpg'];
  const file = match ? match[1] : fallbackImages[[...path].reduce((n,c)=>n+c.charCodeAt(0),0)%fallbackImages.length];
  const script = document.querySelector('script[src*="assets/main.js"],script[src*="assets/js/main.js"]');
  if (!script) return;
  const scriptUrl = new URL(script.getAttribute('src'), location.href);
  const siteRoot = new URL(scriptUrl.pathname.endsWith('/assets/js/main.js') ? '../../' : '../', scriptUrl);
  const imageUrl = new URL('assets/img/' + file, siteRoot).href;
  const image = document.createElement('a');
  image.className = 'footer-image';
  image.href = siteRoot.href;
  image.setAttribute('aria-label', 'Averse home');
  image.setAttribute('title', 'Return to Averse home');
  footer.prepend(image);
  const loadFooterImage = () => { image.style.backgroundImage = 'url("' + imageUrl + '")'; };
  if ('IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { loadFooterImage(); footerObserver.disconnect(); }
    }, { rootMargin: '240px' });
    footerObserver.observe(footer);
  } else loadFooterImage();
})();


// Put your WhatsApp number here: country code + number, digits only (e.g. 2567XXXXXXXX).
const WHATSAPP = '256775991642';
const WHATSAPP_BUSINESS_GROUP_URL = 'https://chat.whatsapp.com/DRfy8Es1vZmEEKLu9Mpsku?s=cl&p=a&iam=2';
const EMAIL = 'hello@averse.site';
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

const burger = document.querySelector('.burger');
const nav = burger?.closest('header')?.querySelector('nav');
if (burger && nav) {
  const mobileNav = () => window.matchMedia('(max-width: 1100px)').matches;
  const setNavOpen = open => {
    nav.classList.toggle('on', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  const closeSubmenus = (escapeItem = null) => {
    nav.querySelectorAll('.sub-t').forEach(button => {
      const item = button.closest('li');
      item?.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
      if (item && item === escapeItem) item.classList.add('escape-closed');
    });
  };

  burger.addEventListener('click', () => {
    setNavOpen(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.querySelectorAll('.sub-t').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('li');
    if (!item) return;
    item.classList.remove('escape-closed');
    const open = !item.classList.contains('open');
    item.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  }));
  nav.querySelectorAll('li').forEach(item => item.addEventListener('pointerenter', () => {
    item.classList.remove('escape-closed');
  }));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (mobileNav() && burger.getAttribute('aria-expanded') === 'true') {
      closeSubmenus();
      setNavOpen(false);
    }
  }));
  document.addEventListener('click', event => {
    if (mobileNav() && burger.getAttribute('aria-expanded') === 'true' &&
        !nav.contains(event.target) && !burger.contains(event.target)) {
      closeSubmenus();
      setNavOpen(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (mobileNav() && burger.getAttribute('aria-expanded') === 'true') {
      closeSubmenus();
      setNavOpen(false);
      burger.focus();
      event.preventDefault();
      return;
    }
    const activeItem = event.target.closest?.('.sub')?.parentElement || event.target.closest?.('li');
    const hasSubmenu = activeItem?.querySelector(':scope > .sub');
    const openItems = [...nav.querySelectorAll('li.open')];
    const escapeItem = hasSubmenu ? activeItem : openItems.find(item => item.contains(event.target)) || openItems[0];
    if (hasSubmenu || openItems.length) {
      closeSubmenus(escapeItem);
      const trigger = escapeItem?.querySelector(':scope > .sub-t');
      trigger?.focus();
      event.preventDefault();
    }
  });
  window.addEventListener('resize', () => {
    if (!mobileNav() && burger.getAttribute('aria-expanded') === 'true') {
      setNavOpen(false);
      if (document.activeElement === burger) nav.querySelector('a')?.focus();
    }
  });
}


if (WHATSAPP_BUSINESS_GROUP_URL) document.querySelectorAll('a[data-wa], a.wa').forEach(a => {
  a.href = WHATSAPP_BUSINESS_GROUP_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', 'Join the Averse WhatsApp Business group');
  const label = a.querySelector('.sr-only');
  if (label) label.textContent = 'Join the Averse WhatsApp Business group';
});

// Place the WhatsApp Business group invitation as the final element at the bottom of every footer.
(() => {
  const footer = document.querySelector('footer.site-footer');
  if (!footer || footer.querySelector('.averse-wa-qr')) return;
  const section = document.createElement('section');
  section.className = 'averse-wa-qr';
  section.setAttribute('aria-labelledby', 'averse-wa-qr-title');
  const script = document.querySelector('script[src*="assets/main.js"]');
  const scriptUrl = script ? new URL(script.getAttribute('src'), location.href) : new URL('/assets/main.js', location.href);
  const siteRoot = new URL('../', scriptUrl);
  const logoUrl = new URL('assets/img/logo.png', siteRoot).href;
  const qrUrl = new URL('assets/img/averse-whatsapp-group-qr.svg', siteRoot).href;
  section.innerHTML = `<div class="averse-wa-qr-card"><div class="averse-wa-qr-brand"><img src="${logoUrl}" width="104" height="104" loading="lazy" decoding="async" alt="Averse logo"></div><h2 id="averse-wa-qr-title">Averse WhatsApp Business</h2><p class="averse-wa-qr-subtitle">WhatsApp Business</p><a class="averse-wa-qr-link" href="https://chat.whatsapp.com/DRfy8Es1vZmEEKLu9Mpsku?s=cl&amp;p=a&amp;iam=2" target="_blank" rel="noopener noreferrer" aria-label="Join the Averse WhatsApp Business group"><img src="${qrUrl}" width="300" height="300" loading="lazy" decoding="async" alt="Scan this QR code to join the Averse WhatsApp Business group"></a><p class="averse-wa-qr-hint">Scan the QR code to join the Averse WhatsApp Business group, or tap the code to open the invitation.</p></div>`;
  footer.append(section);
})();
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

let themeBtn = document.querySelector('.theme');
const root = document.documentElement;
if (!themeBtn && !document.querySelector('.menu') && !document.querySelector('.theme-toggle')) {
  themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'theme';
  themeBtn.setAttribute('aria-label', 'Dark theme');
  themeBtn.innerHTML = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></svg>';
  const burger = document.querySelector('.burger');
  const headerWrap = document.querySelector('header .wrap');
  const nav = document.querySelector('header nav');
  if (burger) burger.insertAdjacentElement('afterend', themeBtn);
  else if (headerWrap) headerWrap.append(themeBtn);
  else if (nav) nav.append(themeBtn);
  else {
    themeBtn.classList.add('theme-floating');
    document.body.append(themeBtn);
  }
}
if (root.dataset.theme !== 'dark' && root.dataset.theme !== 'light') {
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved :
    (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
const themeColor = document.querySelector('meta[name="theme-color"]');
const setThemeState = () => {
  const dark = root.dataset.theme === 'dark';
  themeBtn?.setAttribute('aria-pressed', String(dark));
  if (themeBtn) {
    const label = dark ? 'Use light theme' : 'Use dark theme';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
  }
  if (themeColor) themeColor.content = dark ? '#0b1322' : '#ffffff';
};
setThemeState();
themeBtn?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  setThemeState();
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


/* Privacy controls: no optional tracking is loaded by this static site. */
(() => {
  const KEY = 'averse-privacy-choice-v1';
  const readChoice = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const saveChoice = analytics => {
    try { localStorage.setItem(KEY, JSON.stringify({necessary:true, analytics:!!analytics, updatedAt:new Date().toISOString()})); } catch {}
    panel.hidden = true;
    panel.setAttribute('aria-hidden','true');
    banner.hidden = true;
  };
  const banner = document.createElement('section');
  banner.className = 'privacy-banner';
  banner.setAttribute('aria-label','Privacy and storage preferences');
  banner.setAttribute('aria-live','polite');
  banner.hidden = true;
  banner.innerHTML = '<div class="privacy-copy"><strong>Privacy choices</strong><p>This site stores your theme and privacy preference on this device. No advertising or analytics trackers are currently active.</p><a href="privacy.html">Read the Privacy Policy</a></div><div class="privacy-actions"><button type="button" class="privacy-accept">Accept essential</button><button type="button" class="privacy-settings">Settings</button></div>';
  const panel = document.createElement('div');
  panel.className = 'privacy-panel';
  panel.hidden = true;
  panel.setAttribute('aria-hidden','true');
  panel.innerHTML = '<div class="privacy-panel-inner" role="dialog" aria-modal="true" aria-labelledby="privacy-panel-title"><h2 id="privacy-panel-title">Privacy settings</h2><p>Essential storage keeps the site working and remembers your choices. Optional analytics are not currently installed and will not run unless you opt in after they are introduced.</p><label class="privacy-choice"><input type="checkbox" checked disabled> Essential storage (always active)</label><label class="privacy-choice"><input type="checkbox" class="privacy-analytics" disabled> Optional analytics (not installed)</label><div class="privacy-actions"><button type="button" class="privacy-save">Save choices</button><button type="button" class="privacy-essential">Use essential only</button><button type="button" class="privacy-close">Close</button></div></div>';
  document.body.append(banner,panel);
  let privacyOpener = null;
  const openPanel = opener => { privacyOpener = opener || document.activeElement; panel.hidden = false; panel.setAttribute('aria-hidden','false'); panel.querySelector('.privacy-save').focus(); };
  const closePanel = () => { panel.hidden = true; panel.setAttribute('aria-hidden','true'); privacyOpener?.focus(); };
  panel.addEventListener('keydown',e=>{
    if(e.key!=='Tab') return;
    const focusable=[...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')];
    if(!focusable.length) return;
    const first=focusable[0], last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  banner.querySelector('.privacy-accept').addEventListener('click',()=>saveChoice(false));
  banner.querySelector('.privacy-settings').addEventListener('click',e=>openPanel(e.currentTarget));
  panel.querySelector('.privacy-save').addEventListener('click',()=>saveChoice(panel.querySelector('.privacy-analytics').checked));
  panel.querySelector('.privacy-essential').addEventListener('click',()=>saveChoice(false));
  panel.querySelector('.privacy-close').addEventListener('click',closePanel);
  const stored = readChoice();
  if (!stored) { banner.hidden = false; }
  const footer = document.querySelector('footer .legal');
  if (footer && !footer.querySelector('[data-privacy-settings]')) {
    const link = document.createElement('button');
    link.type = 'button'; link.className = 'privacy-settings-link'; link.dataset.privacySettings = '';
    link.textContent = 'Privacy settings';
    link.addEventListener('click',()=>{ banner.hidden=false; openPanel(link); });
    footer.append(' · ',link);
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)closePanel();});
})();


// Contact shortcuts: let visitors choose the number before opening their phone app.
(() => {
  const numbers = [
    {label:'+256 775 991642', value:'+256775991642'}
  ];
  const makeChooser = (mode) => {
    const opener = document.activeElement;
    document.querySelector('.contact-choice-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'contact-choice-backdrop';
    const dialog = document.createElement('section');
    dialog.className = 'contact-choice-dialog';
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-labelledby','contact-choice-title');
    const title = document.createElement('h2');
    title.id = 'contact-choice-title';
    title.textContent = mode === 'call' ? 'Choose a number to call' : 'Choose a number to message';
    const intro = document.createElement('p');
    intro.textContent = 'Select an Averse contact number to continue in your phone app.';
    dialog.append(title,intro);
    numbers.forEach(item => {
      const link = document.createElement('a');
      link.className = 'contact-choice-option';
      link.href = mode === 'call' ? 'tel:' + item.value : 'sms:' + item.value;
      link.textContent = item.label;
      dialog.append(link);
    });
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'contact-choice-close'; close.textContent = 'Cancel';
    const closeDialog = () => { backdrop.remove(); opener?.focus(); };
    close.addEventListener('click',closeDialog);
    dialog.append(close); backdrop.append(dialog); document.body.append(backdrop);
    dialog.querySelector('.contact-choice-option')?.focus();
    backdrop.addEventListener('click',e => { if (e.target === backdrop) closeDialog(); });
    backdrop.addEventListener('keydown',e => {
      if(e.key==='Escape'){closeDialog();return;}
      if(e.key!=='Tab') return;
      const focusable=[...dialog.querySelectorAll('a[href],button:not([disabled])')];
      const first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
  };
  document.querySelectorAll('.call-fab').forEach(link => {
    link.href = '#'; link.addEventListener('click',e => { e.preventDefault(); makeChooser('call'); });
  });
  document.querySelectorAll('.msg-fab').forEach(link => {
    link.href = '#'; link.addEventListener('click',e => { e.preventDefault(); makeChooser('message'); });
  });
})();


// Ensure every footer wordmark is a real home link, including legacy pages that
// originally rendered the image without an anchor.
(() => {
  const script = document.querySelector('script[src*="assets/main.js"],script[src*="assets/js/main.js"]');
  if (!script) return;
  const scriptUrl = new URL(script.getAttribute('src'), location.href);
  const siteRoot = new URL(scriptUrl.pathname.includes('/assets/js/') ? '../../' : '../', scriptUrl);
  document.querySelectorAll('footer img.flogo').forEach(img => {
    if (img.closest('a')) return;
    const link = document.createElement('a');
    link.className = 'footer-home-link';
    link.href = siteRoot.href;
    link.setAttribute('aria-label', 'Averse home');
    link.setAttribute('title', 'Return to Averse home');
    img.parentNode.insertBefore(link, img);
    link.appendChild(img);
  });
})();
