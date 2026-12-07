#!/usr/bin/env python3
"""
Song stems -> the cues a lyric film with a playing band needs.

    python3 -m demucs -n htdemucs -o <stems> public/audio/rain-down.mp3
    python3 tools/analyze-song.py <stems>/htdemucs/rain-down src/rain/data/song.json

Needs numpy, soundfile and librosa (`pip install librosa soundfile`), and the
four stems written by demucs (`pip install demucs`): drums, bass, other, vocals.
The output is committed, so this only has to be run again when the track
changes.

Working from stems keeps the cues honest: the drum hits come from the drums
alone and the singers' mouths follow the vocal. What the guitar, the bass and
the keyboards play is written by `tools/transcribe-band.py`.

  rate, duration, frames     60 Hz grid for the envelopes
  loud      loudness of the whole mix per frame, 0-255
  env       4 envelopes per frame: drums, bass, other, vocals, 0-255
  kick/snare/tom/hat   drum hits as [time, strength]
  beat      tracked beats as [time, 1]
"""
import base64
import json
import sys

import librosa
import numpy as np
import soundfile

RATE = 60
SR = 22050
N_FFT = 2048
HOP = 147  # 150 analysis frames per second

stems, dst = sys.argv[1], sys.argv[2]


def load(name):
    data, sr = soundfile.read(f"{stems}/{name}.wav", dtype="float32", always_2d=True)
    return librosa.resample(data.mean(axis=1), orig_sr=sr, target_sr=SR)


drums, bass, other, vocals = (load(n) for n in ("drums", "bass", "other", "vocals"))
mix = drums + bass + other + vocals
duration = len(mix) / SR
n_frames = int(np.ceil(duration * RATE))
grid = np.arange(n_frames) / RATE
freqs = librosa.fft_frequencies(sr=SR, n_fft=N_FFT)
a_rate = SR / HOP


def spec(y):
    return np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=HOP))


a_times = np.arange(1 + len(mix) // HOP) / a_rate


def energy(M, lo, hi):
    return np.sqrt((M[(freqs >= lo) & (freqs < hi)] ** 2).sum(axis=0))


def follow(x, attack, release):
    a = np.exp(-1.0 / (attack * a_rate)) if attack > 0 else 0.0
    r = np.exp(-1.0 / (release * a_rate))
    out = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        k = a if v > acc else r
        acc = k * acc + (1 - k) * v
        out[i] = acc
    return out


def norm_db(x, floor_db):
    ref = np.percentile(x, 99.5) + 1e-9
    db = 20 * np.log10(x / ref + 1e-9)
    return np.clip(1 - db / floor_db, 0, 1)


def u8(x):
    return np.clip(np.round(x * 255), 0, 255).astype(np.uint8)


def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode("ascii")


def to_grid(x):
    return np.interp(grid, a_times[: len(x)], x)


def envelope(M, floor_db=-30, release=0.12):
    return to_grid(norm_db(follow(energy(M, 30, 11000), 0.004, release), floor_db))


S_drums, S_bass, S_other, S_vocals = spec(drums), spec(bass), spec(other), spec(vocals)
loud = envelope(spec(mix), -20, 0.18)
env = np.stack(
    [envelope(S_drums), envelope(S_bass), envelope(S_other), envelope(S_vocals, -30, 0.08)],
    axis=1,
)


def flux_of(M, lo, hi):
    L = np.log1p(40 * M[(freqs >= lo) & (freqs < hi)])
    flux = np.concatenate([[0], np.maximum(L[:, 1:] - L[:, :-1], 0).sum(axis=0)])
    return flux / (np.percentile(flux, 99.7) + 1e-9)


def peaks_of(flux, wait, delta):
    return librosa.util.peak_pick(
        flux, pre_max=3, post_max=3, pre_avg=int(0.1 * a_rate), post_avg=int(0.1 * a_rate),
        delta=delta, wait=int(wait * a_rate),
    )


def hits(flux, wait, delta):
    return [[round(float(a_times[p]), 4), round(float(min(flux[p], 1.0)), 3)]
            for p in peaks_of(flux, wait, delta)]


kick = hits(flux_of(S_drums, 35, 110), 0.12, 0.12)
hat = hits(flux_of(S_drums, 7000, 11000), 0.07, 0.12)

# Snare against tom: both land in the middle of the spectrum. A snare has its
# rattle above 2 kHz, a tom is all body.
body = flux_of(S_drums, 110, 900)
crack = flux_of(S_drums, 2000, 6000)
snare, tom = [], []
for p in peaks_of(np.maximum(body, crack), 0.12, 0.14):
    t = round(float(a_times[p]), 4)
    b = body[max(0, p - 2): p + 3].max()
    c = crack[max(0, p - 2): p + 3].max()
    if c > 0.45 * b:
        snare.append([t, round(float(min(max(b, c), 1.0)), 3)])
    elif b > 0.3:
        tom.append([t, round(float(min(b, 1.0)), 3)])

tempo, beat_frames = librosa.beat.beat_track(y=mix, sr=SR, hop_length=HOP, units="frames")
beat = [[round(float(a_times[f]), 4), 1] for f in beat_frames]

out = {
    "rate": RATE,
    "duration": round(duration, 4),
    "frames": n_frames,
    "loud": b64(u8(loud)),
    "env": b64(u8(env)),
    "kick": kick,
    "snare": snare,
    "tom": tom,
    "hat": hat,
    "beat": beat,
}
with open(dst, "w") as f:
    json.dump(out, f, separators=(",", ":"))
print(
    f"{n_frames} frames, {duration:.2f}s; kick {len(kick)} snare {len(snare)} tom {len(tom)} "
    f"hat {len(hat)}; beats {len(beat)} (~{float(np.atleast_1d(tempo)[0]):.1f} bpm)"
)
