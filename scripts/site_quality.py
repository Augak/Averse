#!/usr/bin/env python3
"""Dependency-free release checks for Averse's static site and agent discovery."""
from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
errors: list[str] = []
checks = 0


def check(condition: bool, message: str) -> None:
    global checks
    checks += 1
    if not condition:
        errors.append(message)


class FormAudit(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.forms: list[dict] = []
        self.current: dict | None = None
        self.jsonld: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        a = dict(attrs)
        if tag == "form":
            self.current = {"name": a.get("toolname"), "description": a.get("tooldescription"), "fields": []}
            self.forms.append(self.current)
        elif self.current is not None and tag in {"input", "select", "textarea"}:
            if a.get("type", "").lower() not in {"submit", "button", "reset", "image"}:
                self.current["fields"].append((a.get("name"), a.get("toolparamdescription")))
        if tag == "script" and a.get("type", "").lower() == "application/ld+json":
            self._capture_jsonld = True
            self._jsonld_parts = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "form":
            self.current = None
        if tag == "script" and getattr(self, "_capture_jsonld", False):
            self.jsonld.append("".join(self._jsonld_parts))
            self._capture_jsonld = False

    def handle_data(self, data: str) -> None:
        if getattr(self, "_capture_jsonld", False):
            self._jsonld_parts.append(data)


def local_file_for_url(url: str) -> Path | None:
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc != "averse.site":
        return None
    path = parsed.path.lstrip("/")
    candidate = ROOT / (path or "index.html")
    if candidate.is_file():
        return candidate
    html_candidate = candidate.with_suffix(".html")
    if html_candidate.is_file():
        return html_candidate
    index = candidate / "index.html"
    if index.is_file():
        return index
    return None


# Discovery resources.
try:
    ard = json.loads((ROOT / ".well-known/ard.json").read_text(encoding="utf-8"))
    check(ard.get("specVersion") == "1.0", "ARD: specVersion must be 1.0")
    check(isinstance(ard.get("entries"), list) and bool(ard["entries"]), "ARD: entries must be a non-empty array")
    for i, entry in enumerate(ard.get("entries", [])):
        for key in ("identifier", "displayName", "type", "url", "description", "version", "representativeQueries", "capabilities"):
            check(key in entry, f"ARD entry {i}: missing {key}")
        check(bool(entry.get("representativeQueries")), f"ARD entry {i}: representativeQueries is empty")
        check(bool(entry.get("capabilities")), f"ARD entry {i}: capabilities is empty")
        if entry.get("url"):
            check(local_file_for_url(entry["url"]) is not None, f"ARD entry {i}: target does not map to a repository file")
except Exception as exc:
    errors.append(f"ARD JSON could not be parsed: {exc}")

llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
check(bool(re.search(r"^#\s+\S", llms, re.M)), "llms.txt must start with an H1 heading")
check("https://averse.site/" in llms, "llms.txt must identify the canonical website")

robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
check("Sitemap: https://averse.site/sitemap.xml" in robots, "robots.txt must advertise the XML sitemap")
check("Agentmap: https://averse.site/.well-known/ard.json" in robots, "robots.txt must advertise the ARD manifest")
check("Agentmap: https://averse.site/.well-known/ard.json" in robots, "robots.txt must advertise the ARD manifest")

# Sitemap structure, uniqueness and local target coverage.
try:
    root = ET.parse(ROOT / "sitemap.xml").getroot()
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [node.text or "" for node in root.findall(".//sm:loc", ns)]
    check(len(locations) > 0, "sitemap.xml contains no URL locations")
    check(len(locations) == len(set(locations)), "sitemap.xml contains duplicate URLs")
    for loc in locations:
        check(local_file_for_url(loc) is not None, f"Sitemap URL has no matching file: {loc}")
except Exception as exc:
    errors.append(f"sitemap.xml could not be parsed: {exc}")

# Check every sitemap HTML page's JSON-LD and the four declared browser tools.
expected_tools = {
    "choose_project_service",
    "prepare_project_enquiry",
    "prepare_team_application",
    "search_averse_help",
}
found_tools: set[str] = set()
for loc in locations if "locations" in locals() else []:
    page = local_file_for_url(loc)
    if not page or page.suffix.lower() != ".html":
        continue
    parser = FormAudit()
    try:
        html_text = page.read_text(encoding="utf-8")
        parser.feed(html_text)
        head = html_text.split("</head>", 1)[0].lower()
        if 'name="robots" content="noindex' not in head:
            for label, pattern in (
                ("canonical URL", r'<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\']https://averse\.site/[^"\']*["\']'),
                ("Open Graph title", r'<meta\b[^>]*property=["\']og:title["\'][^>]*content=["\'][^"\']+["\']'),
                ("Open Graph description", r'<meta\b[^>]*property=["\']og:description["\'][^>]*content=["\'][^"\']+["\']'),
                ("Open Graph URL", r'<meta\b[^>]*property=["\']og:url["\'][^>]*content=["\']https://averse\.site/[^"\']*["\']'),
                ("Open Graph image", r'<meta\b[^>]*property=["\']og:image["\'][^>]*content=["\']https://[^"\']+["\']'),
                ("Twitter card", r'<meta\b[^>]*name=["\']twitter:card["\'][^>]*content=["\']summary_large_image["\']'),
                ("Twitter image", r'<meta\b[^>]*name=["\']twitter:image["\'][^>]*content=["\']https://[^"\']+["\']'),
            ):
                check(bool(re.search(pattern, head)), f"{page.relative_to(ROOT)}: missing or invalid {label}")
    except Exception as exc:
        errors.append(f"Could not parse {page.relative_to(ROOT)}: {exc}")
        continue
    for raw in parser.jsonld:
        try:
            document = json.loads(raw)
            check(isinstance(document, (dict, list)), f"{page.relative_to(ROOT)}: JSON-LD root must be an object or array")
            if isinstance(document, dict):
                check(bool(document.get("@context")), f"{page.relative_to(ROOT)}: JSON-LD is missing @context")
                check(bool(document.get("@graph") or document.get("@type")), f"{page.relative_to(ROOT)}: JSON-LD must declare @type or @graph")
            def validate_schema_nodes(value):
                if isinstance(value, dict):
                    if "@type" in value:
                        types = value["@type"] if isinstance(value["@type"], list) else [value["@type"]]
                        check(bool(types) and all(isinstance(item, str) and bool(item.strip()) for item in types),
                              f"{page.relative_to(ROOT)}: JSON-LD @type must contain non-empty type names")
                    for child in value.values():
                        validate_schema_nodes(child)
                elif isinstance(value, list):
                    for child in value:
                        validate_schema_nodes(child)
            validate_schema_nodes(document)
        except Exception as exc:
            errors.append(f"Invalid JSON-LD in {page.relative_to(ROOT)}: {exc}")
    for form in parser.forms:
        if not form["name"]:
            continue
        found_tools.add(form["name"])
        check(bool(form["description"]), f"{page.relative_to(ROOT)}: WebMCP form {form['name']} has no tooldescription")
        check(bool(form["fields"]), f"{page.relative_to(ROOT)}: WebMCP form {form['name']} has no named fields")
        for name, description in form["fields"]:
            check(bool(name), f"{page.relative_to(ROOT)}: WebMCP form {form['name']} has an unnamed field")
            check(bool(description), f"{page.relative_to(ROOT)}: WebMCP field {name or '(unnamed)'} has no toolparamdescription")

for name in sorted(expected_tools - found_tools):
    errors.append(f"Missing expected WebMCP tool form: {name}")
for name in sorted(found_tools - expected_tools):
    errors.append(f"Unexpected WebMCP tool form (review allow-list): {name}")

headers = (ROOT / "_headers").read_text(encoding="utf-8")
check("Content-Type: text/plain; charset=utf-8" in headers, "_headers must set robots.txt to text/plain")
check("Content-Type: application/xml; charset=utf-8" in headers, "_headers must set sitemap.xml to application/xml")
check("Content-Type: application/ai-catalog+json; charset=utf-8" in headers, "_headers must set the ARD manifest content type")
check("Content-Type: text/markdown; charset=utf-8" in headers, "_headers must set the agent skill content type")
check("X-Frame-Options: SAMEORIGIN" in headers, "_headers must block framing by other origins")
check("Content-Security-Policy: frame-ancestors 'self';" in headers, "_headers must declare CSP frame-ancestors protection")
check("Strict-Transport-Security: max-age=31536000" in headers, "_headers must advertise one-year HSTS")
check("X-Content-Type-Options: nosniff" in headers, "_headers must prevent MIME sniffing")



# Footer wordmarks are linked directly in markup where available; older pages are
# normalized by their shared deferred script. Root and directory-index links are valid.
class FooterLogoAudit(HTMLParser):
    def __init__(self, page: Path) -> None:
        super().__init__(convert_charrefs=True)
        self.page = page
        self.anchor_href: str | None = None
        self.logo_hrefs: list[str | None] = []
        self.has_shared_script = False

    def handle_starttag(self, tag: str, attrs) -> None:
        a = dict(attrs)
        if tag == "a":
            self.anchor_href = a.get("href")
        elif tag == "img" and "flogo" in a.get("class", "").split():
            self.logo_hrefs.append(self.anchor_href)
        elif tag == "script" and "assets/main.js" in (a.get("src") or ""):
            self.has_shared_script = True

    def handle_endtag(self, tag: str) -> None:
        if tag == "a":
            self.anchor_href = None

    def validate(self) -> list[str]:
        problems: list[str] = []
        for href in self.logo_hrefs:
            if not href:
                if not self.has_shared_script:
                    problems.append(f"{self.page.relative_to(ROOT)}: unlinked footer logo has no shared script to add its home link")
                continue
            clean = href.split("#", 1)[0].split("?", 1)[0]
            resolved = (ROOT / clean.lstrip("/")) if clean.startswith("/") else (self.page.parent / clean)
            if resolved.is_dir():
                resolved = resolved / "index.html"
            if not resolved.exists() and not resolved.suffix:
                resolved = resolved / "index.html"
            if not resolved.is_file() or resolved.name.lower() != "index.html":
                problems.append(f"{self.page.relative_to(ROOT)}: footer logo does not resolve to a home index")
        return problems

for html_path in ROOT.rglob("*.html"):
    if any(part in {".git", "node_modules", "dist"} for part in html_path.parts):
        continue
    try:
        audit = FooterLogoAudit(html_path)
        audit.feed(html_path.read_text(encoding="utf-8"))
        errors.extend(audit.validate())
    except Exception as exc:
        errors.append(f"Could not audit footer logo in {html_path.relative_to(ROOT)}: {exc}")

for script_path in (ROOT / "assets/main.js", ROOT / "assets/js/main.js"):
    if script_path.is_file():
        script_text = script_path.read_text(encoding="utf-8")
        check("footer-home-link" in script_text and "Averse home" in script_text,
              f"{script_path.relative_to(ROOT)}: shared footer home-link normalizer is present")

print(f"Averse quality checks: {checks} assertions; {len(locations) if 'locations' in locals() else 0} sitemap URLs; {len(found_tools)} WebMCP forms found.")
if errors:
    print(f"FAIL: {len(errors)} issue(s)")
    for error in errors:
        print(f" - {error}")
    sys.exit(1)
print("PASS: discovery files, sitemap targets, JSON-LD, WebMCP annotations, Cloudflare content types and footer home links are valid.")
