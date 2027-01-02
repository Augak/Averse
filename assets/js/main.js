// Use a lightweight local footer photograph; do not request remote image services.
(() => {
  const footer = document.querySelector('footer');
  if (!footer || footer.dataset.averseFooterReady === 'true' || document.querySelector('script[src*="assets/main.js"]')) return;
  footer.dataset.averseFooterReady = 'true';
  const path = location.pathname.toLowerCase();
  const images = [
    [/moses-kamps/, 'moses-ncc.jpg'], [/kastine-augak/, 'kastine.jpg'],
    [/paul-byamukama/, 'image_7d098c07.jpg'], [/somagpt/, 'somagpt.jpg'],
    [/soma-analytics|analytics/, 'soma-analytics-dashboard.svg'], [/jobora/, 'jobora.jpg'],
    [/iverifyai/, 'iverifyai.jpg'], [/contact|support|join/, 'moses-ncc.jpg'],
    [/blog|guide|resource/, 'jobora.jpg'], [/service|pricing/, 'soma-analytics-dashboard.svg']
  ];
  const match = images.find(([pattern]) => pattern.test(path));
  const fallback = ['image_7d098c07.jpg','somagpt.jpg','jobora.jpg','iverifyai.jpg','kastine.jpg'];
  const file = match ? match[1] : fallback[[...path].reduce((n,c)=>n+c.charCodeAt(0),0)%fallback.length];
  const scriptUrl = new URL(document.currentScript.src, location.href);
  const siteRoot = new URL('../../', scriptUrl);
  const imageUrl = new URL('assets/img/' + file, siteRoot).href;
  const loadFooterImage = () => {
    footer.style.backgroundImage = 'linear-gradient(110deg,rgba(4,16,34,.88),rgba(5,22,43,.78) 52%,rgba(4,16,34,.9)),url("' + imageUrl + '")';
    footer.style.backgroundPosition = 'center, center 48%';
    footer.style.backgroundSize = 'cover, cover';
  };
  if ('IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { loadFooterImage(); footerObserver.disconnect(); }
    }, { rootMargin: '240px' });
    footerObserver.observe(footer);
  } else loadFooterImage();
})();


// Accessible shared navigation for both the current site header and legacy page headers.
(() => {
  const burger = document.querySelector('header .burger');
  const nav = document.querySelector('header nav');
  if (burger && nav) {
    const setOpen = (open, restoreFocus = false) => {
      nav.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (restoreFocus) burger.focus();
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setOpen(false, true);
    });
    document.addEventListener('click', event => {
      if (burger.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !burger.contains(event.target)) setOpen(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100 && burger.getAttribute('aria-expanded') === 'true') setOpen(false);
    });
  }
  const menu = document.querySelector('.menu');
  const links = document.querySelector('.links');
  if (menu && links) {
    const setMenu = open => {
      links.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      menu.textContent = open ? 'Close' : 'Menu';
    };
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
    });
    document.addEventListener('click', event => {
      if (menu.getAttribute('aria-expanded') === 'true' && !links.contains(event.target) && !menu.contains(event.target)) setMenu(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });
  }
  document.querySelectorAll('[data-year]').forEach(element => { element.textContent = new Date().getFullYear(); });
})();

// Restore and operate the site-wide light/dark theme on every page using this script.
(() => {
  const root = document.documentElement;
  const button = document.querySelector('button.theme');
  if (!button) return;
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  const preferred = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : preferred;
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    button.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  };
  sync();
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    sync();
  });
})();

// Add the sitemap beside the privacy link in product-page footers.
(() => {
  const footerLinks = document.querySelector('footer .footer-links');
  const privacy = footerLinks?.querySelector('a[href$="privacy.html"]');
  if (!footerLinks || !privacy || footerLinks.querySelector('a[href$="sitemap.html"]')) return;

  // Resolve the site root from the shared script URL. This works for both
  // root pages and nested routes such as /founders/ and /products/.
  const script = document.querySelector('script[src*="assets/js/main.js"]');
  if (!script) return;
  const scriptUrl = new URL(script.getAttribute('src'), window.location.href);
  const siteRoot = new URL('../../', scriptUrl);
  const link = document.createElement('a');
  link.href = new URL('sitemap.html', siteRoot).href;
  link.textContent = 'Sitemap';
  link.setAttribute('aria-label', 'HTML sitemap');
  privacy.insertAdjacentElement('afterend', link);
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
