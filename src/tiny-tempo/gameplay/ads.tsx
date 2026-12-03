import React from "react";
import type { CameraKey } from "./GameScreen";
import { endless, finale10, level1, level68 } from "./footage";
import { GameplayAd, type GameplayAdSpec } from "./GameplayAd";
import { PORTRAIT, sec } from "./layout";
import { EGO_WORDS, RHYTHM_TEST_WORDS } from "./narration";

/*
 * Every `from` below is a moment in a capture of the real game, played by a
 * script on a virtual clock (tools/tiny-tempo-capture). The footage notes name
 * what is on screen at that moment, so a cut can be checked against the clip's
 * timeline JSON without opening the video.
 */

/** Pushed in on the turn block, so the verdict words and sockets read on a phone. */
const ON_BLOCK = (zoom: number, t = 0): CameraKey => ({
  t,
  zoom,
  x: 0.5,
  y: 0.72,
});
const WIDE = (t: number): CameraKey => ({ t, zoom: 1, x: 0.5, y: 0.5 });

/**
 * "This game tests how good your sense of rhythm actually is." The survival
 * cut: a hard level as the hook, the first level for "simple", Endless Mode
 * for "survive", the levels getting harder, a run ending, and the time it
 * lasted.
 */
export const RHYTHM_TEST: GameplayAdSpec = {
  narration: "tiny-tempo/gameplay/narration-rhythm-test.mp3",
  words: RHYTHM_TEST_WORDS,
  // Runs without captions; the grouping below is kept so they can come back.
  captions: false,
  captionSizes: [
    3, 6, 2, 4, 4, 8, 2, 5, 4, 3, 2, 1, 6, 4, 2, 3, 3, 5, 7, 4, 4, 4, 7,
  ],
  emphasis: [
    "rhythm",
    "simple",
    "beat",
    "survive",
    "easy",
    "challenging",
    "timing",
    "reflexes",
    "concentration",
    "lose",
    "further",
    "tiny",
    "tempo",
    "free",
  ],
  end: 33,
  shots: [
    // Level 68 at 136 BPM: eight responses, all Perfect, then Flawless.
    {
      clip: level68,
      at: 0,
      from: 54.0,
      camera: [ON_BLOCK(1.22), ON_BLOCK(1.22, 2.2), WIDE(3.4)],
    },
    // Level 1's demonstration: "Top row: the game's turn. Watch."
    { clip: level1, at: 4.05, from: 8.3, flash: true },
    // "Go!" and the first Perfect.
    { clip: level1, at: 5.1, from: 9.9 },
    // Endless Mode, three Groove Lives in the header, first act.
    {
      clip: endless,
      at: 6.05,
      from: 7.35,
      camera: [WIDE(0), { t: 2.4, zoom: 1.06, x: 0.5, y: 0.4 }],
    },
    // Level 1's third task, answered Perfect.
    { clip: level1, at: 8.42, from: 21.0 },
    // The road at level 68: the camera climbs it.
    {
      clip: level68,
      at: 11.32,
      from: 0.6,
      flash: true,
      level: 0.7,
      camera: [
        { t: 0, zoom: 1.3, x: 0.5, y: 0.85 },
        { t: 1.13, zoom: 1.3, x: 0.5, y: 0.25 },
      ],
    },
    // Level 68's eight-beat phrase at 128 BPM, demonstration into response.
    {
      clip: level68,
      at: 12.45,
      from: 27.2,
      camera: [WIDE(0), ON_BLOCK(1.14, 2.6)],
    },
    // Endless: "Pop, pop... perfect.", then the next act slides in.
    { clip: endless, at: 15.4, from: 11.4 },
    // Level 68 at 140 BPM: Perfect, Good, Extra, Miss.
    { clip: level68, at: 17.6, from: 64.3, camera: [ON_BLOCK(1.3)] },
    // Endless, the paint roller: Good, LATE.
    { clip: endless, at: 19.3, from: 41.75, camera: [ON_BLOCK(1.16)] },
    // Level 68 at 132 BPM, every response Perfect.
    {
      clip: level68,
      at: 20.6,
      from: 38.0,
      camera: [ON_BLOCK(1.16), WIDE(1.6)],
    },
    // Endless: the last life goes, "Out of lives".
    {
      clip: endless,
      at: 22.45,
      from: 50.3,
      flash: true,
      camera: [{ t: 0, zoom: 1.25, x: 0.5, y: 0.3 }],
    },
    // The run's plaque: 0:45.60, seven acts, peak 136 BPM, a new best.
    {
      clip: endless,
      at: 24.05,
      from: 53.25,
      camera: [WIDE(0), { t: 3.3, zoom: 1.16, x: 0.5, y: 0.5 }],
    },
    // The title screen.
    { clip: level1, at: 27.4, from: 0.2, flash: true },
    // Behind the end card: the first area's finale plaque, its music under the close.
    { clip: finale10, at: 29.2, from: 37.0, level: 0.8 },
  ],
  finger: [
    { from: 0, to: 3.7 },
    { from: 5.1, to: 8.3 },
    { from: 9.2, to: 11.15 },
    { from: 13.4, to: 15.3 },
    { from: 17.6, to: 22.3 },
  ],
  endCard: {
    nameAt: 29.0,
    ctaAt: 29.65,
    cta: "Download free",
    line: "How long can you survive?",
  },
};

/** "You think you've got good rhythm?" The first-person cut: cocky, humbled, back for more. */
export const EGO: GameplayAdSpec = {
  narration: "tiny-tempo/gameplay/narration-ego.mp3",
  words: EGO_WORDS,
  // Runs without captions; the grouping below is kept so they can come back.
  captions: false,
  captionSizes: [
    4, 2, 5, 3, 5, 5, 3, 1, 3, 3, 3, 1, 2, 4, 6, 2, 3, 3, 4, 3, 3, 3, 3, 3, 6,
  ],
  emphasis: [
    "rhythm",
    "ego",
    "beat",
    "easy",
    "satisfying",
    "fingers",
    "focus",
    "definitely",
    "no",
    "tiny",
    "tempo",
  ],
  end: 33.5,
  shots: [
    // Level 68 at 132 BPM, five quick Perfects.
    { clip: level68, at: 0, from: 37.95, camera: [ON_BLOCK(1.22)] },
    // Level 68's second task going wrong: Good, Miss, "Needle skip."
    {
      clip: level68,
      at: 1.75,
      from: 20.75,
      camera: [ON_BLOCK(1.12), WIDE(1.0)],
    },
    // Endless: "Out of lives" on "ego".
    {
      clip: endless,
      at: 3.5,
      from: 51.3,
      flash: true,
      camera: [{ t: 0, zoom: 1.25, x: 0.5, y: 0.3 }],
    },
    // Level 1: "Go!" and three Perfects.
    { clip: level1, at: 4.4, from: 9.9, flash: true },
    // Level 1: Flawless.
    { clip: level1, at: 6.35, from: 11.85 },
    // Level 1 cleared, three stars, 100%.
    { clip: level1, at: 7.4, from: 26.2, flash: true },
    // The Grass finale: four Perfects.
    { clip: finale10, at: 8.65, from: 13.2 },
    // The finale's last task: Flawless.
    { clip: finale10, at: 10.85, from: 32.0 },
    // "Area complete", 30 stars, Pavement is open.
    { clip: finale10, at: 11.9, from: 35.55, flash: true },
    // Level 68's eight-beat demonstration at 128 BPM, pushed in on "excuse me?".
    {
      clip: level68,
      at: 12.85,
      from: 25.6,
      flash: true,
      camera: [WIDE(0), WIDE(0.7), ON_BLOCK(1.25, 1.6)],
    },
    // Level 68 at 140 BPM: Good, Extra, Miss, Good, Miss.
    { clip: level68, at: 14.85, from: 64.4, camera: [ON_BLOCK(1.3)] },
    // Level 68's 144 BPM demonstration, a slow push in on "focus".
    {
      clip: level68,
      at: 18.2,
      from: 71.6,
      camera: [WIDE(0), ON_BLOCK(1.3, 1.35)],
    },
    // Level 68 at 136 BPM, every response Perfect.
    {
      clip: level68,
      at: 19.55,
      from: 53.95,
      camera: [ON_BLOCK(1.22), ON_BLOCK(1.22, 1.6), WIDE(3.0)],
    },
    // Level 68 at 148 BPM: Miss, Miss.
    { clip: level68, at: 23.45, from: 79.75, camera: [ON_BLOCK(1.3)] },
    // The result: 67%, "Again?", then Try again and the restart behind the end card.
    {
      clip: level68,
      at: 25.55,
      from: 85.95,
      flash: true,
      camera: [WIDE(0), { t: 2.4, zoom: 1.06, x: 0.5, y: 0.55 }],
    },
  ],
  finger: [
    { from: 0, to: 2.2 },
    { from: 4.4, to: 6.3 },
    { from: 8.7, to: 11.4 },
    { from: 14.85, to: 18.1 },
    { from: 19.55, to: 25.0 },
    { from: 28.15, to: 28.95, x: 0.5, y: 0.9 },
  ],
  // The capture clicked Try again at 89.13 s into the clip.
  presses: [25.55 + (89.13 - 85.95)],
  endCard: {
    nameAt: 29.2,
    ctaAt: 30.05,
    cta: "Play free",
    line: "Think you can do better?",
  },
};

export const RHYTHM_TEST_DURATION = sec(RHYTHM_TEST.end);
export const EGO_DURATION = sec(EGO.end);

export const TinyTempoRhythmTestAd: React.FC = () => (
  <GameplayAd spec={RHYTHM_TEST} />
);
export const TinyTempoEgoAd: React.FC = () => <GameplayAd spec={EGO} />;

export const GAMEPLAY_AD_FORMAT = PORTRAIT;
