"""
Word-level timing for a narration track, with WhisperX.

Run through `npm run words` (tools/words.mjs), which converts the audio to
16 kHz mono WAV with Remotion's bundled ffmpeg and calls this script inside
the .cache/ml/whisperx environment. Everything runs locally; the only network
traffic is the one-off model download from Hugging Face.

Two modes:

  Transcribe and align (default)
      Whisper (faster-whisper backend) transcribes the audio, then a wav2vec2
      model aligns each word to the waveform. The text is whatever Whisper
      heard, so Hebrew names and numbers may be misspelt.

  Align a known script (--script narration.txt)
      Whisper still runs, but only to find where each stretch of speech is.
      The script's own words are then matched against what Whisper heard and
      force-aligned in its place, so the output carries the script's spelling
      with timings measured from the audio. Use this whenever the narration
      was read or synthesised from a script, as the ElevenLabs tracks are.

Output (<out>.words.json):
  captions  @remotion/captions `Caption[]`, one entry per word, ready for
            createTikTokStyleCaptions(). Every token starts with a space, which
            is how that function tells a new word from a continuation, and the
            last word of each sentence carries pageBreakAfter.
  segments  Sentences with their words, in seconds.
  pauses    Gaps between consecutive words at least --min-pause long: the
            places where a cut does not land on speech.
  warnings  Script words that could not be matched, words whose timing was
            interpolated rather than measured, and similar.

Punctuation: a word keeps the punctuation attached to it ("לונדון,") for
display, but is aligned without it (see for_alignment). Free-standing marks,
such as a dash used as a pause, are not words and are left out.
"""

from __future__ import annotations

import argparse
import difflib
import json
import math
import os
import re
import sys
import time
import wave

import numpy as np

SAMPLE_RATE = 16000
SENTENCE_END = re.compile(r"[.!?…:;]['\"”׳״)\]]*$")
NIQQUD = re.compile(r"[֑-ׇ]")
# Audio tags such as ElevenLabs' [whispers] and markup are not spoken.
NOT_SPOKEN = re.compile(r"\[[^\]]*\]|<[^>]*>")
# Punctuation at either edge of a word; marks inside a word (ג'ק) stay.
EDGE_PUNCT = re.compile(r"^[^\w]+|[^\w]+$")


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--wav", required=True, help="16 kHz mono PCM WAV")
    p.add_argument("--out", required=True, help="output path without extension")
    p.add_argument("--source", default="", help="original audio path, recorded in the output")
    p.add_argument("--language", default=None, help="ISO code, e.g. he or en. Detected if omitted")
    p.add_argument("--model", default="large-v3", help="Whisper model (default large-v3)")
    p.add_argument("--align-model", default=None, help="override the wav2vec2 alignment model")
    p.add_argument("--script", default=None, help="UTF-8 text file with the narration script")
    p.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda"])
    # On CPU, 4 against 8 cut peak memory from 11.2 to 8.3 GB on a 4-minute
    # narration, for 6% more transcription time and identical output. 8 on a
    # GPU is WhisperX's own default.
    p.add_argument("--batch-size", type=int, default=None, help="default: 4 on CPU, 8 on CUDA")
    p.add_argument("--min-pause", type=float, default=0.3, help="seconds; shorter gaps are not listed")
    return p.parse_args()


def load_wav(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        if w.getframerate() != SAMPLE_RATE or w.getnchannels() != 1 or w.getsampwidth() != 2:
            sys.exit(f"{path}: expected 16 kHz mono 16-bit PCM")
        raw = w.readframes(w.getnframes())
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def normalise(word: str) -> str:
    """Comparison form of a word: no niqqud, punctuation, quotes or case."""
    word = NIQQUD.sub("", word)
    return re.sub(r"[\W_]", "", word).lower()


# ---------------------------------------------------------------------------
# Script alignment: put the script's words into Whisper's speech windows.
# ---------------------------------------------------------------------------


def script_tokens(path: str) -> list[str]:
    with open(path, encoding="utf-8") as f:
        text = NOT_SPOKEN.sub(" ", f.read())
    # A token with no letters or digits (a dash used as a pause mark, a
    # bullet) is left out. Kept, it reaches the aligner as a word of its own;
    # the Hebrew model has "-" in its alphabet, so the dash is given the
    # silence after the previous word and that pause disappears from the
    # output. Punctuation attached to a word ("לונדון,") is kept.
    return [raw for raw in text.split() if normalise(raw)]


def place_script(asr_segments: list[dict], tokens: list[str], warnings: list[str]) -> list[dict]:
    """
    Assigns each script token to one of Whisper's segments by matching the two
    word sequences, then returns segments with Whisper's start/end and the
    script's text. Whisper's segment edges sit in silence (they come from the
    voice-activity detector), which makes them safe windows for alignment.
    """
    asr_words: list[tuple[int, str]] = []
    for s, seg in enumerate(asr_segments):
        for w in seg["text"].split():
            if normalise(w):
                asr_words.append((s, normalise(w)))
    if not asr_words:
        sys.exit("Whisper found no speech, so there is nothing to place the script against.")

    a = [normalise(t) for t in tokens]
    b = [w for _, w in asr_words]
    matcher = difflib.SequenceMatcher(None, a, b, autojunk=False)
    match: dict[int, int] = {}
    for block in matcher.get_matching_blocks():
        for k in range(block.size):
            match[block.a + k] = block.b + k
    coverage = len(match) / max(1, len(a))
    if coverage < 0.5:
        warnings.append(
            f"Only {coverage:.0%} of the script matched what Whisper heard. "
            "Check that the script belongs to this audio and that --language is right."
        )

    anchors = sorted(match.items())
    assigned: list[int | None] = [None] * len(tokens)
    for i, j in anchors:
        assigned[i] = asr_words[j][0]

    # Unmatched runs between two anchors are spread proportionally over the
    # Whisper words between those anchors. A long run with no Whisper words at
    # all is most likely text the narrator never read (a heading, a note):
    # aligning it would squeeze it in and pull its neighbours' timings out.
    bounds = [(-1, -1)] + anchors + [(len(tokens), len(asr_words))]
    left_out = 0
    for (i0, j0), (i1, j1) in zip(bounds, bounds[1:]):
        run = list(range(i0 + 1, i1))
        if not run:
            continue
        gap = j1 - j0 - 1
        if gap <= 0 and len(run) >= 4:
            warnings.append("Not found in the audio, left out of the timing: " + " ".join(tokens[k] for k in run))
            left_out += len(run)
            continue
        for n, k in enumerate(run):
            j = j0 + round((n + 1) * (j1 - j0) / (len(run) + 1))
            j = min(max(j, 0), len(asr_words) - 1)
            assigned[k] = asr_words[j][0]

    spoken = len(tokens) - left_out
    print(
        f"Script words matched directly: {len(match)} of {spoken} placed "
        f"({len(match) / max(1, spoken):.0%}); the rest placed between matches."
        + (f" {left_out} not found in the audio and left out." if left_out else "")
    )

    placed = []
    for s, seg in enumerate(asr_segments):
        words = [tokens[k] for k in range(len(tokens)) if assigned[k] == s]
        if words:
            placed.append({"start": seg["start"], "end": seg["end"], "text": " ".join(words)})
        else:
            warnings.append(f"Speech at {seg['start']:.2f}s has no script text: {seg['text'].strip()}")
    return placed


# ---------------------------------------------------------------------------
# Post-processing
# ---------------------------------------------------------------------------


def retime_unaligned(words: list[dict], warnings: list[str]) -> None:
    """
    WhisperX gives a word it could not align the timestamp of its nearest
    neighbour, so it lands on top of another word. Such words carry no score;
    spread each run of them evenly, by character count, across the gap between
    the measured words either side. (WhisperX 3.8 aligns characters its model
    does not know, digits included, through a wildcard, so this is now rare.)
    """
    n = len(words)
    i = 0
    while i < n:
        if "score" in words[i] and _finite(words[i].get("start")) and _finite(words[i].get("end")):
            i += 1
            continue
        j = i
        while j < n and not ("score" in words[j] and _finite(words[j].get("start"))):
            j += 1
        left = words[i - 1]["end"] if i > 0 else (words[j]["start"] - 0.3 * (j - i) if j < n else 0.0)
        right = words[j]["start"] if j < n else left + 0.3 * (j - i)
        right = max(right, left)
        chars = [max(1, len(words[k]["word"])) for k in range(i, j)]
        total = sum(chars)
        t = left
        for k, c in zip(range(i, j), chars):
            words[k]["start"] = t
            t += (right - left) * c / total
            words[k]["end"] = t
            words[k]["interpolated"] = True
        warnings.append(
            f"Timing interpolated, not measured: {' '.join(words[k]['word'] for k in range(i, j))} "
            f"({left:.2f}-{right:.2f}s)"
        )
        i = j


def _finite(x) -> bool:
    return isinstance(x, (int, float)) and math.isfinite(x)


def for_alignment(segments: list[dict]) -> tuple[list[dict], list[str]]:
    """
    Copies of the segments with punctuation trimmed from the edges of every
    word, plus the words as they are to be displayed.

    WhisperX 3.8 aligns every character, and one its model does not know (a
    comma, a full stop, a dash) through a wildcard that matches any sound. A
    trailing comma is therefore given frames of its own, and the word's end
    moves into the pause after it; a free-standing dash takes the pause
    outright. Trimmed, each word ends where the voice does. build_output puts
    the punctuation back.
    """
    display: list[str] = []
    trimmed: list[dict] = []
    for seg in segments:
        # A token with no letters or digits is punctuation, not a word.
        words = [w for w in seg["text"].split() if normalise(w)]
        if not words:
            continue
        display.extend(words)
        trimmed.append({**seg, "text": " ".join(EDGE_PUNCT.sub("", w) for w in words)})
    return trimmed, display


def build_output(aligned: dict, min_pause: float, warnings: list[str], display: list[str]) -> dict:
    groups = []
    for seg in aligned["segments"]:
        words = [dict(w) for w in seg.get("words", []) if normalise(w.get("word", ""))]
        if not words and normalise(seg.get("text", "")):
            # WhisperX returns a segment it failed to align with no words at
            # all. Spread them over the segment by length instead of losing
            # them, and say so.
            tokens = [t for t in seg["text"].split() if normalise(t)]
            total = sum(len(t) for t in tokens)
            t, span = seg["start"], seg["end"] - seg["start"]
            for tok in tokens:
                d = span * len(tok) / total
                # score None: placed here, so retime_unaligned leaves it alone.
                words.append({"word": tok, "start": t, "end": t + d, "score": None, "interpolated": True})
                t += d
            warnings.append(
                f"Speech at {seg['start']:.2f}-{seg['end']:.2f}s could not be aligned; "
                f"its {len(tokens)} words are spread evenly over it: {seg['text'].strip()[:80]}"
            )
        if words:
            groups.append(words)
    flat = [w for g in groups for w in g]

    # Put back the punctuation for_alignment trimmed. The aligned words are
    # normally the words sent, one for one; matching them rather than assuming
    # it means a mismatch costs only the words concerned.
    restored = 0
    matcher = difflib.SequenceMatcher(
        None, [normalise(d) for d in display], [normalise(w["word"]) for w in flat], autojunk=False
    )
    for block in matcher.get_matching_blocks():
        for k in range(block.size):
            flat[block.b + k]["word"] = display[block.a + k]
            restored += 1
    if restored < len(flat):
        warnings.append(f"{len(flat) - restored} word(s) are shown without their punctuation.")

    # Sentence-level segments. WhisperX splits on full stops, which it no
    # longer sees, so split here: after a word that ends a sentence, and
    # wherever the voice-activity detector split the audio.
    segments = []
    for g in groups:
        current: list[dict] = []
        for w in g:
            current.append(w)
            if SENTENCE_END.search(w["word"]):
                segments.append({"words": current})
                current = []
        if current:
            segments.append({"words": current})

    retime_unaligned(flat, warnings)

    # Enforce order: alignment can return a word that starts a few ms before
    # the previous one ends.
    for prev, cur in zip(flat, flat[1:]):
        if cur["start"] < prev["end"]:
            mid = (prev["end"] + cur["start"]) / 2
            prev["end"] = max(prev["start"], mid)
            cur["start"] = min(cur["end"], max(mid, prev["end"]))

    segments = [
        {
            "start": round(seg["words"][0]["start"], 3),
            "end": round(seg["words"][-1]["end"], 3),
            "text": " ".join(w["word"] for w in seg["words"]),
            "words": [
                {
                    "word": w["word"],
                    "start": round(w["start"], 3),
                    "end": round(w["end"], 3),
                    "score": round(w["score"], 3) if _finite(w.get("score")) else None,
                    **({"interpolated": True} if w.get("interpolated") else {}),
                }
                for w in seg["words"]
            ],
        }
        for seg in segments
    ]

    captions = []
    for seg in segments:
        for k, w in enumerate(seg["words"]):
            last_of_segment = k == len(seg["words"]) - 1
            cap = {
                "text": " " + w["word"],
                "startMs": round(w["start"] * 1000),
                "endMs": round(w["end"] * 1000),
                "timestampMs": round((w["start"] + w["end"]) * 500),
                "confidence": w["score"],
            }
            if last_of_segment or SENTENCE_END.search(w["word"]):
                cap["pageBreakAfter"] = True
            captions.append(cap)

    words = [w for seg in segments for w in seg["words"]]
    pauses = []
    for prev, cur in zip(words, words[1:]):
        gap = cur["start"] - prev["end"]
        if gap >= min_pause:
            pauses.append(
                {
                    "from": prev["end"],
                    "to": cur["start"],
                    "duration": round(gap, 3),
                    "after": prev["word"],
                    "before": cur["word"],
                }
            )
    return {"captions": captions, "segments": segments, "pauses": pauses}


def main() -> None:
    args = parse_args()
    import torch  # imported late so --help is instant
    import whisperx

    device = args.device
    if device == "auto":
        device = "cuda" if torch.cuda.is_available() else "cpu"
    compute_type = "float16" if device == "cuda" else "int8"
    threads = os.cpu_count() or 4

    audio = load_wav(args.wav)
    duration = len(audio) / SAMPLE_RATE
    print(f"Audio: {duration:.1f}s. Device: {device} ({compute_type}).")
    warnings: list[str] = []

    t0 = time.time()
    print(f"Transcribing with {args.model}...")
    asr = whisperx.load_model(
        args.model,
        device,
        compute_type=compute_type,
        language=args.language,
        vad_method="pyannote",  # bundled with WhisperX; Silero would fetch from GitHub
        threads=threads,
    )
    batch_size = args.batch_size or (8 if device == "cuda" else 4)
    result = asr.transcribe(audio, batch_size=batch_size, language=args.language)
    language = args.language or result["language"]
    print(f"  {len(result['segments'])} segments in {time.time() - t0:.0f}s (language: {language})")
    del asr

    segments = result["segments"]
    if args.script:
        segments = place_script(segments, script_tokens(args.script), warnings)

    segments, display = for_alignment(segments)

    t1 = time.time()
    print("Aligning words to the waveform...")
    align_model, metadata = whisperx.load_align_model(language, device, model_name=args.align_model)
    aligned = whisperx.align(segments, align_model, metadata, audio, device, return_char_alignments=False)
    print(f"  done in {time.time() - t1:.0f}s")

    from whisperx.alignment import DEFAULT_ALIGN_MODELS_HF, DEFAULT_ALIGN_MODELS_TORCH

    out = build_output(aligned, args.min_pause, warnings, display)
    doc = {
        "version": 1,
        "source": args.source,
        "durationSeconds": round(duration, 3),
        "language": language,
        "model": args.model,
        "alignModel": args.align_model
        or DEFAULT_ALIGN_MODELS_TORCH.get(language)
        or DEFAULT_ALIGN_MODELS_HF.get(language),
        "text": "script" if args.script else "transcription",
        **out,
        "warnings": warnings,
    }
    path = f"{args.out}.words.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    n_words = len(out["captions"])
    n_interp = sum(1 for s in out["segments"] for w in s["words"] if w.get("interpolated"))
    print(f"\nWrote {path}: {n_words} words, {len(out['pauses'])} pauses of {args.min_pause}s or more.")
    if n_interp:
        print(f"  {n_interp} word(s) have interpolated timing (see warnings in the file).")
    for w in warnings[:10]:
        print(f"  ! {w}")
    if len(warnings) > 10:
        print(f"  ... and {len(warnings) - 10} more warnings in the file.")


if __name__ == "__main__":
    main()
