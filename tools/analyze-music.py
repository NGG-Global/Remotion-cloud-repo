#!/usr/bin/env python3
"""
Music -> per-frame features for the audio-reactive visualizer.

    python3 tools/analyze-music.py public/audio/gbb21-elimination.mp3 \
        src/visualizer/data/features.json

Needs numpy, scipy and librosa (`pip install librosa`). The output is committed,
so this only has to be run again when the track changes.

Everything is sampled on a fixed 60 Hz grid, so frame i of the data is the
audio at i/60 seconds whatever the frame rate of the composition.

  bands     5 smoothed band envelopes per frame (sub, bass, mid, high, air), 0-255
  loud      fast overall loudness, 0-255. Follows the gating of a stutter.
  spectrum  48 log-spaced bands per frame, 0-255
  wave      96 samples of the low-passed waveform around the frame, 0-255
            (128 = 0), stored as a signed square root
  centroid  spectral brightness per frame, 0-255
  low/snap/tick   onset lists [time, strength] for the low end, the mid band
                  and the top end
  any       every onset, whatever band
  beat      tracked beats [time, 1]
"""
import base64
import json
import sys

import librosa
import numpy as np
from scipy import signal

RATE = 60  # data frames per second
SR = 22050
N_FFT = 2048
HOP = 147  # 22050 / 147 = 150 analysis frames per second
N_SPEC = 48
N_WAVE = 96

src, dst = sys.argv[1], sys.argv[2]
y, _ = librosa.load(src, sr=SR, mono=True)
duration = len(y) / SR
n_frames = int(np.ceil(duration * RATE))

S = np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=HOP))
freqs = librosa.fft_frequencies(sr=SR, n_fft=N_FFT)
a_rate = SR / HOP
a_times = np.arange(S.shape[1]) / a_rate
grid = np.arange(n_frames) / RATE


def band_energy(lo, hi):
    return np.sqrt((S[(freqs >= lo) & (freqs < hi)] ** 2).sum(axis=0))


def follow(x, attack, release):
    """Envelope follower: time constants in seconds at the analysis rate."""
    a = np.exp(-1.0 / (attack * a_rate)) if attack > 0 else 0.0
    r = np.exp(-1.0 / (release * a_rate))
    out = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        k = a if v > acc else r
        acc = k * acc + (1 - k) * v
        out[i] = acc
    return out


def to_grid(x):
    return np.interp(grid, a_times, x)


def norm_db(x, floor_db=-36.0):
    """Map to 0..1 on a dB scale relative to the 99.5th percentile."""
    ref = np.percentile(x, 99.5) + 1e-9
    db = 20 * np.log10(x / ref + 1e-9)
    return np.clip(1 - db / floor_db, 0, 1)


def u8(x):
    return np.clip(np.round(x * 255), 0, 255).astype(np.uint8)


def b64(arr):
    return base64.b64encode(arr.astype(np.uint8).tobytes()).decode("ascii")


EDGES = [(25, 90), (90, 250), (250, 2000), (2000, 6000), (6000, 11000)]
bands = np.stack(
    [to_grid(norm_db(follow(band_energy(lo, hi), 0.004, 0.07), floor_db=-22.0)) for lo, hi in EDGES],
    axis=1,
)
loud = to_grid(norm_db(follow(band_energy(25, 11000), 0.002, 0.035), floor_db=-16.0))

# Log-spaced display spectrum. A longer window, so the lowest bands still
# resolve; a band narrower than one FFT bin reads the spectrum at its centre.
S4 = np.abs(librosa.stft(y, n_fft=4096, hop_length=HOP))[:, : S.shape[1]]
f4 = librosa.fft_frequencies(sr=SR, n_fft=4096)
edges = np.geomspace(40, 10000, N_SPEC + 1)


def spec_band(lo, hi):
    inside = (f4 >= lo) & (f4 < hi)
    if inside.sum() >= 2:
        return np.sqrt((S4[inside] ** 2).mean(axis=0))
    k = np.sqrt(lo * hi) / (f4[1] - f4[0])
    i = int(np.floor(k))
    return S4[i] * (1 - (k - i)) + S4[i + 1] * (k - i)


spec = np.stack(
    [follow(spec_band(edges[i], edges[i + 1]), 0.003, 0.07) for i in range(N_SPEC)],
    axis=1,
)
# Tilt: per-band reference, so the top end is as lively as the bottom.
ref = np.percentile(spec, 99, axis=0) + 1e-9
spec_db = 20 * np.log10(spec / ref + 1e-9)
spec_n = np.clip(1 + spec_db / 26.0, 0, 1)
spectrum = np.stack([to_grid(spec_n[:, i]) for i in range(N_SPEC)], axis=1)

cent = librosa.feature.spectral_centroid(S=S, sr=SR)[0]
cent = follow(np.log2(np.maximum(cent, 60) / 60) / np.log2(6000 / 60), 0.01, 0.06)
centroid = np.clip(to_grid(cent), 0, 1)

# Waveform for the scope: low-passed so it draws as a curve, one window per frame.
sos = signal.butter(4, 900, btype="low", fs=SR, output="sos")
yl = signal.sosfiltfilt(sos, y)
peak = np.percentile(np.abs(yl), 99.9) + 1e-9
win = int(SR * 0.030)
idx = np.linspace(0, win - 1, N_WAVE).astype(int)
wave = np.zeros((n_frames, N_WAVE))
for i in range(n_frames):
    start = int(i / RATE * SR) - win // 2
    seg = np.zeros(win)
    lo, hi = max(start, 0), min(start + win, len(yl))
    if hi > lo:
        seg[lo - start : hi - start] = yl[lo:hi]
    wave[i] = seg[idx] / peak
wave = np.clip(wave, -1, 1)
wave = np.sign(wave) * np.sqrt(np.abs(wave))  # companded: decode as w * |w|
wave = wave * 0.5 + 0.5


def onsets(lo, hi, delta, wait):
    """Spectral-flux onsets in one band: [[time, strength 0..1], ...]."""
    sub = np.log1p(40 * S[(freqs >= lo) & (freqs < hi)] / S.max())
    flux = np.maximum(np.diff(sub, axis=1, prepend=sub[:, :1]), 0).sum(axis=0)
    flux = flux / (np.percentile(flux, 99.7) + 1e-9)
    w = int(wait * a_rate)
    peaks = librosa.util.peak_pick(
        flux, pre_max=3, post_max=3, pre_avg=int(0.1 * a_rate), post_avg=int(0.05 * a_rate),
        delta=delta, wait=w,
    )
    return [[round(float(a_times[p]), 4), round(float(min(flux[p], 1.0)), 3)] for p in peaks]


low = onsets(30, 160, 0.10, 0.09)
snap = onsets(300, 3000, 0.12, 0.07)
tick = onsets(4000, 11000, 0.12, 0.05)
anyb = onsets(30, 11000, 0.10, 0.05)

# The pulse a listener would tap: tracked beats, which follow the tempo as it
# drifts (this is a performance, not a click track).
oenv = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
_, beat_frames = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=HOP)
beat = [[round(float(b / a_rate), 4), 1.0] for b in beat_frames]

out = {
    "rate": RATE,
    "duration": round(duration, 4),
    "frames": n_frames,
    "nSpectrum": N_SPEC,
    "nWave": N_WAVE,
    "bands": b64(u8(bands)),
    "loud": b64(u8(loud)),
    "centroid": b64(u8(centroid)),
    "spectrum": b64(u8(spectrum)),
    "wave": b64(u8(wave)),
    "low": low,
    "snap": snap,
    "tick": tick,
    "any": anyb,
    "beat": beat,
}
with open(dst, "w") as f:
    json.dump(out, f, separators=(",", ":"))
print(f"{n_frames} frames, {duration:.2f}s; onsets low {len(low)} snap {len(snap)} tick {len(tick)} any {len(anyb)}; beats {len(beat)}")
