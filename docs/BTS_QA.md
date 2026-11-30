# White Night BTS: production report

What was rendered and checked for `WhiteNightBTS`, how, and with what result.
Rendered in the 4-core Linux cloud container on 2026-11-30 (Remotion 4.0.526,
Chrome Headless Shell, SwiftShader GL).

## Deliverable

| | |
| --- | --- |
| File | `out/white-night-bts-720p.mp4` (git-ignored), 168,719,142 bytes |
| SHA-256 | `9df513df2d282b3c64acd3e13ab67ac3658fbeaf43bab0d320c5a16a5f386dd9` |
| Video | H.264 High, 1280×720, 24 fps CFR, yuv420p, BT.709 primaries/transfer/matrix, 18,117 frames |
| Audio | AAC 48 kHz stereo, 192 kbit/s, from `narration-master.wav` encoded once |
| Duration | 754.875 s container; audio 754.859 s; master narration 754.858 s |
| Shots | 48 shots, 6 acts |

## Render

| Pass | Frames | Wall time |
| --- | --- | --- |
| Full render, 7 chunks of up to 3000 frames | 18,117 | 89 min 49 s (about 3.4 fps) |
| Re-render after two fixes (chunks 3 and 5) | 6,000 | 28 min 58 s; the other 5 chunks reused |

Chunks were rendered muted and joined without re-encoding (all seven share
codec, profile, resolution, frame rate and time base). BT.709 tags were set in
the bitstream with `h264_metadata`, also without re-encoding.

## Checks

| Check | Result |
| --- | --- |
| Type check and lint (`tsc`, `eslint src/bts`) | Clean |
| Every frame decoded (`ffmpeg -f null`) | No errors |
| Black frames ≥ 0.4 s | Two, both intended: 207.29–208.08 s (darkness before the record light rises) and 752.29–754.83 s (lights out, fade) |
| Static holds ≥ 3 s (`freezedetect`) | Reviewed one by one. Two weak ones were fixed and re-rendered (Seed VC intro at 5:07, the first Premiere shot at 9:20). The rest are deliberate: the frozen "stop" frame, text being revealed word by word, and waveform lanes where only a playhead moves |
| Chunk seams | Frames either side of all six seams compared: continuous |
| Cuts against the voice | Every cut checked against measured pauses (≥ 150 ms below −45 dBFS); eight were moved into pauses. The art cut at 65.25 s sits in a 120 ms digital silence |
| Narration integrity | Master WAV is sample-identical to the two source MP3s outside the 3.89 s inserted clip (checked in int16) |
| Sync | Final audio cross-correlated with the master at 12 points from 5 s to 752 s, including the part junction (300.1 s) and the inserted clip (494.5 s): offset 0.00 ms at every point, correlation 0.9996–0.9999 |
| Source audio leaking | None: the picture is rendered muted; the only audio is the master narration |
| Visible text | Only the supplied screenshots, the worked example the narration reads, the Hebrew adaptation of SCP-096's procedures, and interface text belonging to Audacity and Premiere. No titles, captions or calls to action |

## Open points

- Three demonstrations the narration announces have no audio of their own (the
  voice after Seed VC, the second reference voice, "the final result"); the
  picture carries them. If those clips exist, they can be inserted the way the
  radio clip was, in `tools/bts-prepare.py`.
- Attribution and licence checks before publishing: see `BTS_SOURCES.md`.
- All review was done on rendered frames and numerically on the audio. A person
  should watch the film once end to end for pacing.
