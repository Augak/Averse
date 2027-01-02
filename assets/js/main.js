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


(() => {
  const menu = document.querySelector('.menu');
  const links = document.querySelector('.links');
  const nav = menu?.closest('nav');

  if (menu && links && nav) {
    const setMenu = open => {
      links.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      menu.textContent = open ? 'Close' : 'Menu';
    };

    menu.addEventListener('click', () => {
      setMenu(menu.getAttribute('aria-expanded') !== 'true');
    });
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
        event.preventDefault();
      }
    });
    document.addEventListener('click', event => {
      if (menu.getAttribute('aria-expanded') === 'true' &&
          !nav.contains(event.target)) setMenu(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        if (document.activeElement === menu) links.querySelector('a')?.focus();
      }
    });

    const themeToggle = document.createElement('button');
    themeToggle.type = 'button';
    themeToggle.className = 'theme-toggle';
    themeToggle.setAttribute('aria-label', 'Dark theme');
    themeToggle.innerHTML = '<svg class="theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg><svg class="theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></svg>';
    nav.append(themeToggle);
    const root = document.documentElement;
    let savedTheme;
    try { savedTheme = localStorage.getItem('theme'); } catch {}
    const initialTheme = savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = initialTheme;

    const themeStyles = document.createElement('style');
    themeStyles.textContent = `
      .theme-toggle{flex:none;display:inline-grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid var(--line);background:var(--paper);color:var(--navy);cursor:pointer}
      .theme-toggle svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      .theme-toggle .theme-sun{display:none}
      .theme-toggle:hover{background:var(--navy);color:#fff}
      [data-theme=dark]{color-scheme:dark;--cream:#0b1322;--paper:#17233b;--ink:#eef2fa;--text:#c4cee0;--muted:#b8c4d8;--quiet:#aebbd0;--line:#34486e;--orange:#ffb37a}
      [data-theme=dark] body{background:var(--cream);color:var(--ink)}
      [data-theme=dark] header{border-color:var(--line)}
      [data-theme=dark] :is(h1,h2,h3,a,summary,.small-label){color:#eef2fa}
      [data-theme=dark] :is(.links a,.menu,.theme-toggle){color:#eef2fa}
      [data-theme=dark] :is(.menu,.theme-toggle){background:var(--paper);border-color:#637593}
      [data-theme=dark] :is(.menu,.theme-toggle):hover{background:#243653}
      [data-theme=dark] .theme-toggle .theme-moon{display:none}
      [data-theme=dark] .theme-toggle .theme-sun{display:block}
      [data-theme=dark] :is(.card,.process-grid article,.steps li,.detail,.privacy-banner,.privacy-panel-inner,.contact-choice-dialog){background:var(--paper);color:var(--ink);border-color:var(--line)}
      [data-theme=dark] :is(.privacy-copy strong,.contact-choice-dialog h2,.contact-choice-option){color:#eef2fa}
      [data-theme=dark] .contact-choice-option{border-color:#637593}
      [data-theme=dark] :is(input,select,textarea){background:#0f1a2e;color:#eef2fa;border-color:#4a5c80}
      [data-theme=dark] :focus-visible{outline-color:#ffb37a}
      @media(max-width:900px){.links{max-width:100%;overflow-x:visible}}
    `;
    document.head.append(themeStyles);

    const themeColor = document.querySelector('meta[name="theme-color"]');
    const updateTheme = theme => {
      root.dataset.theme = theme;
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      const label = theme === 'dark' ? 'Use light theme' : 'Use dark theme';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.title = label;
      if (themeColor) themeColor.content = theme === 'dark' ? '#0b1322' : '#ffffff';
    };
    updateTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    themeToggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      updateTheme(theme);
      try { localStorage.setItem('theme', theme); } catch {}
    });
  }

  document.querySelectorAll('[data-year]').forEach(element => {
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
