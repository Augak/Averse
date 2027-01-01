import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const required = ['_redirects', 'robots.txt', 'sitemap.xml', 'index.html'];
const missing = required.filter(file => !existsSync(join(dist, file)));
const privateBuildFiles = ['README.md', 'DESIGN.md', 'build_site.py', 'package.json', 'package-lock.json', '.gitignore'];
const leakedBuildFiles = privateBuildFiles.filter(file => existsSync(join(dist, file)));
if (leakedBuildFiles.length) {
  console.error('Build verification failed; developer-only files copied to public output: ' + leakedBuildFiles.join(', '));
  process.exit(1);
}
if (missing.length) {
  console.error('Build verification failed; missing: ' + missing.join(', '));
  process.exit(1);
}

const read = file => readFileSync(join(dist, file), 'utf8');
const html = read('index.html');
const redirects = read('_redirects');
const robots = read('robots.txt');
const sitemap = read('sitemap.xml');
const checks = [
  [!redirects.includes(' 200') && !redirects.includes('/index.html'), 'no conflicting internal rewrites or SPA catch-all'],
  [redirects.includes('https://www.averse.site/* https://averse.site/:splat 301!'), 'HTTPS www-to-apex redirect'],
  [html.includes('Built in Uganda, aiming to be useful globally'), 'correct homepage mission text'],
  [!html.includes('globallyglob'), 'no homepage mission typo'],
  [html.includes('data-to="4">4</b><span>products built'), 'products-built counter has nonzero initial value'],
  [html.includes('data-to="2">2</b><span>products launched'), 'products-launched counter has nonzero initial value'],
  [html.includes('data-to="3">3</b><span>founders'), 'founder counter has nonzero initial value'],
  [html.includes('© 2027 Averse'), '2027 copyright'],
  [html.includes('hello@averse.site'), 'primary studio email is present'],
  [robots.includes('Sitemap: https://averse.site/sitemap.xml'), 'robots sitemap declaration'],
  [sitemap.includes('<urlset'), 'XML sitemap content'],
  [!existsSync(join(dist, 'CNAME')), 'no CNAME in deployment output']
];

for (const page of ['kastine-augak.html', 'moses-kamps.html', 'paul-byamukama.html']) {
  checks.push([existsSync(join(dist, page)), page + ' is present as a static founder page']);
  const pageExists = existsSync(join(dist, page));
  const pageHtml = pageExists ? read(page) : '';
  checks.push([pageExists && pageHtml.includes('class="founder-socials"') && pageHtml.includes('href="https://'), page + ' has real social profile links']);
}

for (const [ok, label] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + label);
if (checks.some(([ok]) => !ok)) process.exit(1);
console.log('Build verification passed: required static files, routes, homepage values and founder links are present.');
