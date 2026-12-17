"""
Joins a documentary timeline's rendered segments and muxes the master
narration, untouched apart from the AAC encode.

Usage:
  python3 tools/doc/assemble.py <timeline.json> --audio <narration> --out <film.mp4>
      [--lang heb] [--grain 3] [--crf 18] [--maxrate 10M] [--preset slow] [--copy]

Every segment was encoded clean with the same profile (tools/doc/shots.py and
tools/doc/render-graphics.mjs), so they are first joined with stream copy; the
script checks every segment's frame count against the timeline first and the
joined file's frame count afterwards.

The joined picture then gets one final encode: the film's grain is added here,
once and uniformly, and the bitrate is capped so the delivery file is a sane
size (temporal grain is incompressible, and baked into every intermediate it
roughly triples the bitrate). --copy skips that encode and delivers the joined
intermediates as they are.

The narration is decoded by FFmpeg, which honours the MP3 encoder delay and
padding recorded in the file, and is encoded once to AAC-LC 48 kHz stereo.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys


def frames_of(path: str) -> int:
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", path], capture_output=True, text=True)
    return int(r.stdout.strip().rstrip(",") or 0)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--lang", default="heb")
    ap.add_argument("--bitrate", default="192k", help="AAC bitrate")
    ap.add_argument("--grain", type=int, default=3, help="luma grain strength for the final encode (0 = none)")
    ap.add_argument("--crf", type=float, default=18)
    ap.add_argument("--maxrate", default="10M")
    ap.add_argument("--preset", default="slow")
    ap.add_argument("--copy", action="store_true", help="no final encode: deliver the joined segments as they are")
    a = ap.parse_args()

    tl = json.load(open(a.timeline, encoding="utf-8"))
    fps = tl["fps"]
    seg_dir = tl["out"]
    # Each renderer keeps its own id -> file index; look a shot up only in the
    # index of the renderer that owns its type (an index can hold stale ids
    # from an earlier version of the edit).
    def load(name: str) -> dict:
        p = os.path.join(seg_dir, name)
        return json.load(open(p)) if os.path.exists(p) else {}
    photo, graphic = load("photo-segments.json"), load("graphic-segments.json")

    problems, files, expected = [], [], 0
    for s in tl["shots"]:
        n = round(s["end"] * fps) - round(s["start"] * fps)
        expected += n
        path = (graphic if s["type"] == "graphic" else photo).get(s["id"])
        if not path or not os.path.exists(path):
            problems.append(f"{s['id']}: not rendered")
            continue
        got = frames_of(path)
        if got != n:
            problems.append(f"{s['id']}: {got} frames, expected {n} (stale render?)")
        files.append(path)
    if problems:
        sys.exit("cannot assemble:\n  " + "\n  ".join(problems))

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    lst = a.out + ".concat.txt"
    with open(lst, "w") as f:
        for p in files:
            f.write(f"file '{os.path.abspath(p)}'\n")
    video = a.out + ".video.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video], check=True)
    got = frames_of(video)
    if got != expected:
        sys.exit(f"joined video has {got} frames, expected {expected}")

    if a.copy:
        vcodec = ["-c:v", "copy"]
    else:
        vf = (f"noise=c0s={a.grain}:c0f=t," if a.grain > 0 else "") + "setsar=1"
        bufsize = str(int(float(a.maxrate.rstrip("Mm")) * 2)) + "M"
        vcodec = ["-vf", vf, "-c:v", "libx264", "-preset", a.preset, "-crf", str(a.crf), "-maxrate", a.maxrate,
                  "-bufsize", bufsize, "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.0", "-g", str(2 * round(fps)),
                  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
    subprocess.run(["ffmpeg", "-v", "error", "-stats", "-y", "-i", video, "-i", a.audio, "-map", "0:v:0", "-map", "1:a:0",
                    *vcodec, "-frames:v", str(expected), "-c:a", "aac", "-b:a", a.bitrate, "-ar", "48000", "-ac", "2",
                    "-metadata:s:a:0", f"language={a.lang}", "-movflags", "+faststart", a.out], check=True)
    got = frames_of(a.out)
    if got != expected:
        sys.exit(f"final file has {got} frames, expected {expected}")
    os.remove(video)
    os.remove(lst)
    print(f"{a.out}: {expected} frames ({expected / fps:.3f} s), {len(files)} segments")


if __name__ == "__main__":
    main()
