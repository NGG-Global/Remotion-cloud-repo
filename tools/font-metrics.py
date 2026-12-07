#!/usr/bin/env python3
"""
Glyph metrics of the display faces -> src/rain/data/fonts.json

    python3 tools/font-metrics.py

Needs fonttools and brotli (`pip install fonttools brotli`). With the advance
widths in a data file the lyric layouts are plain arithmetic: nothing is
measured in the browser, so a layout is the same on every render worker.
All values are in em.
"""
import json

from fontTools.ttLib import TTFont

FACES = {
    "bagel-fat-one": "Bagel Fat One",
    "anton": "Anton",
    "caprasimo": "Caprasimo",
    "shrikhand": "Shrikhand",
    "bowlby-one": "Bowlby One",
}
CHARS = [chr(c) for c in range(32, 127)] + list("’‘“”…—")

out = {}
for name, family in FACES.items():
    font = TTFont(f"public/fonts/display/{name}.woff2")
    upm = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    os2 = font["OS/2"]
    hhea = font["hhea"]
    advance = {c: round(hmtx[cmap[ord(c)]][0] / upm, 4) for c in CHARS if ord(c) in cmap}
    out[name] = {
        "family": family,
        "ascent": round(hhea.ascent / upm, 4),
        "descent": round(-hhea.descent / upm, 4),
        "cap": round(getattr(os2, "sCapHeight", 0) / upm, 4),
        "x": round(getattr(os2, "sxHeight", 0) / upm, 4),
        "advance": advance,
    }
    missing = [c for c in CHARS if c not in advance]
    print(name, "cap", out[name]["cap"], "x", out[name]["x"], "missing", missing)

with open("src/rain/data/fonts.json", "w") as f:
    json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
