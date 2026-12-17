"""
Searches Wikimedia Commons for footage or stills and builds a numbered contact
sheet, for picking documentary assets by eye.

Usage (run with any Python that has Pillow, e.g. the SAM 2 environment):
  .cache/ml/sam2/bin/python -I tools/doc/commons_search.py "Bangkok skyline" \
      --type bitmap --min-width 1600 --limit 30 --out productions/x/assets/search/bangkok

Writes <out>/candidates.json (title, file URL, size, licence, author, credit,
description page) and <out>/sheet.jpg, where each thumbnail carries its index
in candidates.json. Only files whose licence is free for reuse (public domain,
CC0, CC BY, CC BY-SA) are kept; the licence and attribution go to the asset
ledger when a file is chosen.
"""

from __future__ import annotations

import argparse
import html
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

API = "https://commons.wikimedia.org/w/api.php"
UA = "DocAssetResearch/1.0 (python-urllib; low-volume media research)"
FREE = re.compile(r"^(public domain|pd|cc0|cc[- ]by(-sa)?[- ]?\d|cc by(-sa)? \d|cc-by(-sa)?|attribution|no restrictions)", re.I)


def get(url: str, retries: int = 6) -> bytes:
    """GET with polite pacing: Wikimedia answers bursts with 429, so honour
    Retry-After and back off rather than fail."""
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or attempt == retries - 1:
                raise
            wait = e.headers.get("Retry-After")
            time.sleep(float(wait) if wait and wait.isdigit() else 10 * (attempt + 1))
        except (urllib.error.URLError, TimeoutError):
            if attempt == retries - 1:
                raise
            time.sleep(5 * (attempt + 1))
    raise RuntimeError("unreachable")


def strip_html(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def search(query: str, kind: str, min_width: int, limit: int) -> list[dict]:
    q = f"{query} filetype:{kind}"
    if min_width:
        q += f" filew:>{min_width - 1}"
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": q,
        "gsrnamespace": "6",
        "gsrlimit": str(min(limit * 2, 50)),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata|mediatype",
        "iiurlwidth": "360",
    }
    # Commons sheds search load with "cirrussearch-too-busy-error", more often
    # for shared addresses; back off and retry rather than report no results.
    for attempt in range(6):
        data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
        err = data.get("error")
        if not err:
            break
        if "busy" not in err.get("code", "") or attempt == 5:
            raise RuntimeError(f"Commons API error: {err.get('code')}: {err.get('info')}")
        time.sleep(5 * (attempt + 1))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = strip_html(meta.get("LicenseShortName", {}).get("value", ""))
        if not FREE.match(lic):
            continue
        out.append(
            {
                "title": p["title"],
                "url": ii.get("url"),
                "thumb": ii.get("thumburl"),
                "page": ii.get("descriptionurl"),
                "width": ii.get("width"),
                "height": ii.get("height"),
                "mime": ii.get("mime"),
                "duration": ii.get("duration"),
                "license": lic,
                "licenseUrl": strip_html(meta.get("LicenseUrl", {}).get("value", "")),
                "attributionRequired": strip_html(meta.get("AttributionRequired", {}).get("value", "")),
                "author": strip_html(meta.get("Artist", {}).get("value", ""))[:200],
                "credit": strip_html(meta.get("Credit", {}).get("value", ""))[:200],
                "date": strip_html(meta.get("DateTimeOriginal", {}).get("value", ""))[:40],
                "description": strip_html(meta.get("ImageDescription", {}).get("value", ""))[:300],
            }
        )
        if len(out) >= limit:
            break
    return out


def sheet(cands: list[dict], path: str, cols: int = 6, cell: int = 300) -> None:
    rows = (len(cands) + cols - 1) // cols
    th = int(cell * 9 / 16)
    img = Image.new("RGB", (cols * cell, rows * (th + 4)), (20, 20, 20))
    draw = ImageDraw.Draw(img)
    for i, c in enumerate(cands):
        x, y = (i % cols) * cell, (i // cols) * (th + 4)
        time.sleep(1.5)  # thumbnails: stay well under Wikimedia's rate limit
        try:
            t = Image.open(io.BytesIO(get(c["thumb"]))).convert("RGB")
            t.thumbnail((cell - 4, th), Image.LANCZOS)
            img.paste(t, (x + (cell - t.width) // 2, y + (th - t.height) // 2))
        except Exception as e:  # noqa: BLE001
            draw.text((x + 10, y + 40), f"thumb failed: {e}"[:40], fill=(200, 80, 80))
        tag = f"{i} {c['width']}x{c['height']}" + (f" {float(c['duration']):.0f}s" if c.get("duration") else "")
        draw.rectangle([x, y, x + 8 + 7 * len(tag), y + 14], fill=(0, 0, 0))
        draw.text((x + 4, y + 2), tag, fill=(255, 220, 0))
    img.save(path, quality=85)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("--type", default="bitmap", choices=["bitmap", "video", "drawing"])
    ap.add_argument("--min-width", type=int, default=1280)
    ap.add_argument("--limit", type=int, default=24)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    cands = search(a.query, a.type, a.min_width, a.limit)
    with open(os.path.join(a.out, "candidates.json"), "w", encoding="utf-8") as f:
        json.dump({"query": a.query, "type": a.type, "candidates": cands}, f, ensure_ascii=False, indent=1)
    if cands:
        sheet(cands, os.path.join(a.out, "sheet.jpg"))
    print(f"{a.query!r}: {len(cands)} free {a.type} files -> {a.out}")


if __name__ == "__main__":
    sys.exit(main())
