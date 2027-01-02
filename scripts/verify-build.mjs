import { existsSync, readFileSync, readdirSync } from 'node:fs';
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
const collectHtml = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  const file = join(directory, entry.name);
  return entry.isDirectory() ? collectHtml(file) : (entry.isFile() && entry.name.endsWith('.html') ? [file] : []);
});
const htmlFiles = collectHtml(dist);
const legacyFooterFiles = htmlFiles.filter(file => {
  const source = readFileSync(file, 'utf8');
  return /©\s*2026\s+Averse|averselabs@gmail\.com/i.test(source);
});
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
  [sitemap.includes('<loc>https://averse.site/kastine-augak</loc>') && sitemap.includes('<loc>https://averse.site/terms</loc>'), 'canonical clean founder and policy routes are listed'],
  [legacyFooterFiles.length === 0, 'no legacy 2026 copyright or legacy studio email remains in deployed HTML'],
  [!existsSync(join(dist, 'CNAME')), 'no CNAME in deployment output']
];

for (const page of ['kastine-augak.html', 'moses-kamps.html', 'paul-byamukama.html']) {
  const pageExists = existsSync(join(dist, page));
  checks.push([pageExists, page + ' is present as a static founder page']);
  const pageHtml = pageExists ? read(page) : '';
  checks.push([pageExists && pageHtml.includes('class="founder-socials"') && pageHtml.includes('href="https://'), page + ' has real social profile links']);
  const header = pageHtml.match(/<header[\s\S]*?<\/header>/i)?.[0] || '';
  checks.push([(header.match(/aria-label="Averse home"/g) || []).length === 1 && !/<img(?![^>]*alt="")/i.test(header), page + ' exposes one accessible header brand link']);
  checks.push([pageExists && pageHtml.includes('© 2027 Averse') && pageHtml.includes('hello@averse.site') && pageHtml.includes('+256 775 991642') && !pageHtml.includes('Sitemap · ·'), page + ' uses the current footer details']);
}

for (const [ok, label] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + label);
if (checks.some(([ok]) => !ok)) process.exit(1);
console.log('Build verification passed: required static files, routes, homepage values and founder links are present.');
