# Tiny Tempo gameplay capture

Records real Tiny Tempo gameplay for the portrait gameplay ads
(`TinyTempoGameplayRhythmTest`, `TinyTempoGameplayEgo`). The game runs in
headless Chromium on a **virtual clock**: every frame is stepped and captured
in turn, the taps are scripted against the game's own beat grid, and the game's
audio is rendered offline. Nothing is screen-recorded in real time, so a slow
machine cannot drop a frame or put a tap off the beat.

The footage is the real game — its scenes, judge, scoring and sound — driven by
a script instead of a thumb. The ads say so implicitly by showing a finger; the
taps that finger makes are the capture's own tap log, so it lands on the frame
the game judged.

## What you need

- The Tiny Tempo repository, with its dev server running (`npm run dev`, port
  5173). The capture reads `window.__PHASER_GAME__`, which only a development
  build exposes.
- Playwright with Chromium. In a Claude Code cloud session both are
  pre-installed; run the driver with `NODE_PATH=$(npm root -g)`.
- `ffmpeg` on `PATH`.

## Capturing a clip

```bash
NODE_PATH=$(npm root -g) node tools/tiny-tempo-capture/driver.cjs \
  tools/tiny-tempo-capture/scenarios/c1-level1.cjs /path/to/capture/c1
```

A capture directory holds `video.mp4` (the frames, silent), `session.wav` (the
game's mix for the whole session) and `frames.json` (the virtual clock, the
audio offset, every tap and every frame's game state). `--probe` runs the
scenario without recording, for checking where it goes.

Then turn the capture into a clip the compositions can read:

```bash
node tools/tiny-tempo-capture/export-footage.mjs /path/to/capture/c1 level1
node tools/tiny-tempo-capture/footage-index.mjs
```

`export-footage.mjs` muxes the frames with the matching slice of the audio,
normalises it to −21 LUFS (two-pass `loudnorm`), and writes
`public/tiny-tempo/gameplay/footage/<id>.mp4` plus
`src/tiny-tempo/gameplay/footage/<id>.json` — the clip's taps and a timeline of
scene, phase, task and tempo changes, in clip seconds. `footage-index.mjs`
regenerates `src/tiny-tempo/gameplay/footage.ts` from those files. The shot lists
in `src/tiny-tempo/gameplay/ads.tsx` refer to clip seconds, so a re-captured clip
needs its cuts checked against the new timeline.

## The four scenarios used by the ads

| Scenario          | Clip id    | What it plays                                                                                                              |
| ----------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `c1-level1.cjs`   | `level1`   | A fresh save: title screen, the map, level 1 played Perfect throughout, the cleared plaque.                                |
| `c2-finale10.cjs` | `finale10` | Levels 1–9 cleared: the Grass area finale, played Perfect, "Area complete".                                                |
| `c3-level68.cjs`  | `level68`  | Levels 1–67 cleared: level 68 (DJ scratch, 120→148 BPM), clean early tasks, rough late ones, the failed plaque, Try again. |
| `c4-endless.cjs`  | `endless`  | Levels 1–100 cleared: Endless Mode from the title screen, clean opening acts, then lives lost until "Out of lives".        |

`common.cjs` seeds the save through Tiny Tempo's own storage keys
(`small-acts.progress.v1`, `small-acts.teach.v1`, `small-acts.tutorial.v1`) and
marks every first-visit hint as seen, so no overlay interrupts a take. Those keys
belong to the game; if it changes its storage format, the seed needs updating to
match `src/game/progress.ts` there.

## How the clock works

`browser/shim.js` is injected before the game loads. It replaces
`performance.now`, `Date.now`, event `timeStamp`, `requestAnimationFrame`, the
timers and the `AudioContext` with versions driven by one virtual time. The
audio context is an `OfflineAudioContext` underneath, so every sound the game
schedules is rendered into `session.wav` at the sample it was scheduled for.
Between captured stretches (`free(ms)`, `waitFor`) the clock runs freely, capped
at 250 ms per real step.

`browser/planner.js` exposes the game's round plan, so a scenario's `policy`
decides each tap as an offset in milliseconds from its target (`null` skips it).
That is how the clean and the rough tasks are scripted.

Coordinates passed to `click` are CSS pixels of the 720×1280 viewport. The game
reports positions in its own units, which are 1.5× those at this device scale;
divide by 1.5 before clicking a position read from the game.

## Limits worth knowing

- The capture is deterministic only as far as the game is: a change in Tiny
  Tempo's level derivation, act rotation or timing moves what a scenario plays.
- Haptics, the Android back button, ads, billing and Play Games are not
  exercised; the browser build stubs them.
- The footage shows the game at 1080×1920. Anything the ad overlays (captions,
  the finger, the end card) is drawn by Remotion, not by the game.
