#!/usr/bin/env python3
"""
Turn the guitar, bass and keyboard stems into a performance the film can draw.

    python3 tools/transcribe-band.py <stems>/htdemucs_6s/rain-down src/rain/data/notes.json [cache-dir]

The stems come from `python3 -m demucs -n htdemucs_6s`. Each one is transcribed
into notes (start, end, pitch, strength) with Spotify's basic-pitch, run on its
ONNX model. The raw notes are then tidied the way a player would read them:

  guitar, bass  one line. Repeated detections of a held note are joined, octave
                ghosts dropped, and each note is given a string, a fret and a
                finger so that the hand moves along the neck as little as it
                can. How far the pitch is bent away from the fret is sampled
                thirty times a second for the guitar.
  keys          chords. The notes are shared between a left and a right hand,
                each of which moves only when a note is out of its reach.

Nothing here is drawn; `src/rain/band/` reads the result.
"""
import json
import pathlib
import sys

import numpy as np
import soundfile

GUITAR = dict(open=[40, 45, 50, 55, 59, 64], frets=21, home=9, open_cost=2.0, low=40, high=85)
BASS = dict(open=[28, 33, 38, 43], frets=20, home=4, open_cost=0.3, low=28, high=55)
KEY_LOW, KEY_HIGH = 36, 96
RATE = 30


# ---------------------------------------------------------------- transcription


def transcribe(stem: pathlib.Path, cache: pathlib.Path | None):
    """Raw notes [start, end, midi, strength] and the pitch contour of a stem."""
    hold = cache / f"{stem.stem}.npz" if cache else None
    if hold and hold.exists():
        z = np.load(hold)
        return z["notes"].tolist(), z["contour"], z["times"]
    from basic_pitch import ICASSP_2022_MODEL_PATH
    from basic_pitch.inference import Model, predict
    from basic_pitch.note_creation import model_frames_to_time

    out, _, events = predict(
        stem,
        Model(ICASSP_2022_MODEL_PATH),
        onset_threshold=0.5,
        frame_threshold=0.3,
        minimum_note_length=110,
    )
    notes = sorted([float(s), float(e), int(p), float(a)] for s, e, p, a, _ in events)
    contour = out["contour"].astype(np.float16)
    times = model_frames_to_time(contour.shape[0])
    if hold:
        hold.parent.mkdir(parents=True, exist_ok=True)
        np.savez_compressed(hold, notes=np.array(notes), contour=contour, times=times)
    return notes, contour, times


def loudness(stem: pathlib.Path, hop=0.05):
    """Level of a stem in dB below its own loud passages, every `hop` seconds."""
    y, sr = soundfile.read(stem, dtype="float32")
    y = y.mean(axis=1)
    n = int(sr * hop)
    rms = np.sqrt(np.array([np.mean(y[i : i + n] ** 2) for i in range(0, len(y) - n, n)]))
    ref = np.percentile(rms, 95)
    return 20 * np.log10(rms / ref + 1e-6), hop


def audible(notes, level, hop, floor):
    """Drop what was transcribed out of the bleed while the player was resting."""
    out = []
    for n in notes:
        a = int(n[0] / hop)
        b = max(a + 1, int(min(n[1], n[0] + 0.5) / hop))
        if level[a:b].size and level[a:b].max() > floor:
            out.append(n)
    return out


def joined(notes, low, high, weakest, gap=0.12):
    """One note for each held one: a long note is often detected in pieces."""
    notes = sorted((n for n in notes if low <= n[2] <= high and n[3] >= weakest), key=lambda n: (n[2], n[0]))
    out: list[list] = []
    for s, e, p, a in notes:
        last = out[-1] if out else None
        if last and last[2] == p and s - last[1] <= gap:
            last[1] = max(last[1], e)
            last[3] = max(last[3], a)
        else:
            out.append([s, e, int(p), a])
    out.sort()
    return out


def without_ghosts(notes):
    """A strong note brings its octave and its twelfth with it; they are not played."""
    keep = []
    for i, (s, e, p, a) in enumerate(notes):
        near = notes[max(0, i - 14) : i + 14]
        if not any(abs(s2 - s) < 0.08 and abs(p2 - p) in (12, 19, 24) and a2 > a for s2, _, p2, a2 in near):
            keep.append([s, e, p, a])
    return keep


def single_line(notes, sure=0.45, maybe=0.36):
    """The melody: one note at a time, the strong one where two are heard."""
    line: list[list] = []
    for s, e, p, a in notes:
        last = line[-1] if line else None
        sounding = last is not None and last[1] > s + 0.03
        if sounding:
            if a < sure or a < 0.75 * last[3]:
                continue
            last[1] = s
        elif a < maybe or (a < sure and e - s < 0.2):
            continue
        line.append([s, e, p, a])
    return [n for n in line if n[1] - n[0] >= 0.08]


# -------------------------------------------------------------------- fingering


def fingered(line, spec):
    """String and fret for every note of a line, by the cheapest way along the neck."""
    places = []
    for _, _, p, _ in line:
        here = [(s, p - o) for s, o in enumerate(spec["open"]) if 0 <= p - o <= spec["frets"]]
        places.append(here)

    def stay(fret):
        return 0.08 * abs(fret - spec["home"]) + (spec["open_cost"] if fret == 0 else 0)

    cost = [[stay(f) for _, f in places[0]]]
    back: list[list[int]] = [[-1] * len(places[0])]
    for i in range(1, len(line)):
        rest = line[i][0] - line[i - 1][1]
        hurry = 1.0 if rest < 0.6 else 0.35 if rest < 2 else 0.1
        row, src = [], []
        for s, f in places[i]:
            best, arg = 1e9, 0
            for j, (s0, f0) in enumerate(places[i - 1]):
                jump = abs(f - f0) if f and f0 else 0
                c = cost[i - 1][j] + hurry * (max(0, jump - 3) * 2 + jump * 0.3) + 0.4 * abs(s - s0)
                if c < best:
                    best, arg = c, j
            row.append(best + stay(f))
            src.append(arg)
        cost.append(row)
        back.append(src)
    j = int(np.argmin(cost[-1]))
    chosen = []
    for i in range(len(line) - 1, -1, -1):
        chosen.append(places[i][j])
        j = back[i][j]
    chosen.reverse()

    # The hand: its first finger sits on fret `at` and four fingers cover four frets.
    at = None
    hand, out = [], []
    for i, ((s, e, p, a), (string, fret)) in enumerate(zip(line, chosen)):
        if fret and (at is None or not at <= fret <= at + 3):
            best, score = fret, -1e9
            for cand in range(max(1, fret - 3), fret + 1):
                reach = 0
                for (s2, _, _, _), (_, f2) in zip(line[i + 1 : i + 6], chosen[i + 1 : i + 6]):
                    if s2 - s > 2.5 or (f2 and not cand <= f2 <= cand + 3):
                        break
                    reach += 1
                value = reach - (0.1 * abs(cand - at) if at is not None else 0)
                if value > score:
                    best, score = cand, value
            at = best
            hand.append([round(s, 3), at])
        finger = fret - at if fret else -1
        out.append([round(s, 3), round(e, 3), p, string, fret, finger, round(a, 2)])
    return out, hand


def bends(notes, contour, times):
    """
    How far each note is pushed above its fret, in tenths of a semitone, thirty
    times a second from its start. Only for notes that are bent or shaken.
    """
    for n in notes:
        s, e, p = n[0], n[1], n[2]
        centre = 3 * (p - 21)
        if centre - 6 < 0 or centre + 7 > contour.shape[1]:
            continue
        ticks = np.arange(s, e, 1 / RATE)
        if len(ticks) < 4:
            continue
        track = []
        for t in ticks:
            a = np.searchsorted(times, t - 0.02)
            b = max(a + 1, np.searchsorted(times, t + 0.02))
            window = contour[a:b, centre - 6 : centre + 7].astype(np.float32).mean(axis=0)
            window = np.maximum(window - 0.5 * window.max(), 0)
            if window.sum() <= 0:
                track.append(np.nan)
                continue
            track.append(float((window * np.arange(-6, 7)).sum() / window.sum()) / 3)
        track = np.array(track)
        if np.isnan(track).all():
            continue
        track = np.where(np.isnan(track), np.nanmedian(track), track)
        track = np.convolve(np.pad(track, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
        # A string can only be pushed sharp: the lowest pitch is the fret itself.
        push = np.clip(track - np.percentile(track, 10), 0, 2.5)
        if push.max() - push.min() < 0.4:
            continue
        n.append([int(round(v * 10)) for v in push])


# ------------------------------------------------------------------------- keys

WHITE_INDEX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]
IS_BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]


def key_place(midi):
    """Where a key is along the keyboard, in white keys from the lowest C."""
    return (midi // 12 - KEY_LOW // 12) * 7 + WHITE_INDEX[midi % 12] + (0.5 if IS_BLACK[midi % 12] else 0)


def chords(notes, most=8):
    """Thin out the transcription to what two hands would hold."""
    notes = [n for n in notes if n[1] - n[0] >= 0.15 or n[3] >= 0.5]
    out: list[list] = []
    for n in notes:
        held = [m for m in out if m[1] > n[0] + 0.03]
        if len(held) >= most and n[3] <= min(m[3] for m in held):
            continue
        out.append(n)
    return out


REACH = 4.0  # white keys either side of the middle of a hand, without moving it
SPAN = 8.5  # the widest a hand opens


def two_hands(notes):
    """Give every note to a hand and a finger, and say when each hand moves."""
    centre = [key_place(50), key_place(67)]
    held: list[list] = [[], []]  # per hand: [end, place, finger, the note as written out]
    moves: list[list] = [[], []]
    out = []
    i = 0
    while i < len(notes):
        j = i
        while j < len(notes) and notes[j][0] - notes[i][0] < 0.07:
            j += 1
        now = notes[i][0]
        group = sorted(notes[i:j], key=lambda n: n[2])
        for h in (0, 1):
            held[h] = [k for k in held[h] if k[0] > now + 0.03]

        def plan(h, mine):
            if not mine:
                return 0.0, centre[h]
            places = [key_place(n[2]) for n in mine] + [k[1] for k in held[h]]
            lo, hi = min(places), max(places)
            if lo >= centre[h] - REACH and hi <= centre[h] + REACH:
                return 0.0, centre[h]
            to = (lo + hi) / 2
            return abs(to - centre[h]) + (100 if hi - lo > SPAN else 0), to

        best = None
        for cut in range(len(group) + 1):
            left, right = group[:cut], group[cut:]
            c0, to0 = plan(0, left)
            c1, to1 = plan(1, right)
            cost = c0 + c1
            tops = [key_place(n[2]) for n in left] + [k[1] for k in held[0]]
            bottoms = [key_place(n[2]) for n in right] + [k[1] for k in held[1]]
            if tops and bottoms and max(tops) >= min(bottoms):
                cost += 50
            if to0 > to1 - 5:
                cost += 20
            if best is None or cost < best[0]:
                best = (cost, cut, to0, to1)
        _, cut, to0, to1 = best
        for h, to in ((0, to0), (1, to1)):
            if abs(to - centre[h]) > 1e-6:
                centre[h] = to
                moves[h].append([round(now, 3), round(to, 2)])
                # What the hand can no longer hold from its new place is let go.
                for k in held[h]:
                    if abs(k[1] - to) > SPAN / 2:
                        k[3][1] = round(now, 3)
                held[h] = [k for k in held[h] if abs(k[1] - to) <= SPAN / 2]
        for k, n in enumerate(group):
            h = 0 if k < cut else 1
            place = key_place(n[2])
            # Thumbs point at each other: finger 0 is the lowest of either hand.
            want = int(np.clip(round((place - centre[h]) / 2 + 2), 0, 4))
            below = [k[2] for k in held[h] if k[1] < place]
            above = [k[2] for k in held[h] if k[1] > place]
            lo = max(below) + 1 if below else 0
            hi = min(above) - 1 if above else 4
            same = any(k[1] == place for k in held[h])
            if lo > hi or same or abs(place - centre[h]) > SPAN / 2 + 0.5:
                continue  # no finger is free for it: it is not played
            finger = int(np.clip(want, lo, hi))
            written = [round(n[0], 3), round(n[1], 3), n[2], h, finger, round(n[3], 2)]
            held[h].append([n[1], place, finger, written])
            out.append(written)
        i = j
    out = sorted(n for n in out if n[1] - n[0] >= 0.08)
    return out, moves


# ------------------------------------------------------------------------- main


def main():
    stems = pathlib.Path(sys.argv[1])
    target = pathlib.Path(sys.argv[2])
    cache = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else None
    result = {"rate": RATE, "keyLow": KEY_LOW}

    for name, spec in (("guitar", GUITAR), ("bass", BASS)):
        raw, contour, times = transcribe(stems / f"{name}.wav", cache)
        level, hop = loudness(stems / f"{name}.wav")
        notes = joined(audible(raw, level, hop, -32), spec["low"], spec["high"], 0.3)
        line = single_line(without_ghosts(notes))
        played, hand = fingered(line, spec)
        if name == "guitar":
            bends(played, contour, times)
        result[name] = {"notes": played, "hand": hand}
        print(f"{name}: {len(raw)} detections, {len(played)} notes, {len(hand)} moves of the hand")

    raw = []
    for name in ("other", "piano"):
        found, _, _ = transcribe(stems / f"{name}.wav", cache)
        level, hop = loudness(stems / f"{name}.wav")
        raw += audible(found, level, hop, -32)
    notes = chords(without_ghosts(joined(raw, KEY_LOW, KEY_HIGH, 0.4)))
    played, moves = two_hands(notes)
    result["keys"] = {"notes": played, "hands": moves}
    print(f"keys: {len(raw)} detections, {len(played)} notes, {len(moves[0])} + {len(moves[1])} moves of the hands")

    target.write_text(json.dumps(result, separators=(",", ":")))
    print(f"{target}: {target.stat().st_size / 1024:.0f} kB")


if __name__ == "__main__":
    main()
