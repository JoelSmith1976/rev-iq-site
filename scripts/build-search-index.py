#!/usr/bin/env python3
"""Build /search-index.json for the site search box (js/search.js).

Run from the repo root:  python3 scripts/build-search-index.py
A GitHub Action reruns this on every push to main, so new pages are picked up
automatically. Pages with a robots "noindex" meta tag are skipped.
"""
import json, pathlib, re
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "private", "api", "assets", "images", "scripts", "node_modules"}
SECTIONS = [
    ("insights/", "Insight"),
    ("articles/", "Resource"),
    ("resources/", "Resource"),
    ("skills/bundles/", "Skills bundle"),
    ("skills/", "AI Skill"),
    ("tools/", "Tool"),
    ("case-studies/", "Case study"),
    ("book", "Book"),
]
BODY_CHARS = 2400

def section_for(rel):
    for prefix, label in SECTIONS:
        if rel.startswith(prefix):
            return label
    return "Page"

def url_for(rel):
    if rel == "index.html":
        return "/"
    rel = rel[:-5]  # strip .html (cleanUrls)
    if rel.endswith("/index"):
        rel = rel[: -len("/index")]
    return "/" + rel

def clean(s):
    return re.sub(r"\s+", " ", s or "").strip()

docs = []
for path in sorted(ROOT.rglob("*.html")):
    rel = path.relative_to(ROOT).as_posix()
    if set(path.relative_to(ROOT).parts) & SKIP_DIRS:
        continue
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    robots = soup.find("meta", attrs={"name": "robots"})
    if robots and "noindex" in (robots.get("content") or "").lower():
        continue
    title = clean(soup.title.string if soup.title else "")
    title = re.sub(r"\s*\|\s*Rev-IQ( Advisory)?\s*$", "", title)
    desc_tag = soup.find("meta", attrs={"name": "description"})
    desc = clean(desc_tag.get("content") if desc_tag else "")
    price = ""
    amt = soup.select_one(".price .amt")
    if amt:
        # Paid product page: show the price and a "purchase required" note in results.
        # Distinct prices in the page's structured data (e.g. ebook and paperback).
        vals = sorted({float(v) for v in re.findall(r'"price"\s*:\s*"([0-9.]+)"', str(soup))})
        low = clean(amt.get_text())
        if len(vals) > 1:
            v = vals[0]
            low = "From A$" + (f"{v:,.2f}" if v % 1 else f"{v:,.0f}")
        price = low + " inc GST"
    main = soup.find("main") or soup.body
    if main is None:
        continue
    for tag in main(["script", "style", "noscript", "form", "svg", "nav"]):
        tag.decompose()
    h1 = main.find("h1")
    heading = clean(h1.get_text(" ")) if h1 else ""
    heads = [clean(h.get_text(" ")) for h in main.find_all(["h2", "h3"])]
    body = clean(main.get_text(" "))
    docs.append({
        "u": url_for(rel),
        "t": title or heading,
        "s": section_for(rel),
        "d": desc,
        "h": " · ".join(h for h in [heading] + heads if h)[:600],
        "b": body[:BODY_CHARS],
    })
    if price:
        docs[-1]["p"] = price

out = ROOT / "search-index.json"
out.write_text(json.dumps({"v": 1, "docs": docs}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Indexed {len(docs)} pages -> {out.name} ({out.stat().st_size // 1024} KB)")
