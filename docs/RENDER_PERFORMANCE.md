# Render performance

Why the render settings in `remotion.config.ts` are what they are, and what
each change was measured to do.

All figures come from one 4-thread Linux cloud container with no GPU (15 GB
RAM, Node 22, Remotion 4.0.526, Chrome Headless Shell 149.0.7790.0). Other
machines will differ in absolute speed; the ratios should hold on any machine
without a GPU, which includes GitHub's hosted runners.

## Summary

| Composition               | Before (720p)                              | After (720p)                       |
| ------------------------- | ------------------------------------------ | ---------------------------------- |
| `GacyDocumentary` (10:45) | 2 h 49 min, measured in `docs/VIDEO_QA.md` | 20 min 8 s, measured (full render) |
| `JackTheRipper` (15:09)   | about 9.5 h, projected from sampled frames | about 1 h, projected               |
| `ClaudeSetup` (6:54)      | about 92 min, projected                    | about 10 min, projected            |

"Projected" is the sampled render time per frame (below) times the length of
the film; it leaves out encoding, which runs alongside rendering. The Gacy
render, run in full with `npx remotion render GacyDocumentary` and no flags,
produced all 19,360 frames at 1280x720 with full-length audio and no errors.

Its file is 2.26 GB (28 Mbit/s), against 1.57 GB before: JPEG 92 keeps the
film grain that JPEG 80 was smearing, and grain is expensive to encode. For a
smaller review copy, raise the CRF (for example `--crf=23`); this was not
measured here.

## What changed, and why

### 1. The OpenGL backend is left to Chrome

`remotion.config.ts` used to force `Config.setChromiumOpenGlRenderer("swangle")`
for every composition, because two scenes in `JackTheRipper` use Three.js.
Remotion's own guidance is to keep the default for content that is not WebGL.
Measured on the same frames (every 90th frame, 720p, 4 tabs):

| Composition       | swangle           | Chrome's default | Faster by |
| ----------------- | ----------------- | ---------------- | --------- |
| `GacyDocumentary` | 0.470 s per frame | 0.055 s          | 8.5x      |
| `JackTheRipper`   | 1.262 s           | 0.194 s          | 6.5x      |
| `ClaudeSetup`     | 0.445 s           | 0.049 s          | 9x        |

The pictures match: PNG stills differ only in edge anti-aliasing (mean
difference under 2 levels of 255, 0.2–0.4% of pixels more than 8 levels
apart). The Three.js street and DNA helix render with the default backend
too, through Chrome's own software fallback, with the same picture.

If a WebGL scene fails to start on some other machine, pass `--gl=swangle`
to that render only.

### 2. 720p output by default

Compositions are authored at 1920x1080 (the portrait star reveal at
1080x1920) and `Config.setScale(2 / 3)` renders them at 1280x720. The layout
is the same; only the pixel count drops. 1080p takes about twice as long and
is available on request: `npm run render:1080p -- <id> <out>`, `--scale=1`,
or the workflow's resolution choice.

`StarRevealPortrait` was the only composition not authored at 1080p
(720x1280). It is now 1080x1920 with its layout scaled from the frame width;
at the default scale it renders pixel-identical to the old 720x1280 frame.

### 3. Frame and encoding settings

| Setting                                         | Measured                                                                                                                                                                                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JPEG quality 92 (was 80)                        | 120 Gacy frames: PNG 14.5 s, JPEG 80 9.4 s, JPEG 92 10.1 s. JPEG 80 visibly smeared the film grain and blocked dark gradients (its file was 35% smaller because detail was lost before H.264 saw it). JPEG 92 is visually equal to PNG. |
| Concurrency 75% of threads (was Remotion's 50%) | 300 Gacy frames: 2 tabs 18.9 s, 3 tabs 17.4 s, 4 tabs 17.2 s.                                                                                                                                                                           |
| Colour space Rec. 709                           | Not a speed change: HD players assume Rec. 709, and Remotion 5 makes it the default. Files are now tagged `bt709`.                                                                                                                      |

### 4. The Jack the Ripper film's finish

Every scene in that film sits under a `Film` layer (grain, gaslight
flicker, vignette) and most have `Fog`. On a 120-frame Ken Burns span
(frames 3600–3719), with one layer switched off at a time:

| Variant                                         | Seconds per frame |
| ----------------------------------------------- | ----------------- |
| As it was (with the default GL)                 | 0.223–0.248       |
| No `Film` layer at all                          | 0.141             |
| Grain removed                                   | 0.162             |
| Grain with normal blending instead of `overlay` | 0.167             |
| Flicker removed                                 | 0.214             |
| Fog removed                                     | 0.217             |
| Archival photo filters removed                  | 0.232             |
| Blurred mount removed                           | 0.215             |

Full-frame blend modes were the cost; filters on still images were not
(Chrome caches them). Changes made:

- **Grain:** the `overlay`-blended SVG noise was replaced by the same noise
  baked into `public/doc/grain.png` as white and black speckles with alpha,
  composited normally (the approach the Gacy film already used). On four
  frames across the film, the fine-detail deviation of the picture (the
  part grain contributes to) stayed within 2% of the original. The overlay
  also lifted the picture by 1.3 levels of 255 in the shadows and up to 3.3
  in the mid-tones; that lift could not be kept without a blend mode, so
  those frames came out 1.6–2.6 levels darker on average (under 1.3%,
  measured before the flicker change below). A faint white veil was tried
  to restore the lift and dropped: at the alphas needed, 8-bit compositing
  rounded it unevenly.
- **Flicker:** `multiply` with black became black at the same opacity, which
  is mathematically the same. `soft-light` with white became plain white at
  0.3 of the opacity, which matches in the shadows and lower mid-tones. The
  flicker's frame-to-frame swing is within a fraction of a level of the
  original.
- **Fog:** each fog layer also painted its tile as a multiplied background
  under a solid tint. The tiles are white, so that reproduced the tint; it
  was removed and the picture is unchanged.

Result on the same span: 0.223 s per frame before, 0.145 s after.

### Tried and not kept

- **Three.js street at the output resolution.** The street renders at
  960x540 with 4x MSAA and is scaled up. At native 1280x720 it was sharper by
  a small margin in a dark, foggy shot, and 36% slower on those frames
  (0.198 to 0.269 s). Turning MSAA off at 960x540 saved 14% but showed
  jagged edges. The original setting stays.
- **Remotion 4.0.549** (released 2026-12-07, the version the installed
  skills target). `npx remotion upgrade` ran cleanly, but the new bundler
  dropped `src/fonts.ts`, so the explainer episodes and the star reveal
  rendered in a fallback font with no error. That module is now protected
  (no `sideEffects` declaration in `package.json`), but with it kept, the
  new rspack panics ("should have module id"). The webpack bundler works on
  4.0.549. The project stays on 4.0.526; retest a later release with the
  steps in `CLAUDE.md`.

## How to measure

```bash
# Sample the whole timeline (every 150th frame) and list the slow parts
npm run profile -- JackTheRipper --every=150

# Time consecutive frames, as a real render does
npm run profile -- JackTheRipper --every=1 --from=3600 --to=3719
```

`tools/profile.mjs` reports seconds per frame, the slowest frames, and a
per-window average along the timeline. Sampled frames overstate WebGL
scenes, because each sampled frame includes the scene's setup; time those
with consecutive frames.

Remotion's own tips: https://www.remotion.dev/docs/performance
