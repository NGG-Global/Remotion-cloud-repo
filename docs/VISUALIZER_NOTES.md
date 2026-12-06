# GBB21 Elimination: audio-reactive films

Two films for the same track, with no footage and no type. Every frame is drawn
by shaders from an analysis of the track, so the picture moves with the sound.

- `GbbBlob`: a story. One blob wakes, finds its voice, gathers a crew, melts,
  takes off, becomes enormous and goes back to sleep. See
  [The blob story](#the-blob-story).
- `GbbVisualizer`: sixteen abstract scenes, cut on the music. See
  [The cut](#the-cut).

Both share the analysis, the renderer and the format below.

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
npx remotion render GbbBlob out/gbb21-blob-720p.mp4 --jpeg-quality=95 --crf=17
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

Render cost in a 4-core cloud container without a GPU:

| Film            | Remotion render    | Delivery encode   |
| --------------- | ------------------ | ----------------- |
| `GbbBlob`       | 54 minutes, 773 MB | 5 minutes, 214 MB |
| `GbbVisualizer` | 35 minutes, 725 MB | 5 minutes, 231 MB |

The same ffmpeg command, with the file names changed, makes the delivery file
for either film.

Stills for review (frames are seconds × 60):

```bash
node tools/stills.mjs GbbBlob out/qa 1 600,1800,7500 .cache/bundle
```

Rendering needs WebGL2. `remotion.config.ts` already selects the SwiftShader
backend, which is what a machine without a GPU uses.

## How it works

1. `tools/analyze-music.py` reads the track once and writes
   `src/visualizer/data/features.json`: five band envelopes, a loudness curve, a
   48-band spectrum, a short waveform, four onset lists (low end, mid, top
   end, everything) and the tracked beats, all on a 60 Hz grid. The file is committed. Run the script
   again only if the track changes (`pip install librosa` first).
2. `src/visualizer/audio.ts` turns that file into the values for one moment:
   levels, running sums (so motion can speed up with the music and still be
   seekable), and for each onset list the count so far, the time since the last
   onset and the time until the next.
3. A director decides what the frame is: which shader, with which uniforms,
   and how the lens reacts. `src/visualizer/scenes.ts` directs the scene film,
   `src/visualizer/blob/story.ts` the blob film.
4. `src/visualizer/renderer.ts` draws it: the shader into a float target, a
   two-level bloom, then a lens pass (zoom blur on the big hits, colour
   fringing on the snaps, grain, vignette).

A frame depends only on its time, never on the frame before it, so frames can
render in any order and on any number of workers.

## The blob story

`src/visualizer/blob/` holds the film:

- `shader.ts`: one shader draws the whole world, a sky, dust, hills, a floor,
  and up to ten blobs that melt into each other. A blob is a radius that
  depends on the angle: a circle, pulled towards a polygon, with spikes and
  wobble on top. Each has a stretch, a colour and a face.
- `world.ts`: the state of that world at one moment, and how two states blend.
- `story.ts`: the acts. Each act is a function from a moment of the track to a
  state of the world. The director blends from one act into the next, so the
  blob is one continuous character rather than a series of scenes.

What ties it to the music:

- It hops on the tracked beats. Because the analysis knows when the next beat
  is, each hop leaves on one beat and lands on the next.
- Its mouth follows the loudness and widens on bass, so it performs the track.
- Snaps change its shape; the big low hits change its colour, send out a ring
  and punch the lens.

| From (s) | Music            | What happens                                                              |
| -------- | ---------------- | ------------------------------------------------------------------------- |
| 0.00     | Sparse notes     | Asleep. Each note makes it pulse and grow; the hit at 1.82 opens its eyes |
| 9.27     | Held roar        | It draws breath and swells                                                |
| 13.58    | Silence, low hum | It bursts into droplets, which drift back                                 |
| 15.77    | First groove     | It finds the beat: hops, shapes, colours                                  |
| 31.92    | Groove opens     | It sets off across the hills; three small blobs join                      |
| 47.05    | Second groove    | The crew of seven dances in three formations                              |
| 63.54    | Bass wobbles     | They melt into one mound; its outline carries the waveform                |
| 78.60    | Run-up           | It gathers into a column and starts to charge                             |
| 85.31    | Buzzing note     | Spikes. It holds its breath when the note stops                           |
| 92.65    | Faster groove    | Flight, with satellites in orbit                                          |
| 120.05   | Clean chord      | It floats with its eyes shut, then they snap open                         |
| 121.98   | The drop         | It is enormous, and it roars                                              |
| 137.25   | Chops            | Each hit makes it whole in a new shape; each chop slices it               |
| 144.05   | Finale           | Everything it has been, at once                                           |
| 152.79   | Last tone        | It shrinks back to a droplet and shuts its eyes                           |

To change the story, edit an act in `story.ts` or its entry in `ACTS` (start
time and how long it takes to blend in).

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

Both films are fast and bright. Whole-frame brightness follows a one-second
average of the loudness rather than the individual stutters, so there is no
full-screen strobe, but neither has been tested against a photosensitivity
standard such as the Harding test. Test it before any broadcast use.
