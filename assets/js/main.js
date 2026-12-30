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
  video.addEventListener('error', () => { video.hidden = true; }, { once: true });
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


// Add the sitemap beside the privacy link in product-page footers.
(() => {
  const footerLinks = document.querySelector('footer .footer-links');
  const privacy = footerLinks?.querySelector('a[href$="privacy.html"]');
  if (!footerLinks || !privacy || footerLinks.querySelector('a[href$="sitemap.html"]')) return;
  const link = document.createElement('a');
  link.href = '../sitemap.html';
  link.textContent = 'Sitemap';
  privacy.insertAdjacentElement('afterend', link);
})();
