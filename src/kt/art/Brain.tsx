import React from "react";
import { C } from "../theme";

/**
 * Stylised left hemisphere, lateral and medial views, front to the left.
 * Region positions are schematic (they follow standard anatomy loosely);
 * every scene that uses them carries the "schematic" note.
 *
 * Local box: 1000 × 700. Place with <Brain x y s>.
 */

export const LATERAL_OUTLINE =
  "M 92 372 C 62 262 122 150 244 100 C 344 58 472 42 584 56 C 704 72 806 124 864 204 C 914 266 930 334 908 398 C 892 444 852 470 802 480 C 764 486 726 480 694 470 C 652 498 600 520 540 520 C 452 522 364 506 304 472 C 262 448 246 414 262 388 C 222 398 156 412 116 402 C 96 396 90 384 92 372 Z";

const SYLVIAN = "M 268 386 C 350 362 470 340 560 318 C 600 308 630 290 652 262";
const CENTRAL = "M 566 58 C 548 120 520 190 500 250 C 492 280 482 305 470 328";
const CEREBELLUM =
  "M 700 472 C 720 466 790 470 840 482 C 890 494 905 530 880 560 C 850 594 780 600 730 585 C 690 572 672 540 680 505 C 684 488 690 478 700 472 Z";
const STEM = "M 630 500 C 640 540 646 580 640 650 L 600 650 C 598 590 594 540 582 508 Z";
const GYRI = [
  "M 160 220 C 200 200 240 210 270 190",
  "M 140 300 C 190 290 230 300 260 280",
  "M 300 140 C 330 170 360 160 390 180",
  "M 330 250 C 370 230 400 250 440 230",
  "M 640 120 C 660 160 700 160 720 190",
  "M 620 220 C 660 210 700 230 740 220",
  "M 760 280 C 790 300 820 290 850 310",
  "M 380 440 C 430 430 480 445 540 430",
  "M 560 470 C 610 460 650 470 690 455",
  "M 720 360 C 760 380 800 360 840 380",
];

export const MEDIAL_OUTLINE = LATERAL_OUTLINE;
const CALLOSUM =
  "M 300 330 C 340 270 460 250 560 262 C 640 272 690 300 700 340 C 690 360 660 350 640 335 C 600 305 480 300 380 322 C 350 330 330 350 312 352 C 298 350 296 340 300 330 Z";
const CINGULATE = "M 250 300 C 300 220 450 196 580 210 C 680 222 750 270 760 340";
const PARIETO_OCCIPITAL = "M 760 170 C 770 230 760 290 740 340";
const CALCARINE = "M 740 360 C 790 360 850 370 900 380";

export type RegionKey =
  | "visual"
  | "ventralVisual"
  | "auditory"
  | "motorHand"
  | "motorMouth"
  | "somato"
  | "sfg"
  | "ifg"
  | "atl"
  | "ipl"
  | "tpj"
  | "insula"
  | "mtg"
  | "cerebellum"
  | "lpfc"
  | "ofc"
  // medial
  | "mpfc"
  | "acc"
  | "pcc"
  | "precuneus"
  | "sma"
  | "cuneus";

export type View = "lateral" | "medial";

type Reg = { x: number; y: number; rx: number; ry: number; rot?: number; view: View; deep?: boolean; he: string; en: string };

export const REGIONS: Record<RegionKey, Reg> = {
  visual: { x: 848, y: 352, rx: 62, ry: 78, view: "lateral", he: "קליפת הראייה", en: "Occipital / visual cortex" },
  ventralVisual: { x: 700, y: 492, rx: 92, ry: 26, rot: -6, view: "lateral", deep: true, he: "פוזיפורמי ולינגואלי", en: "Fusiform & lingual gyrus" },
  auditory: { x: 470, y: 382, rx: 70, ry: 26, rot: -10, view: "lateral", he: "קליפת השמיעה", en: "Superior temporal gyrus" },
  motorHand: { x: 520, y: 160, rx: 34, ry: 56, rot: 18, view: "lateral", he: "קליפה מוטורית – יד", en: "Precentral gyrus (hand)" },
  motorMouth: { x: 474, y: 282, rx: 28, ry: 36, rot: 18, view: "lateral", he: "קליפה מוטורית – פה ופנים", en: "Precentral gyrus (face / lips)" },
  somato: { x: 596, y: 170, rx: 32, ry: 64, rot: 20, view: "lateral", he: "קליפה סומטוסנסורית", en: "Postcentral gyrus" },
  sfg: { x: 330, y: 120, rx: 74, ry: 38, rot: -14, view: "lateral", he: "פיתול מצחי עליון", en: "Superior frontal gyrus" },
  ifg: { x: 236, y: 322, rx: 56, ry: 36, view: "lateral", he: "פיתול מצחי תחתון", en: "Inferior frontal gyrus (IFG)" },
  atl: { x: 318, y: 448, rx: 62, ry: 34, rot: 10, view: "lateral", he: "האונה הרקתית הקדמית", en: "Anterior temporal lobe (ATL)" },
  ipl: { x: 700, y: 228, rx: 58, ry: 44, view: "lateral", he: "האונה הקודקודית התחתונה", en: "Inferior parietal lobule" },
  tpj: { x: 680, y: 318, rx: 48, ry: 38, view: "lateral", he: "צומת רקתי-קודקודי", en: "Temporo-parietal junction (TPJ)" },
  insula: { x: 400, y: 336, rx: 64, ry: 30, rot: -8, view: "lateral", deep: true, he: "אינסולה", en: "Insula" },
  mtg: { x: 540, y: 448, rx: 80, ry: 26, rot: -6, view: "lateral", he: "פיתול רקתי אמצעי", en: "Middle temporal gyrus" },
  cerebellum: { x: 790, y: 534, rx: 82, ry: 44, view: "lateral", he: "המוח הקטן", en: "Cerebellum" },
  lpfc: { x: 190, y: 230, rx: 62, ry: 50, view: "lateral", he: "קליפת מצח צידית", en: "Lateral prefrontal cortex" },
  ofc: { x: 170, y: 392, rx: 60, ry: 22, view: "medial", he: "קליפה אורביטו-פרונטלית", en: "Orbitofrontal cortex" },
  mpfc: { x: 176, y: 270, rx: 58, ry: 70, view: "medial", he: "קליפת מצח מדיאלית", en: "Medial prefrontal cortex" },
  acc: { x: 300, y: 262, rx: 54, ry: 30, rot: -25, view: "medial", he: "קליפה סינגולרית קדמית", en: "Anterior cingulate" },
  pcc: { x: 620, y: 238, rx: 52, ry: 30, rot: 12, view: "medial", he: "קליפה סינגולרית אחורית", en: "Posterior cingulate" },
  precuneus: { x: 704, y: 172, rx: 50, ry: 52, view: "medial", he: "פרקוניאוס", en: "Precuneus" },
  sma: { x: 470, y: 92, rx: 56, ry: 30, view: "medial", he: "האזור המוטורי המשלים", en: "Supplementary motor area" },
  cuneus: { x: 836, y: 320, rx: 50, ry: 56, view: "medial", he: "קליפת הראייה (מדיאלית)", en: "Visual cortex (medial)" },
};

export type Act = { r: RegionKey; color: string; a: number; ring?: boolean; scale?: number };

/** A soft blob built from stacked translucent ellipses (no blur filter). */
export const Glow: React.FC<{ x: number; y: number; rx: number; ry: number; rot?: number; color: string; a: number; deep?: boolean; ring?: boolean }> = ({
  x,
  y,
  rx,
  ry,
  rot = 0,
  color,
  a,
  deep,
  ring,
}) => {
  if (a <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={Math.min(1, a)}>
      {ring ? (
        <ellipse rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={5} strokeDasharray="10 7" />
      ) : (
        <>
          <ellipse rx={rx * 1.35} ry={ry * 1.35} fill={color} opacity={0.16} />
          <ellipse rx={rx * 1.12} ry={ry * 1.12} fill={color} opacity={0.28} />
          <ellipse rx={rx} ry={ry} fill={color} opacity={deep ? 0.55 : 0.85} strokeDasharray={deep ? "8 6" : undefined} stroke={deep ? "#fff" : "none"} strokeWidth={deep ? 2 : 0} />
          <ellipse rx={rx * 0.45} ry={ry * 0.45} fill="#fff" opacity={0.22} />
        </>
      )}
    </g>
  );
};

export const Brain: React.FC<{
  x: number;
  y: number;
  s?: number;
  view?: View;
  acts?: Act[];
  opacity?: number;
  base?: string;
  labels?: { r: RegionKey; a: number; side?: "up" | "down" }[];
  dim?: number;
}> = ({ x, y, s = 0.5, view = "lateral", acts = [], opacity = 1, base = C.brain, dim = 0 }) => {
  if (opacity <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-500 -330)`} opacity={opacity}>
      <path d={STEM} fill={shadeBase(base, -0.25)} />
      <path d={CEREBELLUM} fill={shadeBase(base, -0.1)} stroke={C.brainLine} strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${700 + i * 8} ${500 + i * 18} C ${760} ${500 + i * 20} ${830} ${505 + i * 20} ${880} ${520 + i * 16}`} stroke={C.brainLine} strokeWidth={2.5} fill="none" opacity={0.6} />
      ))}
      <path d={LATERAL_OUTLINE} fill={base} stroke={C.brainLine} strokeWidth={4} />
      {view === "lateral" ? (
        <g stroke={C.brainLine} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d={SYLVIAN} strokeWidth={6} />
          <path d={CENTRAL} strokeWidth={5} />
          {GYRI.map((d, i) => (
            <path key={i} d={d} opacity={0.65} strokeWidth={3} />
          ))}
        </g>
      ) : (
        <g stroke={C.brainLine} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d={CALLOSUM} fill={shadeBase(base, 0.12)} />
          <path d={CINGULATE} opacity={0.8} />
          <path d={PARIETO_OCCIPITAL} />
          <path d={CALCARINE} />
        </g>
      )}
      {dim > 0 && <path d={LATERAL_OUTLINE} fill={C.bgDeep} opacity={dim} />}
      {acts.map((act, i) => {
        const R = REGIONS[act.r];
        if (R.view !== view) return null;
        const k = act.scale ?? 1;
        return <Glow key={i} x={R.x} y={R.y} rx={R.rx * k} ry={R.ry * k} rot={R.rot} color={act.color} a={act.a} deep={R.deep} ring={act.ring} />;
      })}
    </g>
  );
};

const shadeBase = (hex: string, amt: number): string => {
  const p = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return `#${((1 << 24) + (f((p >> 16) & 255) << 16) + (f((p >> 8) & 255) << 8) + f(p & 255)).toString(16).slice(1)}`;
};

/** Screen position of a region's centre for a brain placed at (x, y, s). */
export const regionAt = (r: RegionKey, x: number, y: number, s: number): { x: number; y: number } => {
  const R = REGIONS[r];
  return { x: x + (R.x - 500) * s, y: y + (R.y - 330) * s };
};
