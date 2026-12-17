"""
Downloads one asset from a direct URL (NASA, Internet Archive, ...) and records
it in the production's asset ledger, like fetch_asset.py does for Commons.

Usage:
  .cache/ml/sam2/bin/python -I tools/doc/fetch_url.py <url> <name> --ledger L --dir D \
      --source "NASA Image and Video Library" --page <landing page> \
      --license "Public domain (NASA)" --author "Reid Wiseman" --use "cold open"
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
from commons_search import get  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("name")
    ap.add_argument("--ledger", required=True)
    ap.add_argument("--dir", required=True)
    ap.add_argument("--source", required=True)
    ap.add_argument("--page", required=True)
    ap.add_argument("--license", required=True)
    ap.add_argument("--author", default="")
    ap.add_argument("--title", default="")
    ap.add_argument("--attribution", default="", help="attribution line the licence asks for, if any")
    ap.add_argument("--use", default="")
    a = ap.parse_args()

    ext = os.path.splitext(urllib.parse.urlparse(a.url).path)[1].lower() or ".bin"
    os.makedirs(a.dir, exist_ok=True)
    path = os.path.join(a.dir, a.name + ext)
    data = get(a.url)
    with open(path, "wb") as f:
        f.write(data)
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height:format=duration", "-of", "json", path],
        capture_output=True, text=True,
    )
    if probe.returncode != 0:
        os.remove(path)
        sys.exit(f"{path}: not decodable: {probe.stderr.strip()[:200]}")
    st = (json.loads(probe.stdout).get("streams") or [{}])[0]
    entry = {
        "id": a.name, "path": path, "kind": "still", "width": st.get("width"), "height": st.get("height"),
        "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data),
        "source": a.source, "title": a.title, "page": a.page, "fileUrl": a.url,
        "license": a.license, "author": a.author, "attribution": a.attribution,
        "retrieved": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "use": a.use,
    }
    ledger = json.load(open(a.ledger, encoding="utf-8")) if os.path.exists(a.ledger) else []
    ledger = [e for e in ledger if e["id"] != a.name] + [entry]
    with open(a.ledger, "w", encoding="utf-8") as f:
        json.dump(ledger, f, ensure_ascii=False, indent=1)
    print(f"{a.name}: {st.get('width')}x{st.get('height')} -> {path}")


if __name__ == "__main__":
    main()
