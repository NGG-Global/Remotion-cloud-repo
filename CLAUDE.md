# Working in this repository

Remotion 4.0.526 project: six Hebrew explainer episodes, two narrated
documentaries (`JackTheRipper`, `GacyDocumentary`), a launch ad and a star
reveal. `README.md` describes the layout; `docs/VIDEO_NOTES.md` covers the
Gacy film; `docs/RENDER_PERFORMANCE.md` has the render measurements.

## Remotion skills

The official Remotion Agent Skills are installed in `.agents/skills` (linked
from `.claude/skills`). Load `remotion-best-practices` before writing or
changing Remotion code, and `remotion-render` before rendering. The skills
track Remotion 4.0.549; this project stays on 4.0.526 (see below), so if a
skill names an API that does not exist here, check the docs for 4.0.526.
Update them with `npx remotion skills update`. Do not edit or reformat files
under `.agents/skills`.

## Rendering

- **720p unless asked otherwise.** `remotion.config.ts` sets scale 2/3:
  compositions are authored at 1920x1080 (portrait 1080x1920) and render to
  1280x720. Render 1080p only when the user explicitly asks
  (`npm run render:1080p -- <id> <out>` or `--scale=1`).
- Render only when the user asks for a render or export. Check work with
  stills (`npx remotion still`, `tools/stills.mjs`) and short frame ranges
  (`--frames=a-b`).
- **Never force `--gl=swangle` (or set it in config) for a whole render.** It
  sends every frame through software GL and made every composition 6 to 9
  times slower. Chrome's default renders the Three.js scenes too. Use
  swangle only if a WebGL scene fails to start on a particular machine.
- Defaults in `remotion.config.ts`: H.264, Rec. 709, JPEG frames at quality
  92, 75% of CPU threads. `render:hq` (PNG frames, CRF 16) and
  `render:master` (ProRes HQ, PCM audio) are for delivery masters.
- `remotion.config.ts` does not apply to the Node APIs: `tools/*.mjs` repeat
  the settings they need.

## Keeping renders fast

This container has no GPU, so Chrome composites in software. Measured here:

- No full-frame `mix-blend-mode` layers (grain, flicker, colour washes).
  Each one forces the whole picture through an extra compositing pass.
  Bake noise into a PNG tile with its own alpha and composite it normally
  (`public/gacy/grain.png`, `public/doc/grain.png`). `multiply` with black
  is the same as black at that opacity.
- Animated SVG filters (`feTurbulence`, `feGaussianBlur`) and CSS `blur()`,
  `box-shadow` and gradients that change every frame are expensive without
  a GPU (Remotion's performance docs; the Jack film's fog went from an SVG
  filter to PNG tiles for this reason). Bake them into images. A filter on
  an element that does not change between frames is cached and cost
  nothing measurable here.
- Measure before and after any change meant to speed things up:
  `npm run profile -- <id>` samples the whole timeline;
  `npm run profile -- <id> --every=1 --from=<f> --to=<f>` times consecutive
  frames, which is what a real render does. Sampled frames overstate WebGL
  scenes, because each one includes the scene's setup.
- When changing a look for speed, compare frames numerically against the
  old build (mean level and grain strength), not only by eye.

## Code rules

- Animate from `useCurrentFrame()` only; no CSS transitions or animations,
  no `Math.random` (use the seeded `hash()` helpers), no network fetches
  during render.
- Load fonts from `public/fonts` with `@remotion/fonts`; font modules load at
  import time, so do not add a `sideEffects` declaration to `package.json`
  that would let the bundler drop them.
- Load images with `<Img>` (or preload a CSS background through a hidden
  `<Img>`) so the render waits for them.
- Hebrew layout: set `direction: rtl` on the container, not on the words.
- Run `npm run lint` (ESLint and TypeScript) before committing.

## Upgrading Remotion

4.0.549 was tried on 2026-12-08 and rolled back: its bundler panics on this
project ("should have module id"). Before upgrading, run
`npx remotion upgrade`, then `npx remotion bundle` and confirm the bundle
contains `Rubik-latin-variable`, and compare stills of every composition
with the previous version before committing.

## Material

Narration, scripts and footage belong to the team. Transcription runs
locally (`npm run transcribe`); do not send audio or scripts to outside
services.
