<div align="center">

<img src="assets/averse-banner.svg" alt="Averse — Technology for real-world progress" width="100%">

<p>
  <a href="https://averse.site/"><img src="https://img.shields.io/badge/Website-averse.site-101b2b?style=for-the-badge&logo=googlechrome&logoColor=c9ef72" alt="Visit Averse"></a>
  <a href="https://github.com/Augak/Averse"><img src="https://img.shields.io/badge/GitHub-Repository-24292f?style=for-the-badge&logo=github" alt="GitHub repository"></a>
  <img src="https://img.shields.io/badge/Hosting-Cloudflare%20Pages-f38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Pages hosting">
</p>

### An independent multidisciplinary technology venture

**Building practical digital products across education, employment and information integrity.**

[Website](https://averse.site/) · [Services](https://averse.site/services.html) · [Products](https://averse.site/products.html) · [About](https://averse.site/about.html) · [Founders](https://averse.site/team.html) · [Contact](https://averse.site/contact.html)

</div>

---

## About Averse

Averse is an independent multidisciplinary technology venture founded by **Moses Kamps, Paul Byamukama and Kastine Augak**. The company brings together products and technical services focused on practical needs across education, employment, information integrity and digital development.

The founders' collaboration began around **2022**, through secondary-school ICT activities, technology presentations and small digital projects. Their work grew into educational products and later expanded into employment technology and information integrity.

The founders explain the name through two ideas: **A** represents a triangle symbolising the three co-founders, while **Verse** evokes the universe, vastness and possibilities.

## What we work on

| Area | Focus |
|---|---|
| Education technology | Learning support, educational resources and school analytics |
| Employment technology | Job discovery and recruiter-to-candidate connections |
| Information integrity | Tools addressing misinformation, disinformation, scams and cyberbullying |
| Digital product development | Web applications, software products and digital systems |
| Technology services | Web development, software engineering, AI integration and product strategy |

## Product portfolio

### SomaGPT
An AI-supported educational platform for students and educators, including learning assistance, exam preparation and educational resources. **Status: paused.**

- Product: https://somagptofficial.netlify.app/
- Averse overview: https://averse.site/products/somagpt.html

### Soma Analytics
A school administration and analytics product concept/prototype covering enrolment, attendance, academic performance, reporting and school administration. **Status: working prototype; not represented as deployed in schools.**

- Averse overview: https://averse.site/products/soma-analytics.html

### Jobora
A job discovery platform for remote, hybrid and on-site opportunities, with an interactive job map.

- Product: https://tryjobora.com/
- Averse overview: https://averse.site/products/jobora.html

### iVerifyAI
An information-verification product addressing misinformation, disinformation, scams and cyberbullying, with an initial focus on Uganda and East Africa.

- Product: https://iverifyai.vercel.app/
- Averse overview: https://averse.site/products/iverifyai.html

Product status and capability descriptions are founder-reported and may change. A prototype should not be described as a fully deployed service.

## Founding team

| Founder | Role at Averse | Main responsibility |
|---|---|---|
| **Moses Kamps** | Co-Founder, Chief Executive Officer and Head of Marketing | Executive leadership and marketing |
| **Paul Byamukama** | Co-Founder and Chief Technology Officer | Technical direction and engineering |
| **Kastine Augak** | Co-Founder, Chief Product Officer and Finance Manager | Product direction and finance |

These are working roles and do not state or imply specific equity, voting or legal-directorship arrangements.

## Website technology

The public website is a lightweight, multi-page static site built primarily with:

- **HTML5** for semantic document structure and content.
- **CSS3** for responsive layouts and presentation.
- **Vanilla JavaScript** for navigation and interactive behaviours.
- **SVG, PNG and WebP/JPEG assets** for identity and imagery.
- **JSON-LD structured data** for relevant organisation, people, website, product and page entities.

The site does not require a JavaScript framework or package-manager installation to serve its static pages.

## Hosting and deployment

- **Production:** https://averse.site/ — Cloudflare Pages, automatically deployed from the GitHub production branch.
- **Staging/preview:** https://augak.github.io/Averse/ — GitHub Pages project site, served from the repository without claiming the production domain.
- **Source repository:** https://github.com/Augak/Averse
- **Assets:** the site is plain static HTML, CSS and JavaScript; root-relative build output is not required and there is no Vite/Astro bundler.

A successful Git commit does not by itself prove that production has deployed. Confirm the Cloudflare Pages deployment status and test the live domain after publishing.

### Cloudflare Pages configuration

The repository includes:

- `_headers` — response header and cache policy for Cloudflare Pages.
- `_redirects` — contains one Cloudflare Pages rule redirecting `https://www.averse.site/*` to `https://averse.site/:splat` with a permanent 301. HTTP-to-HTTPS is handled by the Cloudflare zone's **Always Use HTTPS** setting; do not add HTTP redirect rules here.
- No `CNAME` file is present in the repository. Cloudflare Pages custom-domain routing is configured in Cloudflare; GitHub Pages continues to use the `augak.github.io/Averse/` project URL.
- No repository `CNAME` file is required for this Cloudflare Pages setup: `averse.site` and `www.averse.site` are active custom domains on the Pages project, and their proxied DNS CNAME records point to the project's `averse-bzn.pages.dev` target.
- `robots.txt` — crawler access guidance and XML sitemap location.
- `sitemap.xml` — machine-readable URL discovery.
- `llms.txt` — concise company, product and page context for AI-assisted discovery.
- `.well-known/ard.json` — Agentic Resource Discovery manifest advertising the published Averse website guide skill.
- `agent-skills/averse-site/SKILL.md` — agent-facing navigation and factual-grounding instructions.
- Declarative WebMCP annotations on the homepage service selector, project enquiry, team application and help search forms; these describe the existing user-controlled workflows without inventing backend submission.
- `.well-known/security.txt` — security contact/disclosure information.

The current `_headers` policy asks browsers to revalidate HTML, the root document and discovery files (`sitemap.xml`, `robots.txt`, `llms.txt`), while files under `/assets/` use a one-day browser cache with stale-while-revalidate and a separate seven-day Cloudflare edge TTL through `Cloudflare-CDN-Cache-Control`. It also sets HSTS for the apex host and baseline security headers. No fixed `Expires` dates are used: a static date becomes stale and can contradict the rolling `Cache-Control` policy. Cloudflare Cache Rules can independently control edge caching; edge TTL and browser TTL are separate settings. Review live response headers after changing Cloudflare rules.

## Repository structure

The project is a multi-page website. Main entry points include:

```text
Averse/
├── index.html
├── about.html
├── services.html
├── service-details.html
├── products.html
├── projects.html
├── portfolio.html
├── team.html
├── founders.html
├── moses-kamps.html
├── paul-byamukama.html
├── kastine-augak.html
├── contact.html
├── blog*.html
├── guide-*.html
├── help*.html
├── services/
├── products/
├── industries/
├── locations/
├── portfolio/
├── blog/
├── assets/
│   ├── css/
│   ├── js/
│   ├── fonts/
│   ├── img/
│   ├── favicon.svg
│   └── style.css
├── .well-known/
│   └── security.txt
├── _headers
├── _redirects
├── robots.txt
├── sitemap.xml
├── sitemap.html
├── llms.txt
└── README.md
```

## Local preview

No framework installation is required. Clone or download the repository, then serve the project root with a local static server:

```bash
python -m http.server 8000
```

Open http://localhost:8000 in a browser. Relative paths and nested pages should be tested through the local server rather than relying only on opening individual files directly.

## Search, GEO and AI discovery

The repository provides several discovery foundations:

1. Page-level titles, descriptions and canonical URLs.
2. Open Graph metadata for social previews.
3. JSON-LD structured data where appropriate.
4. `robots.txt` and `sitemap.xml` for crawler discovery.
5. `llms.txt` as a concise, human-readable guide to Averse and its public pages.
6. `/.well-known/ard.json` as the ARD v1.0 discovery manifest for the published website guide skill.
7. Averse's annotated WebMCP forms, which expose the homepage service chooser, project enquiry preparation, team application preparation and help search as declarative browser tools where the browser supports WebMCP.
6. Internal links between company, founder, service, product, resource and policy pages.

These files support discovery but do not guarantee rankings, rich results, AI citations or a particular PageSpeed score. Search visibility depends on crawlability, content quality, external references, indexing and ongoing maintenance. Validate structured data and sitemap URLs after material site changes.

## Accessibility, performance and quality checks

Before publishing significant changes, review:

- Mobile layouts at narrow and wide viewport sizes.
- Keyboard navigation, visible focus, skip links and descriptive accessible names.
- Heading order, landmarks, form labels and meaningful image alternative text.
- Broken internal links, missing assets and incorrect canonical URLs.
- JavaScript console errors and failed network requests.
- JSON-LD syntax and consistency with visible page content.
- Response headers, cache behaviour and Cloudflare deployment status.
- PageSpeed Insights on the canonical production domain.

Do not report a score as achieved unless it has been measured on the deployed site. Avoid adding heavy scripts, duplicate schema or unverified claims merely to influence automated audits.

## Automated quality checks\n\nThe repository includes `scripts/site_quality.py`, a dependency-free Python release check, and `.github/workflows/site-quality.yml`, which runs it on pushes to `main`, pull requests and manual dispatch. The check validates the ARD JSON structure and local skill target, the `llms.txt` heading, `robots.txt` sitemap/Agentmap declarations, sitemap XML uniqueness and local file coverage, JSON-LD syntax on sitemap pages, all four expected WebMCP forms and their parameter descriptions, and the Cloudflare content types for agent resources. A passing workflow is a repository-level static check; it does not replace browser-based interaction testing, a live HTTP header audit, Lighthouse/PageSpeed Insights or ARD's official conformance suite.\n\n## Change management

**Every website change should be documented in this README in the same change set.** Update the relevant sections whenever a change affects:

- Page structure, navigation or repository layout.
- Features, interactions or accessibility behaviour.
- Branding, visual assets, fonts or favicon files.
- SEO metadata, structured data, GEO or AI discovery resources.
- Hosting, domain, Cloudflare settings, redirects or response headers.
- Product descriptions, founder roles, contact details or product status.
- Development, testing or deployment procedures.

For each substantial update, add a short entry below describing what changed and any required deployment or validation action. Keep documentation factual; distinguish implemented changes from planned work.

### Recent maintenance

- Added descriptive, screen-reader-hidden anchor text to the four icon-only floating links on `services.html` (call, WhatsApp, message and back-to-top). This preserves the existing visual design while giving link audits and assistive technology meaningful link names.
- Corrected the custom 404 page's recovery links to use the custom-domain root (`/`) and root-relative destinations; removed the unnecessary relative JavaScript include that could itself fail on nested 404 paths. Added Cloudflare Pages redirects for legacy `/Averse` and `/Averse/*` paths so old project-prefixed URLs resolve to the corresponding canonical site paths. Validate redirects after deployment.

- Expanded the root `llms.txt` with canonical company facts, founder roles, product status, services, resources, policies and explicit AI-agent citation/accuracy guidance.
- Published an ARD v1.0 manifest at `/.well-known/ard.json` and a linked Averse website guide skill at `/agent-skills/averse-site/SKILL.md`; advertised the manifest using `Agentmap` in `robots.txt` and `rel="ard"` in page metadata.
- Added declarative WebMCP annotations and parameter descriptions to all four currently identified forms: homepage service selection, contact enquiry, team application and help-centre search. The descriptions accurately state that enquiry/application messages are prepared for the visitor to send and are not submitted to a server.
- Updated Cloudflare Pages `_headers` with explicit content types and revalidation policies for the ARD manifest and agent skill Markdown resource.

- Updated the browser favicon to a higher-contrast navy, gold and teal Averse mark for improved small-tab visibility.
- Added automated release checks for sitemap targets, JSON-LD syntax, ARD/llms.txt/robots discovery, WebMCP form annotations and Cloudflare agent-resource content types. The check runs through GitHub Actions on pushes and pull requests.
- Fixed the Services page floating call shortcut: it now opens the accessible contact-number chooser, which offers the published Averse phone numbers for calling; the message shortcut offers SMS choices.
- Updated this README to use the canonical `https://averse.site/` domain and document the current static-site and Cloudflare Pages setup.\n- A live fetch audit confirmed that the homepage, `llms.txt`, ARD manifest, agent skill, `robots.txt` and the 69-URL XML sitemap are publicly reachable. It identified canonical-versus-final-URL mismatches on `/contact`, `/join` and `/help`; the corresponding page canonical URLs were aligned with Cloudflare's clean URLs in the latest fix commits. Recheck the deployed HTML after Cloudflare finishes publishing.
- Reworked `_headers`: removed fixed calendar-date `Expires` values, applied explicit revalidation to the homepage and crawler discovery files, set one-day browser and seven-day Cloudflare edge caching for static assets, and added HSTS plus a cross-domain policy header. Confirm actual response headers separately from repository configuration.

## Collaboration

Averse welcomes thoughtful conversations about technology, product development and potential collaboration. For project enquiries, use the official [contact page](https://averse.site/contact.html). For technical issues with this repository, open a GitHub issue with reproducible details.

Keep contributions practical, accessible, mobile-friendly, maintainable and honest about implementation status. Do not commit secrets, private credentials or personal information.

---

<div align="center">

**Averse — Building for solutions.**

<sub>© Averse. Built with purpose.</sub>

</div>


## Accessibility and descriptive link text

Homepage service links and service-page detail links use visible, service-specific anchor text rather than repeated generic labels. This helps visitors and assistive technology understand each link's destination and improves link-purpose clarity for automated audits. The homepage links target the matching sections in `services.html`; the service-page links target the corresponding sections in `service-details.html`.


### Canonical URL and homepage metadata maintenance

The homepage WebSite structured data includes a concise, source-grounded description and English language declaration. The dual-theme logo link has one explicit accessible name, while its decorative image variants are hidden from assistive technology. Directory index pages retain their intended canonical destinations on `https://averse.site/` rather than the legacy GitHub Pages hostname; the guides index is canonical to its own directory URL. The production host redirects remain managed in Cloudflare, and the existing crawler policy and 69-entry XML sitemap are retained because they already advertise the canonical domain and real repository pages.

## January 2027 contact and founder-page corrections

- Standardised the public studio email to `hello@averse.site` in the homepage and all three founder profiles, including their Organization structured data.
- Aligned the homepage contact panel and company address schema with the published Fort Portal City, Uganda location and retained the existing published studio telephone number.
- Confirmed each founder profile has a distinct biography and real profile links; external profile links include `rel="me noopener noreferrer"`.
- Corrected the Kastine profile so Apex Web Services is described as an early-stage concept, not an operating company.
- Kept the decorative header logo images hidden from assistive technology and the visible Averse wordmark as the single link label.
- Kept the Cloudflare-only WWW-to-apex redirect, the canonical sitemap (69 real repository pages, each with a 2027-01-01 last-modified date), and the existing ARD declaration in `robots.txt`.
- Verified the repository tree contains no `CNAME` file and that the sitemap URLs map to tracked HTML files or directory index pages.

The GitHub Actions static-quality workflow and the two hosting deployments must still finish before this change set can be called fully deployed. The static tree checks above do not substitute for browser interaction or live HTTP-header testing.


## Averse brand mark and browser favicon

- The full Averse logo used in the site content is retained; the browser-tab icon uses the brand's hexagon-and-three-node mark so it remains recognisable at small sizes.
- `assets/favicon.svg` is the primary scalable favicon. It uses a high-contrast light mark on a deep navy field and is linked by the homepage and the static-page generator.
- The favicon is a compact mark-only treatment; it does not replace or recolour the full wordmark used in the website.


### Multicolour Averse wordmark and slogan

- Updated the website wordmark to use the six reference colours: green, blue, yellow, red, cyan and magenta.
- Added the tagline **We Build For Solutions** directly beneath the wordmark in the site header and generated page header/footer branding.
- Kept the favicon as the compact high-contrast brand symbol for browser tabs.


## January 2027 routing, static build and accessibility maintenance

- Added a dependency-free Node build command (npm run build) that copies the existing static multi-page website into dist/ and overlays the public/ deployment files. The project remains plain HTML, CSS and JavaScript; Vite is not introduced.
- Added public/_redirects, public/robots.txt and public/sitemap.xml. The build copies them directly to the root of dist/; the existing root robots.txt and sitemap.xml remain available for root-directory static hosting and GitHub Pages.
- Added Cloudflare clean-path rewrites for the three founder profiles and Services before the catch-all fallback. The www-to-apex rule remains HTTPS-only; no HTTP redirect rules or CNAME file are added.
- Set homepage impact counters' initial values to their final values (4 products built, 2 products launched and 3 founders) so a zero-value animation fallback is never shown. The separate reach metric is labelled as a target, not an achieved result.
- Simplified homepage and founder-page header branding to one decorative logo image and one accessible Averse name. The multicolour wordmark and We Build For Solutions tagline remain visible.
- Added a Sitemap link and retained the single primary studio email and phone in the homepage footer. Copyright is explicitly © 2027 Averse.
- Founder profile social sections already contain real profile links; no placeholder social URLs were added.
- Added a build verification script and wired it into GitHub Actions. The workflow checks the required dist/ files and confirms no CNAME file is present in the output.
- Cloudflare Pages should use build command npm run build and output directory dist if the project is configured for build-based deployment. GitHub Pages can continue serving the repository root; its host does not interpret Cloudflare _redirects rules.


### Official Averse logo lockup

- Added `assets/averse-logo.svg`, based on the supplied Averse logo reference: white hexagonal network symbol on black, followed by the green, blue, yellow, red, cyan and magenta Averse wordmark.
- Replaced the homepage header wordmark and generated-page header/footer wordmarks with this single logo asset. Its accessible alternative text includes the company name and slogan, **We Build For Solutions**.
- Kept the compact high-contrast favicon separate for browser tabs.


- Updated the shared Averse logo asset to display the exact slogan **We Build For Solutions** directly beneath the multicolour wordmark, matching the supplied header reference. The same asset is used by the site header and generated-page footer/header branding.

- Removed the solid black background from `assets/averse-logo.svg`; the logo now has a transparent background for use on the site's dark header and other surfaces.


### Founder-page routing on Cloudflare Pages

- The site is a multi-page static HTML website, not an SPA. Do not use a `/* /index.html 200` catch-all: it masks real pages and can conflict with Cloudflare Pages' native clean-URL handling for `.html` files.
- Founder pages (`kastine-augak.html`, `moses-kamps.html`, `paul-byamukama.html`) are served as static HTML. Cloudflare Pages handles their clean extensionless URLs automatically; no manual 200 rewrites are required.
- `_redirects` and `public/_redirects` retain only the HTTPS `www` to apex canonical-host redirect. HTTP-to-HTTPS remains controlled by Cloudflare's Always Use HTTPS setting.


### Site-wide header branding and quality review

- Standardized the header logo across both site design systems to use the exact paired light/dark logo artwork already used by the Services page.
- The shared header treatment overrides page-specific logo markup, so the homepage, founder pages, standard content pages and newer product pages display one consistent logo without changing their navigation or page content.
- Light headers use `assets/img/logo.png`; dark-theme headers use `assets/img/logo-light.png`. The compact mobile size is retained on narrow screens.
- Added static quality checks to prevent either shared stylesheet from losing the canonical logo assets.


## Social sharing and footer navigation

- The footer Averse logo links to the homepage using a page-relative `index.html` destination, so it works on both the production domain and the GitHub Pages project preview.
- Indexable pages should publish a canonical URL, page-specific title and description, Open Graph title/description/URL/image, and Twitter large-image card metadata.
- Shared social preview imagery is served from `https://averse.site/assets/img/image_7d098c07.jpg`; keep this image publicly reachable over HTTPS and update metadata when the asset changes.
- Current indexable HTML pages carry page-specific canonical, Open Graph and Twitter card metadata. `scripts/site_quality.py` checks these tags on sitemap pages and verifies footer logo home links across HTML pages. Validate real previews with platform debuggers after deployment; HTML tags alone cannot guarantee how each platform caches or renders a preview.


## January 2027 products page correction

- Rebuilt `products.html` to use the current Averse portfolio design system and the same detailed, source-grounded product presentation as the main work page.
- Replaced the obsolete legacy-page messaging with a complete Products overview for SomaGPT, Soma Analytics, Jobora and iVerifyAI, including accurate status descriptions, product screenshots, links and FAQs.
- Updated the page canonical URL, Open Graph URL and page/structured-data references to `https://averse.site/products.html`. Product detail pages remain under `/products/`.
- The Products page remains a static HTML page and is included in the existing sitemap; verify its live deployment and mobile rendering after Cloudflare Pages publishes the commit.


- Added a repository-wide internal reference audit for HTML links, fragment targets, scripts, styles, image sources, media sources and CSS `url()` assets. The check runs in GitHub Actions and reports missing local targets with the source page and reference.
- Made the page-specific footer image an accessible, keyboard-focusable link back to the Averse homepage. The image remains decorative background media while the enclosing anchor provides the home navigation action.

- The production build now uses Sharp to re-encode JPEG and PNG assets in `dist/` at deployment time, preserving dimensions, filenames and PNG transparency; original source images remain untouched. Assets are replaced only when the encoded output is smaller. GitHub Actions installs the build dependency before running the build.
- Added final responsive guardrails to both active stylesheets for tablet and small-screen grid collapse, consistent section spacing, safe media sizing and footer wrapping.

- Added Cloudflare Pages redirects for legacy GitHub Pages `/Averse/`-prefixed paths, so links authored for the staging project path resolve to canonical production paths. The internal-link audit now understands this staging prefix and excludes the generated `dist/` duplicate tree.
- Repaired missing `#whatsapp` navigation by adding a matching destination on the contact page, and replaced six malformed numeric tutorial URLs with descriptive YouTube search destinations.

- Replaced the third-party QR-code image request with the repository-hosted WhatsApp group QR SVG. Footer QR and logo images now resolve from the shared script's detected site root, including nested pages.

- The production copy step now excludes repository-only documentation, package manifests, the unused legacy site generator and Git metadata from `dist/`. Build verification fails if these developer-only files are accidentally published.


## January 2027 transport security and clickjacking protection

- Enabled Cloudflare **Always Use HTTPS** for the `averse.site` zone (confirmed live in zone settings). HTTP requests are redirected to HTTPS at the edge; HTTPS automatic rewrites are also enabled. The existing permanent `www` to apex redirect remains in place.
- Raised the minimum TLS version from TLS 1.0 to **TLS 1.2**. TLS 1.3 remains enabled.
- Enabled Cloudflare Strict Transport Security with a one-year max-age and `nosniff`; subdomain inclusion and preload remain disabled until every subdomain has been verified to support HTTPS.
- Added `Content-Security-Policy: frame-ancestors 'self'` alongside `X-Frame-Options: SAMEORIGIN` to prevent framing by untrusted origins and mitigate clickjacking. The policy deliberately does not impose a restrictive `default-src` that could break the site's existing assets or forms.
- Kept the existing JSON-LD syntax audit and documented that schema validation must be checked against the visible page content and Schema.org vocabulary; a valid JSON parse alone is not proof of rich-result eligibility.
- Live configuration was read back from Cloudflare after the change. Recheck response headers and HTTP redirect chains after the Pages deployment; repository settings and Cloudflare zone settings are separate layers.
