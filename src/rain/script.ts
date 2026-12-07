/**
 * The film, shot by shot.
 *
 * Lyric cards take their time from the first word they hold; band shots are
 * placed by hand in the gaps, on the pulse of the drums where there is room.
 * Rows of a card are separated by `|`.
 */
import { band, caption, finish, lyric } from "./shots";

/** The backbeat: one pulse every 0.953 s from the first bar of the band. */
const pulse = (k: number) => 2.63 + 0.953 * k;

const CENTRE = { x: 250, y: 150, w: 780, h: 420 };
const STEPS = { x: 110, y: 50, w: 1060, h: 620 };

// ── Intro: the band, one player at a time ───────────────────────────────────
band(0, "drums", { pal: "night", wipe: "cut" });
band(pulse(0), "guitar", { pal: "plum", wipe: "circle" });
band(pulse(8), "keys", { pal: "teal", ground: "grid", wipe: "up" });
band(pulse(12), "bass", { pal: "coral", ground: "stripes", wipe: "slash" });
band(pulse(16), "band", { pal: "mustard", wipe: "cut" });

band(pulse(24) - 0.3, "empty", {
  pal: "night",
  ground: "dots",
  wipe: "drip",
  rain: 0.3,
});
caption(
  [
    [
      { text: "I", t: pulse(24), face: "anton", fill: 0, enter: "pop" },
      {
        text: "WISH",
        t: pulse(24.5),
        face: "anton",
        fill: 1,
        enter: "rise",
        idle: "float",
        decor: ["sparkles"],
      },
      { text: "IT", t: pulse(26), face: "anton", fill: 0, enter: "pop" },
      { text: "WOULD", t: pulse(26.5), face: "anton", fill: 0, enter: "pop" },
    ],
    [
      {
        text: "RAIN",
        t: pulse(28),
        face: "bowlby",
        fill: 2,
        enter: "drop",
        idle: "drip",
        decor: ["drops"],
      },
    ],
    [
      {
        text: "DOWN",
        t: pulse(30),
        face: "bagel",
        fill: 3,
        enter: "drop",
        idle: "sink",
        decor: ["splash", "arrows"],
      },
    ],
  ],
  { x: 150, y: 50, w: 980, h: 600 },
);

// ── Verse 1 ─────────────────────────────────────────────────────────────────
lyric("You know I never | meant to see you | again", {
  pal: "cream",
  faces: ["anton", "bagel", "bowlby"],
  fills: [0, 2, 1],
  wipe: "drip",
});
lyric("But I only | passed by | as a friend,", {
  pal: "mustard",
  ground: "stripes",
  faces: ["anton", "bagel", "capra"],
  fills: [0, 2, 1],
  enter: "rise",
  wipe: "slash",
});
lyric("yeah", {
  pal: "pink",
  ground: "rays",
  layout: "solo",
  faces: ["bowlby"],
  box: CENTRE,
  wipe: "circle",
});
band(43.15, "guitar", { pal: "plum", wipe: "circle" });
lyric("All this time | I stayed | out of sight", {
  pal: "sky",
  faces: ["anton", "bagel", "bowlby"],
  fills: [0, 1, 2],
  wipe: "up",
});
lyric("I started | wonderin' | why", {
  pal: "plum",
  faces: ["anton", "capra", "bowlby"],
  fills: [0, 2, 1],
  enter: "rise",
  wipe: "slash",
});
band(56.5, "keys", { pal: "teal", ground: "grid", wipe: "up" });
band(pulse(59), "drums", { pal: "coral", wipe: "cut" });

// ── Chorus 1: it starts to rain ─────────────────────────────────────────────
lyric("Now I,", {
  pal: "night",
  faces: ["bowlby"],
  fills: [1],
  box: CENTRE,
  rain: 0.15,
  wipe: "circle",
});
lyric("ooh, now I | wish it would | rain down,", {
  pal: "storm",
  faces: ["capra", "anton", "bowlby"],
  fills: [3, 0, 2],
  rain: 0.35,
  wipe: "drip",
});
lyric("down | on | me", {
  pal: "storm",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.35,
});
lyric("Ooh, yes, | I wish it would | rain, rain | down on me now", {
  pal: "plum",
  faces: ["shrik", "anton", "bowlby", "bagel"],
  fills: [1, 0, 2, 0],
  rain: 0.4,
  wipe: "drip",
});
lyric("Ooh, yes, I wish | it would | rain down,", {
  pal: "teal",
  faces: ["anton", "bagel", "bowlby"],
  fills: [0, 1, 2],
  rain: 0.4,
  wipe: "slash",
});
lyric("down | on | me", {
  pal: "teal",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.4,
});
lyric("Ooh, yes, | I wish | it would rain | on me", {
  pal: "storm",
  faces: ["capra", "bowlby", "anton", "bagel"],
  fills: [3, 1, 0, 0],
  rain: 0.5,
  wipe: "drip",
});

// ── Verse 2 ─────────────────────────────────────────────────────────────────
lyric("You said | you didn't need me | in your life", {
  pal: "coral",
  ground: "stripes",
  faces: ["bowlby", "anton", "capra"],
  fills: [1, 0, 2],
  wipe: "up",
});
lyric("Oh, | I guess | you were | right,", {
  pal: "sky",
  faces: ["shrik", "anton", "anton", "bowlby"],
  fills: [2, 0, 0, 1],
  wipe: "slash",
});
band(102.3, "bass", { pal: "mustard", ground: "stripes", wipe: "circle" });
lyric("yeah", {
  pal: "pink",
  ground: "rays",
  layout: "solo",
  faces: ["bowlby"],
  box: CENTRE,
  wipe: "circle",
});
band(106.6, "keys", { pal: "teal", ground: "grid", wipe: "up" });
lyric("Ooh, I never meant | to cause you | no pain", {
  pal: "night",
  faces: ["anton", "bagel", "bowlby"],
  fills: [0, 1, 3],
  wipe: "drip",
});
lyric("But it looks | like I did it | again,", {
  pal: "mustard",
  ground: "stripes",
  faces: ["anton", "bagel", "shrik"],
  fills: [0, 2, 1],
  enter: "rise",
  wipe: "slash",
});
lyric("yeah", {
  pal: "coral",
  ground: "rays",
  layout: "solo",
  faces: ["bowlby"],
  box: CENTRE,
  wipe: "circle",
});
band(118.3, "guitar", { pal: "plum", wipe: "circle" });

// ── Chorus 2: it rains harder ───────────────────────────────────────────────
lyric("Now I,", {
  pal: "storm",
  faces: ["bowlby"],
  fills: [1],
  box: CENTRE,
  rain: 0.3,
  wipe: "circle",
});
lyric("now I know | I wish it would | rain down,", {
  pal: "night",
  faces: ["anton", "capra", "bowlby"],
  fills: [0, 1, 2],
  rain: 0.55,
  wipe: "drip",
});
lyric("down | on | me", {
  pal: "night",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.55,
});
lyric("Ooh, yes, I wish | it would rain, | rain down | on me now", {
  pal: "teal",
  faces: ["shrik", "anton", "bowlby", "bagel"],
  fills: [1, 0, 2, 0],
  rain: 0.55,
  wipe: "slash",
});
lyric("Ooh, girl, | I wish it would | rain down,", {
  pal: "pink",
  faces: ["shrik", "anton", "bowlby"],
  fills: [1, 0, 3],
  rain: 0.55,
  wipe: "drip",
});
lyric("down | on | me", {
  pal: "pink",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.55,
});
lyric("Ooh, yes, I wish | it would | rain | on me", {
  pal: "storm",
  faces: ["anton", "bagel", "bowlby", "capra"],
  fills: [0, 0, 2, 3],
  rain: 0.6,
  wipe: "drip",
});

// ── Bridge ──────────────────────────────────────────────────────────────────
band(154.9, "drums", { pal: "mustard", wipe: "cut" });
lyric("Though your | hurt | is gone,", {
  pal: "plum",
  faces: ["anton", "bowlby", "capra"],
  fills: [0, 2, 3],
  wipe: "slash",
});
lyric("mine's | hanging on, | inside", {
  pal: "sky",
  faces: ["bagel", "bowlby", "anton"],
  fills: [0, 1, 2],
  wipe: "up",
  box: { x: 110, y: 110, w: 1060, h: 540 },
});
lyric("And I | know,", {
  pal: "coral",
  faces: ["anton", "bowlby"],
  fills: [0, 1],
  box: CENTRE,
  wipe: "slash",
});
lyric("well, it's | eating me | through,", {
  pal: "mustard",
  ground: "stripes",
  faces: ["anton", "bagel", "bowlby"],
  fills: [0, 1, 2],
});
lyric("it's eating | me through", {
  pal: "pink",
  ground: "stripes",
  faces: ["bagel", "bowlby"],
  fills: [0, 1],
});
lyric("Every | night | and day", {
  pal: "night",
  faces: ["anton", "bowlby", "capra"],
  fills: [0, 2, 1],
  wipe: "slash",
});
lyric("I'm just | waiting | on your | sign", {
  pal: "teal",
  faces: ["anton", "bagel", "anton", "bowlby"],
  fills: [0, 1, 0, 3],
  wipe: "up",
  box: { x: 150, y: 50, w: 980, h: 520 },
});
lyric("'Cause | I know, | I know", {
  pal: "coral",
  ground: "rays",
  faces: ["shrik", "bowlby", "bowlby"],
  fills: [1, 0, 2],
  wipe: "drip",
});
lyric("I never meant | to cause you | no pain", {
  pal: "plum",
  faces: ["bagel", "anton", "bowlby"],
  fills: [0, 1, 3],
});
lyric("And I | realize | I let you | down,", {
  pal: "sky",
  faces: ["anton", "capra", "anton", "bowlby"],
  fills: [0, 1, 0, 2],
  wipe: "slash",
});
lyric("oh | yeah", {
  pal: "pink",
  ground: "rays",
  faces: ["shrik", "bowlby"],
  fills: [0, 1],
  box: CENTRE,
  wipe: "circle",
});
lyric("But I know | in my heart | of hearts", {
  pal: "mustard",
  faces: ["anton", "bowlby", "capra"],
  fills: [0, 2, 1],
  fx: { heart: { fill: 1 }, hearts: { fill: 1 } },
  wipe: "up",
});
lyric("I know I'm never | gonna hold you | again,", {
  pal: "night",
  faces: ["anton", "bagel", "shrik"],
  fills: [0, 1, 3],
  wipe: "drip",
});
lyric("no", {
  pal: "coral",
  ground: "rays",
  layout: "solo",
  faces: ["bowlby"],
  box: CENTRE,
});
band(210.6, "drums", { pal: "mustard", wipe: "circle" });

// ── Chorus 3: the choir, and a downpour ─────────────────────────────────────
lyric("Now I,", {
  pal: "storm",
  faces: ["bowlby"],
  fills: [1],
  box: CENTRE,
  rain: 0.5,
  wipe: "circle",
});
lyric("now I know I | wish it would | rain down,", {
  pal: "night",
  faces: ["bagel", "anton", "bowlby"],
  fills: [0, 1, 2],
  rain: 0.8,
  wipe: "drip",
});
lyric("down | on | me", {
  pal: "night",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.8,
});
lyric("Ooh, you know | I wish it would | rain, rain | down on me now", {
  pal: "plum",
  faces: ["shrik", "anton", "bowlby", "bagel"],
  fills: [1, 0, 2, 0],
  rain: 0.8,
  wipe: "drip",
});
lyric("Ooh, yes, | I wish it would | rain down,", {
  pal: "teal",
  faces: ["capra", "anton", "bowlby"],
  fills: [1, 0, 2],
  rain: 0.8,
  wipe: "slash",
});
lyric("down | on | me", {
  pal: "teal",
  layout: "stairs",
  faces: ["bagel"],
  fills: [1, 0, 3],
  box: STEPS,
  rain: 0.8,
});
lyric("Yes, you know | I wish it would | rain down,", {
  pal: "storm",
  faces: ["shrik", "anton", "bowlby"],
  fills: [1, 0, 2],
  rain: 0.9,
  wipe: "drip",
});
lyric("rain down | over me", {
  pal: "night",
  faces: ["bowlby", "bagel"],
  fills: [2, 0],
  rain: 0.9,
  wipe: "slash",
});

// ── Outro: let it rain ──────────────────────────────────────────────────────
band(248.3, "choir", { pal: "night", ground: "bars", wipe: "up", rain: 0.9 });
lyric("just | rain down | over me", {
  pal: "plum",
  faces: ["shrik", "bowlby", "bagel"],
  fills: [1, 2, 0],
  rain: 1,
  wipe: "drip",
});
band(257.0, "drums", { pal: "storm", wipe: "circle", rain: 0.9 });
lyric("Just let it | rain down,", {
  pal: "night",
  faces: ["anton", "bowlby"],
  fills: [0, 2],
  rain: 1,
  wipe: "drip",
});
lyric("let it | rain down", {
  pal: "teal",
  faces: ["anton", "bowlby"],
  fills: [1, 2],
  rain: 1,
  wipe: "slash",
});
lyric("Let it | rain down,", {
  pal: "pink",
  faces: ["bagel", "bowlby"],
  fills: [0, 3],
  rain: 1,
  wipe: "up",
});
lyric("oh | yeah", {
  pal: "mustard",
  ground: "rays",
  faces: ["shrik", "bowlby"],
  fills: [0, 1],
  box: CENTRE,
  rain: 0.8,
  wipe: "circle",
});
lyric("Let | it | rain | down", {
  pal: "storm",
  layout: "stairs",
  faces: ["bowlby"],
  fills: [0, 0, 2, 1],
  box: STEPS,
  rain: 1,
});
lyric("(Rain) | rain down | over me", {
  pal: "night",
  faces: ["shrik", "bowlby", "bagel"],
  fills: [1, 2, 0],
  rain: 1,
  wipe: "drip",
});
band(288.0, "choir", { pal: "plum", ground: "bars", wipe: "up", rain: 1 });
lyric("Just let it | rain down,", {
  pal: "teal",
  faces: ["anton", "bowlby"],
  fills: [0, 2],
  rain: 1,
  wipe: "slash",
});
lyric("just let it | rain down", {
  pal: "storm",
  faces: ["capra", "bowlby"],
  fills: [1, 2],
  rain: 1,
  wipe: "drip",
});
lyric("Let it | rain | down", {
  pal: "night",
  faces: ["anton", "bowlby", "bagel"],
  fills: [0, 2, 1],
  rain: 1,
  wipe: "up",
});
lyric("Just | let it | rain", {
  pal: "plum",
  faces: ["shrik", "anton", "bowlby"],
  fills: [1, 0, 2],
  rain: 1,
  wipe: "drip",
});

// ── The last bars ───────────────────────────────────────────────────────────
band(309.6, "choir", { pal: "night", ground: "bars", wipe: "up", rain: 0.8 });
band(313.4, "duo", { pal: "teal", ground: "grid", wipe: "slash", rain: 0.5 });
band(316.9, "bow", { pal: "plum", wipe: "circle", rain: 0.25 });

export const SHOTS = finish();
