# Averse site design notes

## Design direction

A restrained, reference-informed visual system for Averse's existing static site. The reference measurements guide typography, palette, fixed navigation, dark hero treatment and section spacing; all page copy, layouts and product details are original to Averse. No third-party prose, trademarks, photographs or fabricated proof points are used. The homepage uses an original typographic composition rather than borrowed imagery.

## Tokens

- Font stack: Roboto with local system sans-serif fallbacks; no remote font request or build dependency.
- Navy `#0b1f3f`, blue `#1766c4`, orange `#ffb375`, pale blue `#eef4fb`, white `#ffffff`.
- Body and reading text: 16px minimum; muted copy retains high contrast.
- Fixed white header: 82px; centered content max-width 1200px.
- Border-first editorial components, solid backgrounds, generous spacing; no gradients, decorative badges or fake stats.

## Structure

- Home sequence: introduction, areas of work, process outline, Averse products, pricing note, FAQs, journal note and contact CTA.
- Core pages: services, portfolio, pricing, about, founders, journal, contact and FAQ.
- Product detail pages preserve existing legacy URLs and founder-supplied details for SomaGPT, Soma Analytics, Jobora and iVerifyAI.
- Representative service pages, 53 specialty route placeholders, industry and location pages, guide/article routes, case-study templates and legal-page placeholders support the requested site map.
- Existing `.html` URLs remain available. Directory `index.html` aliases support cleaner static-hosting routes. Sitemap includes generated routes.

Pages explicitly label unconfirmed services, rates, client work, legal terms and editorial content as placeholders. No contact form implies a successful submission; only the confirmed GitHub contact route is linked.

## Accessibility and behavior

Semantic landmarks and headings, skip link, visible focus states, keyboard-operable disclosures, high-contrast text, mobile navigation with `aria-expanded`, Escape/outside-click close behavior, and reduced-motion support. JavaScript remains small and dependency-free. Body text is at least 16px, with 14px minimum metadata/navigation text.

## Files

- `assets/css/style.css` — shared responsive editorial design system.
- `assets/js/main.js` — accessible mobile navigation and dynamic copyright year.
- `build_site.py` — deterministic generator for the HTML route set and sitemap.
- `sitemap.xml` — generated inventory of local HTML routes.
