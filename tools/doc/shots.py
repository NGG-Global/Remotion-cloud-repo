"""
Renders the photographic shots of a documentary timeline (stills with camera
moves, video clips, dark holds) to H.264 segments that share one encoding
profile, so the assembly can join them with stream copy.

Usage:
  .cache/ml/sam2/bin/python -I tools/doc/shots.py <timeline.json> [--only id,id] [--jobs 2]

Timeline (JSON):
  {"fps": 24, "width": 1280, "height": 720, "assets": "<dir with sources>",
   "out": "<segments dir>",
   "shots": [{"id": "s001", "start": 0.0, "end": 7.6, "type": "still",
              "src": "bkk-night.jpg", "move": {"from": [0.5, 0.5, 1.0],
              "to": [0.55, 0.45, 1.12], "ease": "inout"}, "grade": "night",
              "fadeIn": 0.8, "fadeOut": 0, "jolt": null}, ...]}

A shot covers the frames [round(start*fps), round(end*fps)), so consecutive
shots tile the film exactly and no drift accumulates. Segments are encoded
clean, with one shared profile (graphics included, see render-graphics.mjs);
the film's grain is added once, uniformly, by the final encode in
assemble.py, which keeps the texture consistent across the film.

Each segment is cached under a hash of its spec, its source file's bytes and
this renderer's version; an edit to one shot re-renders only that shot.
"""

from __future__ import annotations

import argparse
import concurrent.futures as cf
import hashlib
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np

VERSION = "shots-2"

# The shared encoder profile. render-graphics.mjs uses the same one.
ENCODE = [
    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
    "-profile:v", "high", "-level", "4.0", "-g", "48", "-bf", "2",
    "-x264-params", "ref=3:open-gop=0:scenecut=0",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-video_track_timescale", "12288", "-an",
]


def finish_filter(fps: float, frames: int, fade_in: float, fade_out: float, grain: int = 0) -> str:
    """Fades (and optional luma grain) applied by FFmpeg to every segment.

    The film's grain is normally added once, in the final encode
    (tools/doc/assemble.py): baked into each intermediate segment it costs
    about three times the bitrate and gets encoded twice."""
    f = [f"noise=c0s={grain}:c0f=t"] if grain > 0 else []
    if fade_in > 0:
        f.append(f"fade=t=in:st=0:d={fade_in:.3f}")
    if fade_out > 0:
        f.append(f"fade=t=out:st={max(0.0, frames / fps - fade_out):.3f}:d={fade_out:.3f}")
    f.append("setsar=1")
    return ",".join(f)


# Grades: the photographs are pulled into the film's palette. Night and day
# shots stay natural but restrained; law-enforcement imagery leans cold, the
# film's colour for the investigators; documents stay neutral.
GRADES = {
    "night": dict(exposure=-0.05, contrast=1.08, saturation=0.85, warm=0.12, cool=0.0, lift=0.015),
    "day": dict(exposure=-0.12, contrast=1.04, saturation=0.72, warm=0.05, cool=0.0, lift=0.02),
    "cold": dict(exposure=-0.10, contrast=1.06, saturation=0.62, warm=0.0, cool=0.14, lift=0.02),
    "doc": dict(exposure=-0.04, contrast=1.02, saturation=0.9, warm=0.0, cool=0.0, lift=0.01),
    "dark": dict(exposure=-0.35, contrast=1.1, saturation=0.6, warm=0.06, cool=0.0, lift=0.0),
    "none": dict(exposure=0.0, contrast=1.0, saturation=1.0, warm=0.0, cool=0.0, lift=0.0),
}
AMBER = np.array([1.0, 0.72, 0.42], np.float32)
COLD = np.array([0.77, 0.86, 1.0], np.float32)


def grade(img: np.ndarray, g: dict) -> np.ndarray:
    """img: float32 RGB in [0, 1]."""
    x = img * (2.0 ** g["exposure"])
    x = (x - 0.5) * g["contrast"] + 0.5
    lum = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = lum + (x - lum) * g["saturation"]
    if g["warm"]:
        hi = np.clip(lum, 0, 1) ** 1.5
        x = x * (1 - g["warm"] * hi) + (lum * AMBER * 1.25) * (g["warm"] * hi)
    if g["cool"]:
        x = x * (1 - g["cool"]) + (lum * COLD * 1.1) * g["cool"]
    x = g["lift"] + x * (1 - g["lift"])
    return np.clip(x, 0, 1)


def vignette(w: int, h: int, strength: float = 0.32) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / math.sqrt(2)
    return (1 - strength * np.clip((d - 0.35) / 0.65, 0, 1) ** 1.6)[..., None].astype(np.float32)


def ease(k: float, kind: str) -> float:
    if kind == "linear":
        return k
    if kind == "out":
        return 1 - (1 - k) ** 3
    if kind == "in":
        return k ** 3
    return 4 * k ** 3 if k < 0.5 else 1 - (-2 * k + 2) ** 3 / 2


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def frame_span(shot: dict, fps: float) -> tuple[int, int]:
    return round(shot["start"] * fps), round(shot["end"] * fps)


def cache_key(shot: dict, src_hash: str, tl: dict) -> str:
    spec = {k: v for k, v in shot.items() if k not in ("note", "text", "id")}
    spec["frames"] = frame_span(shot, tl["fps"])[1] - frame_span(shot, tl["fps"])[0]
    spec.pop("start", None)
    spec.pop("end", None)
    blob = json.dumps([VERSION, spec, src_hash, tl["width"], tl["height"], tl["fps"], ENCODE], sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:16]


def render_still(shot: dict, tl: dict, out: str) -> None:
    W, H, fps = tl["width"], tl["height"], tl["fps"]
    f0, f1 = frame_span(shot, fps)
    n = f1 - f0
    src = cv2.imread(os.path.join(tl["assets"], shot["src"]), cv2.IMREAD_COLOR)
    if src is None:
        raise SystemExit(f"{shot['id']}: cannot read {shot['src']}")
    img = cv2.cvtColor(src, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    if shot.get("flip"):
        img = img[:, ::-1].copy()
    img = grade(img, GRADES[shot.get("grade", "night")])
    mv = shot.get("move") or {"from": [0.5, 0.5, 1.0], "to": [0.5, 0.5, 1.06]}
    a, b = mv["from"], mv["to"]
    kind = mv.get("ease", "inout")
    # Bring the source down once to a little above the largest window size the
    # move needs, so per-frame resampling never minifies (no aliasing) and stays fast.
    ih, iw = img.shape[:2]
    base_w = min(iw, ih * W / H)
    need = W * max(a[2], b[2]) * 1.15
    if base_w > need:
        f = need / base_w
        img = cv2.resize(img, (round(iw * f), round(ih * f)), interpolation=cv2.INTER_AREA)
        ih, iw = img.shape[:2]
        base_w = min(iw, ih * W / H)
    vig = vignette(W, H, shot.get("vignette", 0.32))
    jolt = shot.get("jolt")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(fps), "-i", "-", "-vf", finish_filter(fps, n, shot.get("fadeIn", 0), shot.get("fadeOut", 0)),
           "-frames:v", str(n), *ENCODE, out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        k = ease(i / max(1, n - 1), kind)
        cx, cy, z = (a[j] + (b[j] - a[j]) * k for j in range(3))
        ww = base_w / z
        wh = ww * H / W
        x0 = min(max(cx * iw - ww / 2, 0), iw - ww)
        y0 = min(max(cy * ih - wh / 2, 0), ih - wh)
        if jolt is not None:
            dt = i / fps - jolt
            if 0 <= dt < 0.6:
                amp = 10 * math.exp(-dt * 7) * (ww / W)
                x0 += amp * math.sin(dt * 70)
                y0 += amp * 0.6 * math.cos(dt * 53)
        s = W / ww
        m = np.array([[s, 0, -x0 * s], [0, s, -y0 * s]], np.float32)
        fr = cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fr = np.clip(fr * vig, 0, 1)
        p.stdin.write((fr * 255 + 0.5).astype(np.uint8).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise SystemExit(f"{shot['id']}: ffmpeg failed")


def render_black(shot: dict, tl: dict, out: str) -> None:
    W, H, fps = tl["width"], tl["height"], tl["fps"]
    f0, f1 = frame_span(shot, fps)
    n = f1 - f0
    level = shot.get("level", 6)
    vf = finish_filter(fps, n, 0, 0, grain=shot.get("grain", 0))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x{level:02x}{level:02x}{level + 2:02x}:s={W}x{H}:r={fps}",
                    "-vf", vf, "-frames:v", str(n), *ENCODE, out], check=True)


def render_video(shot: dict, tl: dict, out: str) -> None:
    W, H, fps = tl["width"], tl["height"], tl["fps"]
    f0, f1 = frame_span(shot, fps)
    n = f1 - f0
    g = GRADES[shot.get("grade", "night")]
    eq = f"eq=brightness={g['exposure'] * 0.25:.3f}:contrast={g['contrast']:.3f}:saturation={g['saturation']:.3f}"
    speed = shot.get("speed", 1.0)
    # zoom > 1 crops into the clip (window centre cx, cy in 0..1), e.g. to lose a lens vignette or a burnt-in border.
    z, cx, cy = shot.get("zoom", 1.0), shot.get("cx", 0.5), shot.get("cy", 0.5)
    zw, zh = round(W * z / 2) * 2, round(H * z / 2) * 2
    crop = f"crop={W}:{H}" if z == 1.0 else f"crop={W}:{H}:(iw-{W})*{cx}:(ih-{H})*{cy}"
    vf = (f"setpts=(PTS-STARTPTS)/{speed},fps={fps},scale={zw}:{zh}:force_original_aspect_ratio=increase:flags=lanczos,{crop},{eq},"
          f"vignette=PI/5,{finish_filter(fps, n, shot.get('fadeIn', 0), shot.get('fadeOut', 0))}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(shot.get("in", 0)), "-i", os.path.join(tl["assets"], shot["src"]),
                    "-vf", vf, "-frames:v", str(n), *ENCODE, out], check=True)


def count_frames(path: str) -> int:
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", path], capture_output=True, text=True)
    return int(r.stdout.strip().rstrip(",") or 0)


def render(shot: dict, tl: dict) -> tuple[str, str]:
    src_hash = ""
    if shot.get("src"):
        src_hash = sha256(os.path.join(tl["assets"], shot["src"]))
    key = cache_key(shot, src_hash, tl)
    # Named by content, not by shot id: re-ordering the edit keeps the cache.
    out = os.path.join(tl["out"], f"p-{key}.mp4")
    f0, f1 = frame_span(shot, tl["fps"])
    if os.path.exists(out) and count_frames(out) == f1 - f0:
        return out, "cached"
    tmp = out + ".part.mp4"
    {"still": render_still, "black": render_black, "video": render_video}[shot["type"]](shot, tl, tmp)
    got = count_frames(tmp)
    if got != f1 - f0:
        raise SystemExit(f"{shot['id']}: {got} frames, expected {f1 - f0}")
    os.replace(tmp, out)
    return out, "rendered"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("--only", default="")
    ap.add_argument("--jobs", type=int, default=2)
    a = ap.parse_args()
    tl = json.load(open(a.timeline, encoding="utf-8"))
    os.makedirs(tl["out"], exist_ok=True)
    only = set(filter(None, a.only.split(",")))
    todo = [s for s in tl["shots"] if s["type"] in ("still", "black", "video") and (not only or s["id"] in only)]
    done = {}
    with cf.ThreadPoolExecutor(a.jobs) as ex:
        futs = {ex.submit(render, s, tl): s["id"] for s in todo}
        for f in cf.as_completed(futs):
            path, how = f.result()
            done[futs[f]] = path
            print(f"{futs[f]} {how}", flush=True)
    index = os.path.join(tl["out"], "photo-segments.json")
    prev = json.load(open(index)) if os.path.exists(index) else {}
    prev.update(done)
    json.dump(prev, open(index, "w"), indent=1)


if __name__ == "__main__":
    sys.exit(main())
