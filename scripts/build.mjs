import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname, relative, posix } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const output = join(root, 'dist');
const excluded = new Set(['.git', '.github', 'node_modules', 'dist', 'public', 'scripts', 'README.md', 'DESIGN.md', 'build_site.py', 'package.json', 'package-lock.json', '.gitignore']);
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (excluded.has(entry.name)) continue;
  cpSync(join(root, entry.name), join(output, entry.name), { recursive: true, dereference: true });
}

const publicDir = join(root, 'public');
if (existsSync(publicDir)) cpSync(publicDir, output, { recursive: true, force: true });

// Keep crawler entry points at the deployment root even when the source is
// reorganized between the repository root and public/ in a future build.
for (const name of ['robots.txt', 'sitemap.xml']) {
  const rootFile = join(root, name);
  const publicFile = join(publicDir, name);
  const source = existsSync(rootFile) ? rootFile : publicFile;
  if (existsSync(source)) cpSync(source, join(output, name));
}

// Emit directory index pages for clean routes so Cloudflare Pages can serve
// them natively without depending on rewrite rules.
const staticRouteAliases = {
  services: 'services.html',
  'web-design': 'web-design.html',
  portfolio: 'portfolio.html',
  products: 'products.html',
  pricing: 'pricing.html',
  about: 'about.html',
  contact: 'contact.html',
  'kastine-augak': 'kastine-augak.html',
  'moses-kamps': 'moses-kamps.html',
  'paul-byamukama': 'paul-byamukama.html',
  journey: 'journey.html',
  team: 'team.html',
  join: 'join.html',
  help: 'help.html',
  privacy: 'privacy.html',
  'terms': 'terms.html'
};
const cleanRouteByFile = new Map(Object.entries(staticRouteAliases).map(([route, file]) => [file.toLowerCase(), '/' + route]));
cleanRouteByFile.set('index.html', '/');
cleanRouteByFile.set('projects.html', '/projects.html');
for (const [route, sourceName] of Object.entries(staticRouteAliases)) {
  const source = join(output, sourceName);
  const routeIndex = join(output, route, 'index.html');
  if (!existsSync(source)) throw new Error('Missing static route source: ' + sourceName);
  if (existsSync(routeIndex)) continue;
  mkdirSync(join(output, route), { recursive: true });
  cpSync(source, routeIndex);
}

// Normalize the brand link on every generated HTML page so theme-specific logo
// images remain decorative and the link exposes exactly one accessible name.
function normalizeBrandLinks(directory) {
  let updated = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      updated += normalizeBrandLinks(file);
      continue;
    }
    if (!entry.isFile() || extname(entry.name).toLowerCase() !== '.html') continue;
    const html = readFileSync(file, 'utf8');
    const normalized = html.replace(
      /(<a\b[^>]*>)([\s\S]*?)(<\/a>)/gi,
      (whole, opening, contents, closing) => {
        const isBrandLink = /\bclass=["'][^"']*(?:\blogo\b|footer-home-link)[^"']*["']|\baria-label=["']Averse home["']/i.test(opening);
        if (!isBrandLink) return whole;
        const link = /\baria-label=["']Averse home["']/i.test(opening)
          ? opening
          : opening.replace(/>$/, ' aria-label="Averse home">');
        const images = contents.replace(
          /<img\b([^>]*?)\balt=(["'])[^"']*\2([^>]*)>/gi,
          (tag, before, quote, after) => {
            const attrs = (before + ' ' + after).replace(/\saria-hidden=(["'])[^"']*\1/gi, '');
            return '<img' + attrs + ' alt="" aria-hidden="true">';
          }
        );
        return link + images + closing;
      }
    );
    const cleaned = normalized
      .replace(/©\s*2026\s+Averse/g, '© 2027 Averse')
      .replace(/averselabs@gmail\.com/gi, 'hello@averse.site')
      .replace(/Sitemap\s*·\s*·/g, 'Sitemap ·');
    if (cleaned !== html) {
      writeFileSync(file, cleaned);
      updated += 1;
    }
  }
  return updated;
}

const normalizedBrandPages = normalizeBrandLinks(output);
console.log(`Normalized accessible brand links on ${normalizedBrandPages} HTML pages.`);

function normalizeGlobalChrome(directory) {
  const homepage = readFileSync(join(output, 'index.html'), 'utf8');
  const header = homepage.match(/<header\b[\s\S]*?<\/header>/i)?.[0];
  const footer = homepage.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0];
  if (!header || !footer) throw new Error('Homepage global header/footer templates are missing.');
  const rootify = markup => markup
    .replace(/\b(src|href)=(["'])assets\//gi, '$1=$2/assets/')
    .replace(/url\((["']?)assets\//gi, 'url($1/assets/')
    .replace(/href=(["'])index\.html\1/gi, 'href=$1/$1')
    .replace(/href=(["'])([A-Za-z0-9_./-]+\.html)(#[^"']*)?\1/gi, (all, quote, path, hash = '') => 'href=' + quote + '/' + path + hash + quote);
  const sharedHeader = rootify(header);
  const sharedFooter = rootify(footer);
  let updated = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) { updated += normalizeGlobalChrome(file); continue; }
    if (!entry.isFile() || extname(entry.name).toLowerCase() !== '.html') continue;
    const original = readFileSync(file, 'utf8');
    const normalized = original
      .replace(/<header\b[\s\S]*?<\/header>/i, sharedHeader)
      .replace(/<footer\b[\s\S]*?<\/footer>/i, sharedFooter);
    if (normalized !== original) { writeFileSync(file, normalized); updated += 1; }
  }
  return updated;
}
const unifiedChromePages = normalizeGlobalChrome(output);
normalizeBrandLinks(output);
console.log(`Unified homepage header and footer across ${unifiedChromePages} HTML pages.`);

function normalizeRootReferences(directory) {
  let updated = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) { updated += normalizeRootReferences(file); continue; }
    if (!entry.isFile() || extname(entry.name).toLowerCase() !== '.html') continue;
    const original = readFileSync(file, 'utf8');
    const pageDirectory = posix.dirname(relative(output, file).replace(/\\/g, '/'));
    const normalized = original
      .replace(/\b(src|href|poster)=(["'])assets\//gi, '$1=$2/assets/')
      .replace(/url\((["']?)assets\//gi, 'url($1/assets/')
      .replace(/href=(["'])index\.html\1/gi, 'href=$1/$1')
      .replace(/href=(["'])([^"']+\.html)(\?[^"']*)?(#[^"']*)?\1/gi, (all, quote, path, query = '', hash = '') => {
        if (/^(?:https?:|mailto:|tel:|javascript:|data:|\/\/)/i.test(path)) return all;
        const legacyAverse = /^\/?Averse(?:\/|$)/i.test(path);
        const absolute = path.startsWith('/') || legacyAverse;
        let localPath = path.replace(/^\/+/, '');
        if (/^Averse(?:\/|$)/i.test(localPath)) localPath = localPath.replace(/^Averse\/?/i, '');
        if (!localPath) return 'href=' + quote + '/' + query + hash + quote;
        let target = cleanRouteByFile.get(localPath.toLowerCase());
        if (!target) {
          const existsAtRoot = existsSync(join(output, localPath));
          const resolved = absolute || existsAtRoot
            ? localPath
            : posix.normalize(posix.join(pageDirectory === '.' ? '' : pageDirectory, localPath));
          const safePath = resolved.replace(/^(?:\.\.\/)+/, '').replace(/^\/+/, '');
          target = cleanRouteByFile.get(safePath.toLowerCase());
          if (!target) target = /^products\/.+\.html$/i.test(safePath) ? '/' + safePath.slice(0, -5) : '/' + safePath;
        }
        return 'href=' + quote + target + query + hash + quote;
      })
      .replace(/href=(["'])\/Averse\/?\1/gi, 'href=$1/$1');
    if (normalized !== original) { writeFileSync(file, normalized); updated += 1; }
  }
  return updated;
}
const normalizedRootReferences = normalizeRootReferences(output);
console.log('Normalized root asset and page references on ' + normalizedRootReferences + ' HTML pages.');

function normalizeSiteContent(directory) {
  const redirectMap = new Map();
  for (const line of readFileSync(join(output, '_redirects'), 'utf8').split(/\r?\n/)) {
    const [source, destination] = line.trim().split(/\s+/);
    if (source?.startsWith('/') && destination?.startsWith('/') && !source.includes('*')) redirectMap.set(source, destination);
  }
  function canonicalize(value) {
    const normalized = value.replace(/https?:\/\/augak\.github\.io\/Averse(?=\/|$)/i, 'https://averse.site');
    try {
      const url = new URL(normalized);
      if (url.hostname.toLowerCase() === 'www.averse.site') url.hostname = 'averse.site';
      if (url.protocol === 'http:') url.protocol = 'https:';
      const destination = url.hostname.toLowerCase() === 'averse.site' ? redirectMap.get(url.pathname) : null;
      if (destination) url.pathname = destination;
      return url.toString();
    } catch { return normalized; }
  }
  function rewriteUrlAttribute(tag, name) {
    const pattern = new RegExp(name + "=(\"[^\"]*\"|'[^']*')", 'i');
    return tag.replace(pattern, (all, value) => {
      const quote = value[0];
      return name + '=' + quote + canonicalize(value.slice(1, -1)) + quote;
    });
  }
  let updated = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) { updated += normalizeSiteContent(file); continue; }
    if (!entry.isFile() || extname(entry.name).toLowerCase() !== '.html') continue;
    const original = readFileSync(file, 'utf8');
    const normalized = original
      .replace(/https?:\/\/augak\.github\.io\/Averse(?=\/|["'\s?#])/gi, 'https://averse.site')
      .replace(/augak\.github\.io\/Averse/gi, 'averse.site')
      .replace(/moseskamps1@gmail\.com/gi, 'moses@averse.site')
      .replace(/Use any of the phone numbers listed in the Studio details section above\./gi, 'Use the studio number listed above.')
      .replace(/paulbyams@gmail\.com/gi, 'paul@averse.site')
      .replace(/\+256[\s.-]*746[\s.-]*648[\s.-]*757/gi, '+256 775 991642')
      .replace(/\+256[\s.-]*740[\s.-]*593[\s.-]*707/gi, '+256 775 991642')
      .replace(/globallyglob/gi, 'globally')
      .replace(/<h2\b[^>]*>(?:(?!<\/h2>)[\s\S])*Built in Uganda, aiming to be useful(?:(?!<\/h2>)[\s\S])*<\/h2>/gi, '<h2>Built in Uganda, aiming to be useful globally</h2>')
      .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, tag => rewriteUrlAttribute(tag, 'href'))
      .replace(/<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/gi, tag => rewriteUrlAttribute(tag, 'content'))
      .replace(/<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/gi, tag => rewriteUrlAttribute(tag, 'content'));
    if (normalized !== original) { writeFileSync(file, normalized); updated += 1; }
  }
  return updated;
}
const normalizedSiteContent = normalizeSiteContent(output);
console.log('Normalized Averse contact, canonical and mission content on ' + normalizedSiteContent + ' HTML pages.');

// Re-encode deployed JPEG and PNG assets without changing dimensions, filenames,
// transparency or source files. Only replace an asset when the result is smaller.
async function optimizeImages(directory) {
  let count = 0;
  let saved = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      const nested = await optimizeImages(file);
      count += nested.count;
      saved += nested.saved;
      continue;
    }
    const ext = extname(entry.name).toLowerCase();
    if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue;
    try {
      const original = readFileSync(file);
      const optimized = ext === '.png'
        ? await sharp(original, { failOn: 'none' }).png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toBuffer()
        : await sharp(original, { failOn: 'none' }).jpeg({ quality: 82, mozjpeg: true, progressive: true, chromaSubsampling: '4:2:0' }).toBuffer();
      if (optimized.length < original.length) {
        writeFileSync(file, optimized);
        count += 1;
        saved += original.length - optimized.length;
      }
    } catch (error) {
      console.warn('Image optimization skipped:', file.replace(output + '/', ''), error.message);
    }
  }
  return { count, saved };
}

const optimized = await optimizeImages(join(output, 'assets'));
console.log('Averse static site built into dist/.');
console.log(`Optimized ${optimized.count} raster images; saved ${(optimized.saved / 1024).toFixed(1)} KiB.`);
