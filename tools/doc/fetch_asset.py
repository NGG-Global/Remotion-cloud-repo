"""
Downloads a chosen Wikimedia Commons file and records it in the production's
asset ledger.

Usage:
  .cache/ml/sam2/bin/python -I tools/doc/fetch_asset.py <candidates.json> <index> <name> \
      --ledger productions/x/assets/ledger.json --dir productions/x/assets/raw --use "cold open: Bangkok at dawn"

Stills are fetched as a Commons thumbnail in one of the standard widths
(1920, 1280, 960 or 500 px), never as the original: upload.wikimedia.org
answers original-file requests from shared addresses with HTTP 429 and asks
clients to use the listed thumbnail sizes instead (https://w.wiki/GHai). A
1920 px still leaves room for a 1.5x push-in at 720p. Videos are fetched as the largest Commons
transcode no taller than --max-height (1080 by default), which avoids pulling
4K originals for a 720p film. The file is decoded once to prove it is usable,
and the ledger entry keeps source page, licence, author, credit, checksum and
retrieval time.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import subprocess
import sys
import urllib.parse

sys.path.insert(0, os.path.dirname(__file__))
from commons_search import API, get  # noqa: E402


def api(params: dict) -> dict:
    return json.loads(get(API + "?" + urllib.parse.urlencode({"format": "json", **params})))


STANDARD_WIDTHS = (3840, 1920, 1280, 960, 500)


def still_url(title: str, width: int, max_width: int) -> str:
    """Largest standard thumbnail width that is below the original's width
    and no wider than max_width."""
    target = next((w for w in STANDARD_WIDTHS if w <= max_width and w < width), 500)
    d = api({"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url", "iiurlwidth": str(target)})
    return next(iter(d["query"]["pages"].values()))["imageinfo"][0]["thumburl"]


def video_url(title: str, max_height: int) -> tuple[str, int]:
    d = api({"action": "query", "titles": title, "prop": "videoinfo", "viprop": "url|derivatives|size"})
    info = next(iter(d["query"]["pages"].values()))["videoinfo"][0]
    best = None
    for der in info.get("derivatives", []):
        h = int(der.get("height") or 0)
        if 0 < h <= max_height and (best is None or h > best[1]):
            best = (der["src"], h)
    if best:
        return best
    return info["url"], int(info.get("height") or 0)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("candidates")
    ap.add_argument("index", type=int)
    ap.add_argument("name", help="short asset id, e.g. bkk-dawn")
    ap.add_argument("--ledger", required=True)
    ap.add_argument("--dir", required=True)
    ap.add_argument("--use", default="", help="where and why the asset is used")
    ap.add_argument("--max-width", type=int, default=1920)
    ap.add_argument("--max-height", type=int, default=1080)
    a = ap.parse_args()

    c = json.load(open(a.candidates, encoding="utf-8"))["candidates"][a.index]
    is_video = (c.get("mime") or "").startswith("video/") or c["title"].lower().endswith((".webm", ".ogv", ".mpg", ".mp4"))
    if is_video:
        url, h = video_url(c["title"], a.max_height)
    else:
        url = still_url(c["title"], int(c["width"] or 0), a.max_width)
    ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".bin"
    os.makedirs(a.dir, exist_ok=True)
    path = os.path.join(a.dir, a.name + ext)
    data = get(url)
    with open(path, "wb") as f:
        f.write(data)

    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,codec_name:format=duration", "-of", "json", path],
        capture_output=True, text=True,
    )
    if probe.returncode != 0:
        os.remove(path)
        sys.exit(f"{path}: not decodable: {probe.stderr.strip()[:200]}")
    pj = json.loads(probe.stdout)
    st = (pj.get("streams") or [{}])[0]

    entry = {
        "id": a.name,
        "path": path,
        "kind": "video" if is_video else "still",
        "width": st.get("width"),
        "height": st.get("height"),
        "duration": float(pj.get("format", {}).get("duration") or 0) if is_video else None,
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "source": "Wikimedia Commons",
        "title": c["title"],
        "page": c["page"],
        "fileUrl": url,
        "license": c["license"],
        "licenseUrl": c.get("licenseUrl"),
        "attributionRequired": c.get("attributionRequired"),
        "author": c.get("author"),
        "credit": c.get("credit"),
        "date": c.get("date"),
        "description": c.get("description"),
        "retrieved": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "use": a.use,
    }
    ledger = json.load(open(a.ledger, encoding="utf-8")) if os.path.exists(a.ledger) else []
    ledger = [e for e in ledger if e["id"] != a.name] + [entry]
    with open(a.ledger, "w", encoding="utf-8") as f:
        json.dump(ledger, f, ensure_ascii=False, indent=1)
    print(f"{a.name}: {st.get('width')}x{st.get('height')} {entry['license']} -> {path}")


if __name__ == "__main__":
    main()
