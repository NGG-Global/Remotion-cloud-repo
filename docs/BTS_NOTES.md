# White Night BTS: production notes

Behind-the-scenes film on how a White Night SCP episode is made, cut to the
channel's own two-part Hebrew narration.

| | |
| --- | --- |
| Composition | `WhiteNightBTS` (`src/bts/WhiteNightBTS.tsx`) |
| Design size | 1920×1080, 24 fps, 18117 frames (754.86 s) |
| Delivery | 1280×720 (`--scale=0.6666666666666666`), H.264 yuv420p BT.709, AAC 48 kHz |
| Narration | `public/bts/narration-master.wav`, built by `tools/bts-prepare.py` |

## Media is not in git

The narration and the supplied screenshots are private production material and
this repository is public, so `public/bts/` is git-ignored. To render, rebuild
it from the source files:

```bash
mkdir -p public/bts
cp <SCP home screenshot>        public/bts/scp-home.jpg        # 2959×4909
cp <SCP-096 page screenshot>    public/bts/scp-096.jpg         # 2960×5799
cp <Audacity, one track>        public/bts/audacity.png        # 891×570
cp <Audacity, three tracks>     public/bts/audacity-tracks.jpg # 1006×682
cp <Premiere workspace>         public/bts/premiere.jpg        # 1920×1080
cp <briefing room still>        public/bts/briefing-room.jpg   # 1672×941

# part 1, part 2, and optionally the two faster-whisper transcripts (word ticks)
python3 tools/bts-prepare.py scpdoc_1234.mp3 scpdoc_5678.mp3 [a1234.json a5678.json]
```

The coordinates in `src/bts/kit/Room.tsx` and `src/bts/kit/Apps.tsx` are in
those images' pixels, so a different screenshot needs its regions re-measured.

## The narration and the one insertion

The two MP3s are decoded and joined sample for sample. At 3:13 of part 2 the
narrator explains how a voice is made to sound like a radio, and the script
expects the result to play. That clip was not supplied, so `bts-prepare.py`
builds it from the narrator's own line a few seconds earlier ("כאן צוות
הבדיקה. הגענו לנקודת הכניסה."): band-pass 450–2800 Hz, a tanh soft clipper,
band-passed static and a squelch at each end. It is inserted into the digital
silence at 193.30 s of part 2 with 0.40 s before and 0.55 s after (3.89 s in
total). No other sample of the narration is changed. On the master timeline the
radio clip plays from 493.82 s to 496.76 s.

Three other moments in the script also expect inserted audio (the voice after
Seed VC, the second reference voice, and "the final result"). Those clips do not
exist, so the picture carries them; the narration runs on unchanged.

## How the cut is organised

- **Timing.** Every time is seconds on the master narration, written through
  `A(t)` (part 1) and `B(t)` (part 2, shifted past the insertion), so a beat
  reads like the transcript. Shots are listed in `SHOTS`; each runs to the next
  `at`. Every cut was checked against measured pauses in the voice.
- **Data.** `public/bts/analysis.json` holds the narration's peaks at 100 Hz,
  pitch at 50 Hz, pauses and word spans (times only, no text). Every waveform
  that stands for the narration is drawn from it, so what is on screen is the
  voice being heard. Waveforms that illustrate something not in the audio
  (fear, anger, a fumbled take, music, footsteps) use `speechLike()` and other
  synthetic envelopes.
- **Sets.** `Room` (the briefing room with a drivable projector, lamp, access
  light and room lights), `Audacity`, `Premiere` and `Browser` draw over the
  supplied screenshots in the screenshots' own pixel coordinates, so overlays
  stay registered at any zoom.
- **Colour.** Blue is the actor's own performance, amber and teal are reference
  voices, pale blue is sound design, red is the Foundation and alarms.

## Text on screen

No titles, captions, labels or lower thirds. The only type is what the
demonstrations are about: the supplied screenshots, the worked example of a
document sentence rewritten as a spoken briefing (the narration reads it), the
Hebrew adaptation of SCP-096's containment procedures, and interface text that
belongs to Audacity and Premiere (ruler numbers, timecode, "Recording.").

## Rendering

```bash
npm run dev                       # Studio preview
node tools/stills.mjs WhiteNightBTS .cache/qa 0.5 2400,9000,15000 .cache/bundle
npx remotion render WhiteNightBTS out/bts-video.mp4 --scale=0.6666666666666666 \
  --muted --concurrency=4 --jpeg-quality=92 --crf=17 --color-space=bt709
ffmpeg -i out/bts-video.mp4 -i public/bts/narration-master.wav -map 0:v -map 1:a \
  -c:v copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart out/white-night-bts-720p.mp4
```

The picture is rendered muted and the master narration is muxed once at the
end, so the delivered audio is the prepared WAV encoded a single time.

## Rights

See `docs/BTS_SOURCES.md`. Render and QC record: `docs/BTS_QA.md`.
