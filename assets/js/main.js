// Use a still, page-specific footer photograph. No video is loaded or played.
(() => {
  const footer = document.querySelector('footer');
  if (!footer) return;
  footer.classList.add('averse-footer');
  footer.querySelectorAll('video, .footer-video, .footer-shade, .footer-image').forEach(el => el.remove());
  const pageKey = location.pathname.endsWith('/') ? (location.pathname.slice(0, -1) || '/') : location.pathname;
  const image = document.createElement('div');
  image.className = 'footer-image';
  image.setAttribute('aria-hidden', 'true');
  image.style.backgroundImage = 'url("https://picsum.photos/seed/averse-' + encodeURIComponent(pageKey) + '/1800/900")';
  const shade = document.createElement('div');
  shade.className = 'footer-shade';
  shade.setAttribute('aria-hidden', 'true');
  footer.prepend(shade);
  footer.prepend(image);
})();


(() => {
  const menu = document.querySelector('.menu');
  const links = document.querySelector('.links');

  if (menu && links) {
    const setMenu = (open) => {
      links.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      menu.textContent = open ? 'Close' : 'Menu';
    };

    menu.addEventListener('click', () => {
      setMenu(menu.getAttribute('aria-expanded') !== 'true');
    });
    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (menu.getAttribute('aria-expanded') === 'true' && !links.contains(event.target) && !menu.contains(event.target)) {
        setMenu(false);
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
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
