#!/usr/bin/env python3
"""Switch the site to a different custom domain in one step.

Usage:
    python3 set_domain.py                      # show the current domain
    python3 set_domain.py mozzisheets.com      # switch every canonical URL / sitemap / robots / CNAME

It updates: CNAME, robots.txt, sitemap.xml, and the https://<domain> URLs in every *.html file.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def current_domain() -> str:
    cname = ROOT / "CNAME"
    if cname.is_file():
        return cname.read_text(encoding="utf-8").strip()
    return ""


def main(argv: list[str]) -> int:
    old = current_domain()
    if len(argv) < 2:
        print(f"current domain: {old or '(none)'}")
        return 0

    new = argv[1].strip().lower()
    new = re.sub(r"^https?://", "", new).strip("/")
    if not re.fullmatch(r"[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}", new):
        print(f"not a valid domain: {argv[1]!r}")
        return 2

    changed: list[str] = []
    if old and old != new:
        for path in [ROOT / "sitemap.xml", ROOT / "robots.txt", ROOT / "404.html"] + list(ROOT.glob("*.html")) + list((ROOT / "products").glob("*.html")):
            if not path.is_file():
                continue
            text = path.read_text(encoding="utf-8")
            updated = text.replace(f"https://{old}", f"https://{new}").replace(f"http://{old}", f"https://{new}").replace(old, new)
            if updated != text:
                path.write_text(updated, encoding="utf-8")
                changed.append(str(path.relative_to(ROOT)))

    (ROOT / "CNAME").write_text(new + "\n", encoding="utf-8")

    print(f"domain: {old or '(none)'} -> {new}")
    if changed:
        print("updated files:")
        for c in changed:
            print("  -", c)
    print("CNAME written.")

    # quick leftovers check
    leftovers = []
    if old and old != new:
        for path in ROOT.rglob("*"):
            if path.is_file() and path.suffix in {".html", ".xml", ".txt"} and path.name != "README.md":
                if old in path.read_text(encoding="utf-8", errors="ignore"):
                    leftovers.append(str(path.relative_to(ROOT)))
    print("leftover old-domain mentions:", leftovers or "none")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
