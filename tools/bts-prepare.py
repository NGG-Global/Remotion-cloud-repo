"""
Prepare the narration for the White Night behind-the-scenes film (`WhiteNightBTS`).

    python3 tools/bts-prepare.py <part1.mp3> <part2.mp3> [part1.json part2.json]

Writes, into public/bts/ (git-ignored, the narration is private material):

  narration-master.wav   part 1 + part 2, with one inserted demo clip (below)
  analysis.json          waveform peaks, pitch, word spans and pauses on the
                         master timeline, read by the composition at render time

Optional transcripts (faster-whisper output: a list of segments, each with a
`words` list of {s, e}) add word spans for the pace ticks. Word text is not
written out.

The inserted clip
-----------------
At 3:13 of part 2 the narrator explains how a voice is made to sound like it is
coming through a radio, and the edit is meant to play the result. That clip is
not in the files supplied, so it is built here from the narrator's own line a
few seconds earlier ("כאן צוות הבדיקה. הגענו לנקודת הכניסה.", 179.28–182.00 s):
band-limited to 450–2800 Hz, driven into a soft clipper, with band-passed static
and a squelch at each end. It is inserted in the digital silence at 193.30 s of
part 2 with a short pause either side. Nothing else in the narration is
changed: every other sample is copied through untouched.

Requires numpy, scipy and librosa; ffmpeg on PATH for the MP3 decode.
"""

import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "bts"

# Part-2 seconds, measured on the decoded audio (20 ms RMS): the line spans
# 179.35–181.95 inside digital silence on both sides, and 193.20–193.42 is
# digital silence between "מכשיר קשר." and "ואם".
SRC_LINE = (179.28, 182.00)
INSERT_AT = 193.30
PAD_BEFORE = 0.40
PAD_AFTER = 0.55


def decode(path: str) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 4) -> np.ndarray:
    sos = signal.butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x).astype(np.float32)


def radio(line: np.ndarray) -> np.ndarray:
    rng = np.random.default_rng(96)
    ref_rms = np.sqrt(np.mean(line[np.abs(line) > 0.02] ** 2))

    v = bandpass(line, 450, 2800)
    v = v / (np.max(np.abs(v)) + 1e-9)
    drive = 3.2
    v = np.tanh(drive * v) / np.tanh(drive)

    n = len(v)
    hiss = bandpass(rng.standard_normal(n).astype(np.float32), 900, 5000) * 0.05
    crackle = np.zeros(n, np.float32)
    idx = rng.choice(n, size=n // 900, replace=False)
    crackle[idx] = rng.uniform(-0.25, 0.25, size=idx.size)
    crackle = bandpass(crackle, 1500, 6000, 2)
    body = v + hiss + crackle

    def squelch(dur: float, amp: float) -> np.ndarray:
        m = int(dur * SR)
        burst = bandpass(rng.standard_normal(m).astype(np.float32), 700, 4500)
        env = np.exp(-np.linspace(0, 4.5, m)).astype(np.float32)
        env[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
        return burst / (np.max(np.abs(burst)) + 1e-9) * env * amp

    out = np.concatenate([squelch(0.12, 0.55), body, squelch(0.10, 0.45)])
    out = bandpass(out, 300, 3400, 2)

    # Match the loudness of the voiced part to the clean line it came from.
    voiced = np.abs(out) > 0.05 * np.max(np.abs(out))
    out *= ref_rms / (np.sqrt(np.mean(out[voiced] ** 2)) + 1e-9)
    peak = np.max(np.abs(out))
    if peak > 0.95:
        out *= 0.95 / peak
    fade = int(0.003 * SR)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out.astype(np.float32)


def write_wav(path: Path, x: np.ndarray) -> None:
    # x * 32768 undoes the decode's /32768 exactly, so copied samples stay bit-identical.
    pcm = np.clip(np.round(x * 32768), -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main() -> None:
    p1_path, p2_path = sys.argv[1], sys.argv[2]
    transcripts = sys.argv[3:5]
    OUT.mkdir(parents=True, exist_ok=True)

    p1 = decode(p1_path)
    p2 = decode(p2_path)

    line = p2[int(SRC_LINE[0] * SR) : int(SRC_LINE[1] * SR)]
    clip = radio(line)
    ins = np.concatenate(
        [np.zeros(int(PAD_BEFORE * SR), np.float32), clip, np.zeros(int(PAD_AFTER * SR), np.float32)]
    )
    cut = int(INSERT_AT * SR)
    assert np.max(np.abs(p2[cut - 200 : cut + 200])) < 0.002, "insert point is not silent"
    master = np.concatenate([p1, p2[:cut], ins, p2[cut:]])
    write_wav(OUT / "narration-master.wav", master)

    part2_start = len(p1) / SR
    insert_start = part2_start + cut / SR
    insert_len = len(ins) / SR
    radio_start = insert_start + PAD_BEFORE
    radio_end = radio_start + len(clip) / SR

    def to_master(part: int, t: float) -> float:
        if part == 1:
            return t
        m = part2_start + t
        return m + insert_len if t >= INSERT_AT else m

    # Waveform peaks at 100 Hz, 0..100.
    block = SR // 100
    nb = len(master) // block
    peaks = np.abs(master[: nb * block]).reshape(nb, block).max(axis=1)
    norm = np.percentile(peaks, 99.8)
    peaks = np.clip(np.round(peaks / norm * 100), 0, 100).astype(int)

    # Pitch at 50 Hz (YIN), gated by level so silence reads as 0.
    import librosa

    y16 = librosa.resample(master, orig_sr=SR, target_sr=16000)
    hop = 320
    f0 = librosa.yin(y16, fmin=70, fmax=400, sr=16000, frame_length=1024, hop_length=hop)
    rms = librosa.feature.rms(y=y16, frame_length=1024, hop_length=hop)[0][: len(f0)]
    f0 = np.where(rms > 0.02, f0, 0)
    f0 = np.round(f0).astype(int)

    # Pauses: runs of 20 ms frames below -45 dBFS lasting at least 150 ms.
    fr = SR // 50
    nf = len(master) // fr
    lvl = 20 * np.log10(np.sqrt((master[: nf * fr].reshape(nf, fr) ** 2).mean(axis=1)) + 1e-9)
    quiet = lvl < -45
    pauses = []
    i = 0
    while i < nf:
        if quiet[i]:
            j = i
            while j < nf and quiet[j]:
                j += 1
            if (j - i) * fr / SR >= 0.15:
                pauses.append([round(i * fr / SR, 2), round(j * fr / SR, 2)])
            i = j
        else:
            i += 1

    words = []
    for part, tpath in enumerate(transcripts, start=1):
        for seg in json.loads(Path(tpath).read_text()):
            for w in seg.get("words", []):
                words.append([round(to_master(part, w["s"]), 2), round(to_master(part, w["e"]), 2)])

    analysis = {
        "duration": round(len(master) / SR, 6),
        "part2Start": round(part2_start, 6),
        "insert": {"start": round(insert_start, 6), "length": round(insert_len, 6)},
        "radio": {"start": round(radio_start, 3), "end": round(radio_end, 3)},
        "peaksHz": 100,
        "peaks": peaks.tolist(),
        "pitchHz": 50,
        "pitch": f0.tolist(),
        "pauses": pauses,
        "words": words,
    }
    (OUT / "analysis.json").write_text(json.dumps(analysis, separators=(",", ":")))
    print(json.dumps({k: v for k, v in analysis.items() if k in ("duration", "part2Start", "insert", "radio")}))


if __name__ == "__main__":
    main()
