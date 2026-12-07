#!/usr/bin/env python3
"""
Lyrics + isolated vocal -> a start and end time for every word.

    python3 tools/align-lyrics.py <vocals.wav> src/rain/data/lyrics.txt \
        src/rain/data/anchors.json src/rain/data/lines.json

Needs torch, torchaudio, soundfile and numpy (`pip install torch torchaudio
soundfile`). The vocal has to be separated from the mix first (e.g.
`python3 -m demucs -n htdemucs <song>`): on the full mix neither a transcriber
nor an aligner finds the words.

The text is never transcribed: the words are the ones in the lyrics file, and a
CTC forced aligner (torchaudio's MMS_FA) only decides where each one sits.
Aligning the whole song in one go drifts on a track with long instrumental
passages and four near-identical choruses, so every line is aligned inside its
own window. `anchors.json` holds those windows, one entry per lyric line: `[from, to]`, or
a list of pieces for a line sung in separate breaths, each `[from, to, words]`
or `{"at": [start, ...]}` for words placed by hand. They come from where the
vocal stem is active, its onsets, and two rough transcriptions of it; the
hand-placed words are the few in the outro where those sources disagreed.

Output: one entry per lyric line, `{text, words: [{w, t, end, score}]}`. `end`
is where the voice lets go of the word: the aligner's own end, extended while
the vocal is still sounding and the next word has not started.
"""
import json
import re
import sys

import numpy as np
import soundfile
import torch
import torchaudio

vocals, lyrics_path, anchors_path, dst = sys.argv[1:5]

bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=True)
tokenizer = bundle.get_tokenizer()
aligner = bundle.get_aligner()
SR = bundle.sample_rate

data, sr = soundfile.read(vocals, dtype="float32", always_2d=True)
wave = torch.from_numpy(data).mean(dim=1)[None, :]
wave = torchaudio.functional.resample(wave, sr, SR)

# Loudness of the vocal in 20 ms steps, for the word endings.
STEP = 0.02
mono = wave[0].numpy()
hop = int(SR * STEP)
rms = np.sqrt(np.convolve(mono**2, np.ones(hop * 2) / (hop * 2), "same"))[::hop]
sounding = 20 * np.log10(rms / np.percentile(rms, 99) + 1e-6) > -25


def normalise(word):
    word = word.lower().replace("’", "'")
    return re.sub(r"[^a-z']", "", word)


lines = [l.strip() for l in open(lyrics_path, encoding="utf-8") if l.strip()]
anchors = json.load(open(anchors_path))
assert len(anchors) == len(lines), "one window per lyric line"

def align(shown, a, b):
    """The words of one stretch of a line, aligned inside the window a..b."""
    # A star at either end soaks up whatever else is sung inside the window.
    spoken = ["*"] + [normalise(w) for w in shown] + ["*"]
    with torch.inference_mode():
        emission, _ = model(wave[:, int(a * SR): int(b * SR)])
    emission = emission[0]
    per_frame = (b - a) / emission.shape[0]
    spans = aligner(emission, tokenizer(spoken))[1:-1]
    return [
        {
            "w": word,
            "t": round(a + span[0].start * per_frame, 3),
            "end": round(a + span[-1].end * per_frame, 3),
            "score": round(sum(s.score * len(s) for s in span) / sum(len(s) for s in span), 3),
        }
        for word, span in zip(shown, spans)
    ]


out = []
for line, anchor in zip(lines, anchors):
    shown = [w for w in line.split() if normalise(w)]
    # One window for the line, or several pieces for a line that is sung in
    # separate breaths.
    pieces = anchor if isinstance(anchor[0], (list, dict)) else [[*anchor, len(shown)]]
    words = []
    for piece in pieces:
        if isinstance(piece, dict):
            # Start times set by hand, where the aligner and a transcription
            # disagreed and the vocal onsets settled it.
            for at in piece["at"]:
                words.append({"w": shown[len(words)], "t": at, "end": at + 0.2, "score": -1})
        else:
            a, b, count = piece
            words += align(shown[len(words): len(words) + count], a, b)
    assert len(words) == len(shown), line
    out.append({"text": line, "words": words})

flat = [w for line in out for w in line["words"]]
for w, nxt in zip(flat, flat[1:] + [None]):
    limit = nxt["t"] if nxt else 1e9
    i = int(w["end"] / STEP)
    if w["end"] - w["t"] > 1.2:
        # A last consonant placed seconds late: go back to where the voice
        # actually stopped.
        i = int((w["t"] + 0.25) / STEP)
    while i < len(sounding) and sounding[i] and i * STEP < min(limit, w["t"] + 3.2):
        i += 1
    w["end"] = round(min(max(i * STEP, w["t"] + 0.12), limit), 3)

with open(dst, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
for line in out:
    print("  ".join(f"{w['t']:.2f} {w['w']}({w['end'] - w['t']:.1f})" for w in line["words"]))
