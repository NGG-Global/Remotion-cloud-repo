import React from "react";

/**
 * Line icons on a 100-unit grid. Every path carries pathLength=1 so `draw`
 * strokes any of them on with one dash offset, whatever its geometry.
 */
const ICONS = {
  doc: [
    "M28 12 H62 L76 26 V88 H28 Z",
    "M62 12 V26 H76",
    "M37 40 H67",
    "M37 51 H67",
    "M37 62 H67",
    "M37 73 H55",
  ],
  script: [
    "M26 12 H74 V88 H26 Z",
    "M35 27 H49",
    "M44 37 H66",
    "M44 46 H63",
    "M35 59 H49",
    "M44 69 H66",
    "M44 78 H58",
  ],
  mic: [
    "M40 14 H60 A10 10 0 0 1 70 24 V46 A10 10 0 0 1 60 56 H40 A10 10 0 0 1 30 46 V24 A10 10 0 0 1 40 14 Z",
    "M30 28 H40 M30 38 H40 M60 28 H70 M60 38 H70",
    "M22 42 V48 A28 26 0 0 0 78 48 V42",
    "M50 74 V88",
    "M36 88 H64",
  ],
  voice: [
    "M50 10 L84 30 V70 L50 90 L16 70 V30 Z",
    "M28 50 H34 L38 38 L44 64 L50 30 L56 70 L62 42 L66 56 L70 50 H74",
  ],
  sound: [
    "M16 40 H30 L50 24 V76 L30 60 H16 Z",
    "M62 38 A16 16 0 0 1 62 62",
    "M70 28 A30 30 0 0 1 70 72",
    "M78 18 A44 44 0 0 1 78 82",
  ],
  edit: [
    "M12 22 H88 V80 H12 Z",
    "M20 34 H54 M58 34 H80",
    "M20 48 H40 M44 48 H72",
    "M20 62 H66",
    "M48 16 V88",
  ],
  radio: [
    "M34 30 H66 A6 6 0 0 1 72 36 V84 A6 6 0 0 1 66 90 H34 A6 6 0 0 1 28 84 V36 A6 6 0 0 1 34 30 Z",
    "M38 30 V10",
    "M38 42 H62 V58 H38 Z",
    "M40 68 H60 M40 75 H60 M40 82 H60",
  ],
  cctv: [
    "M14 30 L66 22 L72 46 L20 54 Z",
    "M72 30 L86 28 L88 40 L74 42",
    "M42 52 L46 66 H62",
    "M62 58 V74",
    "M56 74 H68",
  ],
  horn: [
    "M18 42 H30 V58 H18 Z",
    "M30 44 L76 22 V78 L30 56",
    "M84 36 Q90 50 84 64",
  ],
  steps: [
    "M30 24 C22 24 20 38 22 46 C24 54 34 54 36 46 C38 38 38 24 30 24 Z",
    "M24 56 C24 62 34 62 34 56",
    "M66 42 C58 42 56 56 58 64 C60 72 70 72 72 64 C74 56 74 42 66 42 Z",
    "M60 74 C60 80 70 80 70 74",
  ],
  breath: [
    "M14 38 H58 A10 10 0 1 0 48 28",
    "M14 52 H76 A10 10 0 1 1 66 62",
    "M22 66 H44",
  ],
  code: ["M38 22 L20 50 L38 78", "M62 22 L80 50 L62 78", "M54 18 L46 82"],
  lines: ["M18 24 H82", "M18 40 H82", "M18 56 H82", "M18 72 H58"],
  podium: [
    "M30 46 H70 L64 88 H36 Z",
    "M24 40 H76 V46 H24 Z",
    "M50 40 V30",
    "M44 30 H56",
  ],
  seats: [
    "M14 58 H38 V74 H14 Z",
    "M14 48 V74",
    "M42 58 H66 V74 H42 Z",
    "M42 48 V74",
    "M70 58 H94 V74 H70 Z",
    "M70 48 V74",
  ],
  check: ["M22 52 L42 72 L80 30"],
  rewind: ["M50 30 L26 50 L50 70 Z", "M78 30 L54 50 L78 70 Z"],
  ear: [
    "M36 62 C30 52 30 24 52 20 C70 17 80 32 74 48 C70 58 60 58 60 68 C60 80 46 84 40 76",
    "M46 42 C46 32 62 30 62 42 C62 50 54 50 54 56",
  ],
  warn: ["M50 16 L88 82 H12 Z", "M50 40 V60", "M50 70 V72"],
  hum: ["M12 50 C20 30 28 30 36 50 C44 70 52 70 60 50 C68 30 76 30 84 50"],
  alarm: [
    "M30 70 V50 A20 20 0 0 1 70 50 V70",
    "M24 70 H76 V78 H24 Z",
    "M50 14 V22 M22 26 L28 32 M78 26 L72 32",
  ],
  rack: [
    "M24 14 H76 V86 H24 Z",
    "M32 26 H68 M32 40 H68 M32 54 H68 M32 68 H68",
    "M62 26 V26.5 M62 40 V40.5 M62 54 V54.5",
  ],
} as const;

export type IconName = keyof typeof ICONS;

export const Icon: React.FC<{
  readonly name: IconName;
  readonly size: number;
  readonly color: string;
  readonly draw?: number;
  readonly stroke?: number;
  readonly style?: React.CSSProperties;
}> = ({ name, size, color, draw = 1, stroke = 4, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", ...style }}>
    {ICONS[name].map((d, i) => (
      <path
        key={i}
        d={d}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - Math.max(0, Math.min(1, draw))}
      />
    ))}
  </svg>
);
