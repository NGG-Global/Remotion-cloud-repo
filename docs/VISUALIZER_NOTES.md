# GBB21 Elimination: audio-reactive visualizer

A film with no footage and no type. Every frame is drawn by shaders from an
analysis of the track, so the picture moves with the sound.

## Composition

|                |                                         |
| -------------- | --------------------------------------- |
| Composition ID | `GbbVisualizer`                         |
| Audio          | `public/audio/gbb21-elimination.mp3`    |
| Size, rate     | 1280×720, 60 fps                        |
| Duration       | 156.49 seconds (the track), 9390 frames |

60 fps is deliberate: the stutters in the track run at 10 to 16 Hz, which a
30 fps picture cannot follow.

## Render

```bash
npx remotion render GbbVisualizer out/gbb21-elimination-720p.mp4 --jpeg-quality=95 --crf=17
```

Audio timing: in the file Remotion writes, the audio sits 65.7 ms (3153 samples
at 48 kHz) behind the picture when decoded with ffmpeg. That is 1105 samples of
MP3 decoder delay plus 2048 samples of AAC priming. The analysis is aligned to
ffmpeg's decode of the MP3, so the delivery file takes its audio straight from
the source track, which measures 0 samples of offset:

```bash
ffmpeg -i out/gbb21-elimination-720p.mp4 -i public/audio/gbb21-elimination.mp3 \
  -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 256k -movflags +faststart -shortest out/gbb21-elimination-720p-final.mp4
```

The measurement relies on the player honouring the MP4 edit list, as ffmpeg
does. Other players were not tested.

Render cost in a 4-core cloud container without a GPU: 35 minutes for the
Remotion render (725 MB), 5 minutes for the delivery encode (231 MB).

Stills for review (frames are seconds × 60):

```bash
node tools/stills.mjs GbbVisualizer out/qa 1 600,1800,7500 .cache/bundle
```

Rendering needs WebGL2. `remotion.config.ts` already selects the SwiftShader
backend, which is what a machine without a GPU uses.

## How it works

1. `tools/analyze-music.py` reads the track once and writes
   `src/visualizer/data/features.json`: five band envelopes, a loudness curve, a
   48-band spectrum, a short waveform and four onset lists (low end, mid, top
   end, everything), all on a 60 Hz grid. The file is committed. Run the script
   again only if the track changes (`pip install librosa` first).
2. `src/visualizer/audio.ts` turns that file into the values for one moment:
   levels, running sums (so motion can speed up with the music and still be
   seekable), and for each onset list the count so far, the time since the last
   onset and the time until the next.
3. `src/visualizer/renderer.ts` draws the frame: the scene shader into a float
   target, a two-level bloom, then a lens pass (zoom blur on the big hits,
   colour fringing on the snaps, grain, vignette).

A frame depends only on its time, never on the frame before it, so frames can
render in any order and on any number of workers.

## The cut

`src/visualizer/timeline.ts` lists the scenes. Each has a start time placed on
an onset in the track, a shader, a four-colour palette and its parameters.

| From (s) | Music            | Scene                                              |
| -------- | ---------------- | -------------------------------------------------- |
| 0.00     | Sparse notes     | `clock`: each note lights a dot and moves the hand |
| 9.27     | Held roar        | `riser`: hexagon tunnel, accelerating              |
| 13.58    | Silence, low hum | `strings`: the waveform as a line                  |
| 15.77    | First groove     | `tiles`: a wall of tiles turning on every snap     |
| 31.92    | Groove opens     | `sun`: radial spectrum                             |
| 47.05    | Second groove    | `blobs`: merging blobs as contour layers           |
| 63.54    | Bass wobbles     | `ridges`: two seconds of spectrum as a landscape   |
| 78.60    | Run-up           | `tiles`, second set                                |
| 85.31    | Buzzing note     | `moire`: two ring sets beating                     |
| 92.65    | Faster groove    | `kaleido`: folded mirrors, two palettes            |
| 120.05   | Clean chord      | `strings`: one line per harmonic                   |
| 121.98   | The drop         | `gates`: flight through light gates                |
| 137.25   | Chops            | `slices`: one shape cut into strips                |
| 144.05   | Finale           | `gates`, mirrored                                  |
| 152.79   | Last tone        | `clock`, in reverse                                |

To add a scene: write a shader in `src/visualizer/shaders/` starting from
`COMMON`, register it in `SHADERS`, and add an entry to `SCENES`.

## Viewer note

The film is fast and bright. Whole-frame brightness follows a one-second
average of the loudness rather than the individual stutters, so there is no
full-screen strobe, but it has not been tested against a photosensitivity
standard such as the Harding test. Test it before any broadcast use.
