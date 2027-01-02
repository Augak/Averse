import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const required = ['_redirects', '_headers', 'robots.txt', 'sitemap.xml', 'assets/css/page-system.css', 'index.html', 'services.html', 'web-design.html', 'portfolio.html', 'products.html', 'pricing.html', 'about.html', 'contact.html', 'kastine-augak.html', 'moses-kamps.html', 'paul-byamukama.html'];
const missing = required.filter(file => !existsSync(join(dist, file)));
if (missing.length) { console.error('Missing build files: ' + missing.join(', ')); process.exit(1); }
const read = file => readFileSync(join(dist, file), 'utf8');
const collectHtml = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? collectHtml(path) : entry.isFile() && entry.name.endsWith('.html') ? [path] : [];
});
const pages = collectHtml(dist).map(file => readFileSync(file, 'utf8'));
const legacyCount = pages.reduce((n, html) => n + (html.match(/©\s*2026\s*Averse|averselabs@gmail\.com|globallyglob/gi) || []).length, 0);
const home = read('index.html');
const redirects = read('_redirects');
const robots = read('robots.txt');
const sitemap = read('sitemap.xml');
const header = home.match(/<header[\s\S]*?<\/header>/i)?.[0] || '';
const footer = home.match(/<footer[\s\S]*?<\/footer>/i)?.[0] || '';
const coreRouteIndexes = ['services/index.html','web-design/index.html','portfolio/index.html','products/index.html','pricing/index.html','about/index.html','contact/index.html','kastine-augak/index.html','moses-kamps/index.html','paul-byamukama/index.html'];
const checks = [
  [legacyCount === 0, 'no legacy copyright, email or globallyglob typo in deployed HTML'],
  [(header.match(/aria-label="Averse home"/g)||[]).length === 1 && header.includes('alt="" aria-hidden="true"') && !header.includes('brand-name') && !header.includes('>Averse</a>'), 'single accessible image-based header brand link without duplicate Averse text link'],
  [['Services','Web Design','Portfolio','Pricing','About','Contact'].every(label => header.includes('>'+label+'</a>')), 'six concise primary navigation links'],
  [footer.includes('© 2027 Averse') && footer.includes('hello@averse.site') && footer.includes('+256 775 991642') && !footer.includes('Sitemap · ·'), 'unified current footer'],
  [coreRouteIndexes.every(file => existsSync(join(dist, file))), 'core clean routes have pre-rendered directory index pages'],
  [!redirects.includes('301!') && !redirects.includes('https://'), 'Cloudflare-compatible redirect syntax'],
  [!redirects.includes('301!') && !redirects.includes('https://'), 'Cloudflare-compatible relative redirect syntax'],
  [['/products.html /products 301','/products/somagpt.html /products/somagpt 301','/products/soma-analytics.html /products/soma-analytics 301','/products/jobora.html /products/jobora 301','/products/iverifyai.html /products/iverifyai 301'].every(rule => redirects.includes(rule)), 'legacy product URLs redirect directly to clean routes'],
  [read('products.html').includes('href="https://averse.site/products"') && ['somagpt','soma-analytics','jobora','iverifyai'].every(slug => read('products/'+slug+'.html').includes('href="https://averse.site/products/'+slug+'"')), 'product canonical URLs use clean routes'],
  [robots.includes('Sitemap: https://averse.site/sitemap.xml'), 'robots.txt advertises sitemap'],
  [sitemap.includes('<urlset') && sitemap.includes('<loc>https://averse.site/services</loc>') && sitemap.includes('<loc>https://averse.site/portfolio</loc>') && sitemap.includes('<loc>https://averse.site/web-design</loc>'), 'XML sitemap includes services, portfolio and web-design routes'],
  [['portfolio.html','web-design.html'].every(file => /href=["']\/?assets\/css\/page-system\.css(?:\?[^"']*)?["']/.test(read(file)) && read(file).includes('class="page-hero"') && read(file).includes('class="section"')), 'portfolio and web-design pages use the shared responsive stylesheet and page layout'],
  [read('web-design.html').includes('Websites made for the people who use them') && read('web-design.html').includes('class=\"contact-band\"'), 'web-design page is generated with complete content and contact CTA'],
  [read('assets/css/page-system.css').includes('@import url(\"../style.css\")') && read('assets/css/page-system.css').includes('[data-theme=dark] .card'), 'shared page stylesheet imports global styles and preserves dark-theme surfaces'],
  [read('_headers').includes('Content-Type: text/plain') && read('_headers').includes('Content-Type: application/xml'), 'crawler resources have explicit MIME types'],
  [home.includes('<title>Averse | Web Design, Software &amp; AI Studio</title>') && home.includes('SiteNavigationElement'), 'homepage title and SiteNavigationElement schema'],
  [!home.includes('<summary>How do I start?</summary>') && !home.includes('How long does it take to build a website?'), 'duplicate homepage questions removed'],
  [read('about.html').includes('data-to="4">4</b><span>products built') && read('about.html').includes('data-to="2">2</b><span>products launched') && read('about.html').includes('data-to="3">3</b><span>founders'), 'about counters match the homepage'],
  [read('contact.html').includes('hello@averse.site') && read('contact.html').includes('+256 775 991642') && !read('contact.html').includes('+256 746 648757') && !read('contact.html').includes('+256 740 593707'), 'contact page uses current studio details'],
  [read('moses-kamps.html').includes('St. Leo’s College Kyegobe') && read('moses-kamps.html').includes('institutional partnerships'), 'Moses background and partnerships'],
  [['kastine-augak.html','moses-kamps.html','paul-byamukama.html'].every(page => read(page).includes('class="founder-socials"') && read(page).includes('rel="me noopener noreferrer"')), 'founder social profiles are populated'],
  [!existsSync(join(dist,'CNAME')), 'no conflicting CNAME file in deployment output']
];
for (const [ok, label] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + label);
if (checks.some(([ok]) => !ok)) process.exit(1);
console.log('Build verification passed.');
