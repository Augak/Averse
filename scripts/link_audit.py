#!/usr/bin/env python3
"""Audit local HTML, asset and stylesheet references for the Averse static site."""
from __future__ import annotations
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
ERRORS: list[str] = []
CHECKS = 0
SKIP_SCHEMES = {"mailto", "tel", "javascript", "data", "blob"}

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs: list[tuple[str, str]] = []
        self.ids: set[str] = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.add(a["id"])
        if tag == "a" and a.get("name"): self.ids.add(a["name"])
        for key in ("href", "src", "poster", "action"):
            value = a.get(key)
            if value: self.refs.append((value, f"{tag}[{key}]"))
        for value in (a.get("srcset") or "").split(","):
            candidate = value.strip().split()
            if candidate: self.refs.append((candidate[0], f"{tag}[srcset]"))

def resolve_local(raw: str, source: Path) -> tuple[Path | None, str]:
    parsed = urlparse(raw.strip())
    if parsed.scheme.lower() in SKIP_SCHEMES or raw.startswith("//"): return None, ""
    if parsed.scheme and parsed.netloc and parsed.netloc.lower() not in {"averse.site", "www.averse.site"}: return None, ""
    path = unquote(parsed.path)
    # /Averse is the GitHub Pages project prefix; map it to the repository root
    # for static checks while Cloudflare redirects it on the production domain.
    if path == "/Averse": path = "/"
    elif path.startswith("/Averse/"): path = path[len("/Averse"):]
    if parsed.netloc: path = "/" + path.lstrip("/")
    if not path: target = source
    elif path.startswith("/"): target = ROOT / path.lstrip("/")
    else: target = source.parent / path
    target = target.resolve()
    try: target.relative_to(ROOT.resolve())
    except ValueError: return None, ""
    if target.is_dir():
        index = target / "index.html"
        if index.is_file(): target = index
        elif target.with_suffix(".html").is_file(): target = target.with_suffix(".html")
        else: target = index
    elif not target.exists() and not target.suffix:
        if target.with_suffix(".html").is_file(): target = target.with_suffix(".html")
        elif (target / "index.html").is_file(): target = target / "index.html"
    return target, parsed.fragment

def main():
    global CHECKS
    pages = sorted(p for p in ROOT.rglob("*.html") if not any(part in {".git", "node_modules", "dist"} for part in p.parts))
    parsed_pages: dict[Path, PageParser] = {}
    for page in pages:
        parser = PageParser()
        try: parser.feed(page.read_text(encoding="utf-8"))
        except Exception as exc:
            ERRORS.append(f"{page.relative_to(ROOT)}: cannot parse HTML: {exc}")
            continue
        parsed_pages[page.resolve()] = parser
    for page, parser in parsed_pages.items():
        for raw, kind in parser.refs:
            target, fragment = resolve_local(raw, page)
            if target is None: continue
            CHECKS += 1
            if not target.is_file():
                ERRORS.append(f"{page.relative_to(ROOT)}: broken {kind} reference: {raw}")
                continue
            if fragment and target.suffix.lower() in {".html", ".htm"}:
                dest = parsed_pages.get(target.resolve())
                if dest is None:
                    dest = PageParser()
                    try: dest.feed(target.read_text(encoding="utf-8"))
                    except Exception: dest = None
                if dest and fragment not in dest.ids:
                    ERRORS.append(f"{page.relative_to(ROOT)}: missing anchor #{fragment} in {target.relative_to(ROOT)}")
    for css in ROOT.rglob("*.css"):
        if any(p in {".git", "node_modules", "dist"} for p in css.parts): continue
        text = css.read_text(encoding="utf-8", errors="replace")
        for raw in re.findall(r"url\(\s*(['\"]?)(.*?)\1\s*\)", text, re.I):
            value = raw[1].strip()
            if not value or value.startswith("#") or value.startswith("data:") or value.startswith("http"): continue
            target, _ = resolve_local(value, css)
            if target is None: continue
            CHECKS += 1
            if not target.is_file(): ERRORS.append(f"{css.relative_to(ROOT)}: broken CSS asset: {value}")
    print(f"Internal link audit: {CHECKS} references checked across {len(pages)} HTML pages.")
    if ERRORS:
        print(f"FAIL: {len(ERRORS)} broken local reference(s)")
        for error in ERRORS: print(" - " + error)
        return 1
    print("PASS: all checked local pages, fragments, scripts, styles and assets resolve.")
    return 0

if __name__ == "__main__": sys.exit(main())
