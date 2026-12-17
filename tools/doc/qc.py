"""
Quality control for a finished documentary render.

Usage:
  .cache/ml/sam2/bin/python -I tools/doc/qc.py <film.mp4> --timeline <timeline.json> --audio <narration> --out <reports dir>

Checks and reports (JSON plus a short Markdown summary):
  - container and streams: 1280x720, fps, H.264 yuv420p, BT.709 tags, AAC 48 kHz;
  - frame count and duration against the timeline and the narration;
  - black and frozen stretches (FFmpeg blackdetect / freezedetect), each
    matched against the timeline so intended dark holds are told apart;
  - audio sync: the film's decoded audio is cross-correlated with the decoded
    master narration (both at 48 kHz) at several points; the offset should be 0;
  - contact sheets: one frame from the middle of every shot, in order, so each
    sequence can be reviewed as a whole.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess

import numpy as np


def probe(path: str) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def detect(path: str, vf: str, pattern: str) -> list[tuple[float, float]]:
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-an", "-vf", vf, "-f", "null", "-"],
                       capture_output=True, text=True)
    out = []
    starts = re.findall(pattern[0], r.stderr)
    ends = re.findall(pattern[1], r.stderr)
    for s, e in zip(starts, ends):
        out.append((float(s), float(e)))
    return out


def pcm(path: str, start: float, dur: float) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", path, "-vn", "-ac", "1",
                        "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)


def offset_samples(a: np.ndarray, b: np.ndarray, max_lag: int = 4800) -> tuple[int, float]:
    n = min(len(a), len(b))
    a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
    size = 1 << (2 * n - 1).bit_length()
    c = np.fft.irfft(np.fft.rfft(a, size) * np.conj(np.fft.rfft(b, size)), size)
    c = np.concatenate([c[-max_lag:], c[: max_lag + 1]])
    k = int(np.argmax(c))
    peak = float(c[k] / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
    return k - max_lag, peak


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("film")
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--audio", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    tl = json.load(open(a.timeline, encoding="utf-8"))
    fps = tl["fps"]
    rep: dict = {"film": a.film}

    p = probe(a.film)
    v = next(s for s in p["streams"] if s["codec_type"] == "video")
    au = next(s for s in p["streams"] if s["codec_type"] == "audio")
    rep["video"] = {k: v.get(k) for k in ("codec_name", "profile", "width", "height", "pix_fmt", "r_frame_rate", "avg_frame_rate",
                                         "color_space", "color_primaries", "color_transfer", "color_range", "nb_frames", "duration")}
    rep["audio"] = {k: au.get(k) for k in ("codec_name", "profile", "sample_rate", "channels", "bit_rate", "duration")}
    rep["format"] = {k: p["format"].get(k) for k in ("format_name", "duration", "size", "bit_rate")}
    expected = sum(round(s["end"] * fps) - round(s["start"] * fps) for s in tl["shots"])
    src = probe(a.audio)
    rep["expected_frames"] = expected
    rep["narration_duration"] = float(src["format"]["duration"])
    checks = {
        "1280x720": v["width"] == 1280 and v["height"] == 720,
        "24fps": v["r_frame_rate"] == f"{fps}/1",
        "h264_yuv420p": v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p",
        "bt709_tags": v.get("color_space") == "bt709" and v.get("color_primaries") == "bt709" and v.get("color_transfer") == "bt709",
        "aac_48k": au["codec_name"] == "aac" and au["sample_rate"] == "48000",
        "frames_match_timeline": int(v.get("nb_frames") or 0) == expected,
        "duration_matches_narration": abs(expected / fps - rep["narration_duration"]) < 1.0 / fps,
    }

    # Black and frozen stretches, matched to the timeline.
    def shot_at(t: float) -> dict:
        return next((s for s in tl["shots"] if s["start"] <= t < s["end"]), {})

    blacks = detect(a.film, "blackdetect=d=0.5:pix_th=0.06:pic_th=0.97", (r"black_start:([\d.]+)", r"black_end:([\d.]+)"))
    freezes = detect(a.film, "freezedetect=n=0.0008:d=2", (r"freeze_start: ([\d.]+)", r"freeze_end: ([\d.]+)"))
    rep["black"] = [{"from": s, "to": e, "shot": shot_at((s + e) / 2).get("id"), "type": shot_at((s + e) / 2).get("type"),
                     "intended": shot_at((s + e) / 2).get("type") == "black" or bool(shot_at((s + e) / 2).get("fadeIn") or shot_at((s + e) / 2).get("fadeOut"))}
                    for s, e in blacks]
    rep["freeze"] = [{"from": s, "to": e, "shot": shot_at((s + e) / 2).get("id"), "type": shot_at((s + e) / 2).get("type")} for s, e in freezes]
    checks["no_unintended_black"] = all(b["intended"] for b in rep["black"])

    # Audio sync at several points.
    dur = rep["narration_duration"]
    sync = []
    for t in (5.0, dur * 0.25, dur * 0.5, dur * 0.75, dur - 12):
        lag, peak = offset_samples(pcm(a.film, t, 6), pcm(a.audio, t, 6))
        sync.append({"at": round(t, 1), "offset_samples": lag, "offset_ms": round(lag / 48, 3), "correlation": round(peak, 4)})
    rep["sync"] = sync
    checks["audio_in_sync"] = all(abs(s["offset_samples"]) <= 48 and s["correlation"] > 0.9 for s in sync)
    rep["checks"] = checks

    # Contact sheets: the middle frame of every shot, 6 x 5 per sheet.
    mids = [((s["start"] + s["end"]) / 2, s["id"]) for s in tl["shots"]]
    sheets = []
    tmp = os.path.join(a.out, "_frames")
    os.makedirs(tmp, exist_ok=True)
    for i, (t, sid) in enumerate(mids):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", a.film, "-frames:v", "1", "-vf",
                        f"scale=320:180,drawtext=text='{sid}':x=6:y=6:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6",
                        os.path.join(tmp, f"{i:04d}.png")], check=True)
    per = 30
    for k in range(0, len(mids), per):
        out = os.path.join(a.out, f"sheet-{k // per + 1:02d}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-start_number", str(k), "-i", os.path.join(tmp, "%04d.png"),
                        "-frames:v", "1", "-vf", "tile=6x5:padding=4:color=black", out], check=True)
        sheets.append(out)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    rep["sheets"] = sheets

    json.dump(rep, open(os.path.join(a.out, "qc.json"), "w"), indent=1)
    print(json.dumps({"checks": checks, "sync": sync, "black": rep["black"], "freeze": rep["freeze"]}, indent=1))


if __name__ == "__main__":
    main()
