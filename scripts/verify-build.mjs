import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const required = ['_redirects', 'robots.txt', 'sitemap.xml', 'index.html'];
const missing = required.filter(file => !existsSync(join(dist, file)));
if (missing.length) {
  console.error('Build verification failed; missing: ' + missing.join(', '));
  process.exit(1);
}
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const redirects = readFileSync(join(dist, '_redirects'), 'utf8');
const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const checks = [
  [html.includes('Built in Uganda, aiming to be useful globally'), 'homepage mission text'],
  [html.includes('data-to="4">4</b><span>products built'), '4 products built initial value'],
  [html.includes('data-to="2">2</b><span>products launched'), '2 products launched initial value'],
  [html.includes('data-to="3">3</b><span>founders'), '3 founders initial value'],
  [redirects.includes('/* /index.html 200'), 'SPA fallback redirect'],
  [redirects.includes('https://www.averse.site/* https://averse.site/:splat 301!'), 'www-to-apex HTTPS redirect'],
  [robots.includes('Sitemap: https://averse.site/sitemap.xml'), 'robots sitemap declaration'],
  [sitemap.includes('<urlset'), 'XML sitemap content'],
  [!existsSync(join(dist, 'CNAME')), 'no CNAME file in dist']
];
for (const [ok, label] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + label);
if (checks.some(([ok]) => !ok)) process.exit(1);
console.log('Build verification passed: required dist files are present.');
