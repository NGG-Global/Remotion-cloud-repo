import { Analysis, peakIn } from "../engine";
import { Clip } from "../kit/Apps";
import { C } from "../theme";

/**
 * The edit of a finished episode as it sits on the Premiere timeline: the
 * narration on A1 (drawn from this film's own narration), dialogue and effects
 * on A2, music on A3, pictures on V1, footage on V2, graphics on V3. Seconds
 * on the sequence; the ruler in the screenshot shows 0–8 minutes.
 */
export type Layer = "narration" | "dialogue" | "music" | "images" | "videos" | "graphics";

const SPANS: Record<Layer, [number, number][]> = {
  narration: [[0, 58], [64, 150], [157, 238], [246, 330], [338, 468]],
  dialogue: [
    [20, 34], [52, 61], [88, 104], [130, 141], [176, 190], [222, 236],
    [262, 271], [300, 318], [350, 362], [400, 414], [440, 452],
  ],
  music: [[0, 160], [166, 330], [336, 468]],
  images: [
    [0, 40], [40, 78], [78, 118], [118, 160], [160, 205], [205, 250],
    [250, 292], [292, 340], [340, 385], [385, 430], [430, 468],
  ],
  videos: [[30, 48], [95, 112], [180, 196], [260, 274], [355, 370], [446, 462]],
  graphics: [[12, 20], [64, 72], [140, 148], [214, 222], [312, 320], [420, 428]],
};

const LANE: Record<Layer, string> = {
  narration: "A1",
  dialogue: "A2",
  music: "A3",
  images: "V1",
  videos: "V2",
  graphics: "V3",
};

const COLOR: Record<Layer, string> = {
  narration: C.clipAudio,
  dialogue: "#4f9a7c",
  music: C.clipMusic,
  images: C.clipVideo,
  videos: "#7f9be0",
  graphics: C.clipGraphic,
};

export const episodeClips = (
  d: Analysis,
  on: (layer: Layer, index: number) => number,
  extra: (layer: Layer, index: number) => Partial<Clip> = () => ({}),
): Clip[] => {
  const out: Clip[] = [];
  (Object.keys(SPANS) as Layer[]).forEach((layer) => {
    SPANS[layer].forEach(([a, b], i) => {
      const wave =
        layer === "narration"
          ? (s: number, e: number) => Math.min(1, peakIn(d, s, e) * 1.1)
          : layer === "dialogue"
            ? (s: number) => 0.35 + 0.4 * Math.abs(Math.sin(s * 3.1 + i))
            : layer === "music"
              ? (s: number) => 0.45 + 0.15 * Math.sin(s * 0.7 + i)
              : undefined;
      out.push({ lane: LANE[layer], a, b, color: COLOR[layer], on: on(layer, i), wave, ...extra(layer, i) });
    });
  });
  return out;
};

export const SPAN_OF = SPANS;
