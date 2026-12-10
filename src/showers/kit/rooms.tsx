import React from "react";
import { darken, lighten, lit, mix, type Light } from "../../gacy/engine/color";
import { hash, noise } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";

/**
 * Interiors outside the classroom: the narrator's desk, the bar, the
 * hospital, the school corridor, the kids' rooms, and the concrete room
 * behind the red door. Elevations at 200 units per metre, floor y = 0.
 */

/** A plain wall and floor, for sets that bring their own dressing. */
export const Walls: React.FC<{ readonly x0: number; readonly x1: number; readonly h?: number; readonly wall: string; readonly floor: string; readonly light: Light; readonly base?: string }> = ({
  x0,
  x1,
  h = 640,
  wall,
  floor,
  light,
  base,
}) => (
  <g>
    <rect x={x0} y={-h - 1400} width={x1 - x0} height={1400} fill={lit(darken(wall, 0.55), light)} />
    <rect x={x0} y={-h} width={x1 - x0} height={h} fill={lit(wall, light)} />
    <rect x={x0} y={-30} width={x1 - x0} height={30} fill={lit(base ?? darken(wall, 0.3), light)} />
    <rect x={x0} y={0} width={x1 - x0} height={900} fill={lit(floor, light)} />
  </g>
);

/** The narrator's desk at night: laptop open, its glow the only light. Desk top at y = -150. */
export const LaptopDesk: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly glow?: number }> = ({ x, light, t, glow = 1 }) => {
  const g = glow * (0.96 + noise(t * 2, 4) * 0.04);
  return (
    <g>
      <rect x={x - 380} y={-150} width={760} height={18} fill={lit("#3a2a20", light)} />
      <rect x={x - 360} y={-132} width={16} height={132} fill={lit("#2a1e18", light)} />
      <rect x={x + 344} y={-132} width={16} height={132} fill={lit("#2a1e18", light)} />
      {/* laptop, side-on: base and an open lid, screen toward the sitter (left) */}
      <rect x={x - 110} y={-158} width={170} height={8} fill={lit("#8a8c90", light)} />
      <path d={`M${x + 58} -158 L${x + 34} -278 L${x + 44} -280 L${x + 68} -158 Z`} fill={lit("#9a9ca0", light)} />
      <path d={`M${x + 56} -160 L${x + 33} -275`} stroke={mix("#000", "#cfe0ff", g)} strokeWidth={4} />
      <Glow x={x + 10} y={-220} r={300} color="#9fc0ff" opacity={0.35 * g} />
      <rect x={x + 170} y={-196} width={36} height={46} rx={5} fill={lit("#6a3a2a", light)} />
      <path d={`M${x + 206} -186 q18 0 18 13 q0 13 -18 13`} stroke={lit("#6a3a2a", light)} strokeWidth={6} fill="none" />
    </g>
  );
};

/** A chair seen side-on, seat at y = -96, back on the left when facing 1. */
export const SideChair: React.FC<{ readonly x: number; readonly light: Light; readonly facing?: 1 | -1; readonly tone?: string }> = ({ x, light, facing = 1, tone = "#2a2420" }) => (
  <g transform={`translate(${x} 0) scale(${facing} 1)`}>
    <rect x={-60} y={-100} width={120} height={12} fill={lit(tone, light)} />
    <rect x={-56} y={-88} width={9} height={88} fill={lit(tone, light)} />
    <rect x={48} y={-88} width={9} height={88} fill={lit(tone, light)} />
    <rect x={-66} y={-300} width={12} height={212} fill={lit(tone, light)} />
  </g>
);

/** The back bar: a long mirror, shelves of bottles, two neon shapes (no lettering). */
export const BackBar: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly t: number }> = ({ x0, x1, light, t }) => {
  const w = x1 - x0;
  const neon = 0.92 + noise(t * 7, 9) * 0.08;
  return (
    <g>
      <rect x={x0} y={-1500} width={w} height={1500} fill={lit("#2a1c16", light)} />
      {Array.from({ length: Math.ceil(w / 90) }, (_, i) => (
        <rect key={i} x={x0 + i * 90} y={-1500} width={4} height={1500} fill={lit("#1e140e", light)} />
      ))}
      <rect x={x0 + 200} y={-880} width={w - 400} height={330} fill={lit("#3a3a40", light)} />
      <rect x={x0 + 200} y={-880} width={w - 400} height={330} fill="#9aa0b0" opacity={0.12} />
      {[0, 1].map((r) => (
        <g key={r}>
          <rect x={x0 + 160} y={-1000 - r * 220} width={w - 320} height={16} fill={lit("#4a3424", light)} />
          {Array.from({ length: Math.floor((w - 360) / 70) }, (_, i) => {
            const hh = 110 + hash(i * 3 + r) * 70;
            const c = ["#3a5a2a", "#6a3a1a", "#8a6a2a", "#2a3a4a", "#5a1a1a", "#c8b890"][Math.floor(hash(i * 7 + r * 3) * 6)];
            return (
              <g key={i}>
                <rect x={x0 + 190 + i * 70} y={-1000 - r * 220 - hh} width={44} height={hh} rx={6} fill={lit(c, light)} />
                <rect x={x0 + 204 + i * 70} y={-1000 - r * 220 - hh - 40} width={16} height={44} fill={lit(c, light)} />
                <rect x={x0 + 192 + i * 70} y={-1000 - r * 220 - hh + 6} width={8} height={hh - 20} fill="#ffffff" opacity={0.12} />
              </g>
            );
          })}
        </g>
      ))}
      {/* neon: a cocktail glass and a star, both outline only */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${x0 + 300} -1380 l160 0 l-80 110 Z M${x0 + 380} -1270 l0 90 M${x0 + 330} -1180 l100 0`} stroke={mix("#000", "#ff5aa0", neon)} strokeWidth={10} />
        <path d={`M${x1 - 380} -1400 l24 60 l64 4 l-50 40 l18 62 l-56 -36 l-56 36 l18 -62 l-50 -40 l64 -4 Z`} stroke={mix("#000", "#7ad0ff", neon)} strokeWidth={10} />
      </g>
      <Glow x={x0 + 380} y={-1300} r={380} color="#ff5aa0" opacity={0.28 * neon} />
      <Glow x={x1 - 356} y={-1320} r={380} color="#7ad0ff" opacity={0.22 * neon} />
      {/* back counter */}
      <rect x={x0} y={-480} width={w} height={480} fill={lit("#3a2418", light)} />
      <rect x={x0} y={-500} width={w} height={24} fill={lit("#5a3a24", light)} />
    </g>
  );
};

/** The bar counter, seen from the room side; stools in front. */
export const Counter: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly stools?: readonly number[] }> = ({ x0, x1, light, stools = [] }) => (
  <g>
    <rect x={x0} y={-430} width={x1 - x0} height={430} fill={lit("#4a2c1a", light)} />
    {Array.from({ length: Math.ceil((x1 - x0) / 260) }, (_, i) => (
      <rect key={i} x={x0 + i * 260 + 20} y={-390} width={220} height={340} fill={lit("#3e2414", light)} />
    ))}
    <rect x={x0 - 20} y={-460} width={x1 - x0 + 40} height={40} rx={10} fill={lit("#6a3e22", light)} />
    <rect x={x0} y={-40} width={x1 - x0} height={12} fill={lit("#b08a4a", light)} />
    {stools.map((x) => (
      <Stool key={x} x={x} light={light} />
    ))}
  </g>
);

export const Stool: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g>
    <rect x={x - 70} y={-290} width={140} height={30} rx={14} fill={lit("#6a1e1a", light)} />
    <rect x={x - 8} y={-262} width={16} height={262} fill={lit("#8a8a8a", light)} />
    <rect x={x - 50} y={-110} width={100} height={8} fill={lit("#8a8a8a", light)} />
    <ellipse cx={x} cy={-2} rx={70} ry={8} fill={lit("#5a5a5a", light)} />
  </g>
);

/** Things on the counter: a glass, a bottle. */
export const Glass: React.FC<{ readonly x: number; readonly y?: number; readonly light: Light; readonly fill?: number; readonly tone?: string }> = ({ x, y = -460, light, fill = 0.6, tone = "#c88a3a" }) => (
  <g>
    <rect x={x - 24} y={y - 70} width={48} height={70} fill="#ffffff" opacity={0.12} />
    <rect x={x - 22} y={y - 70 * fill} width={44} height={70 * fill} fill={lit(tone, light)} opacity={0.85} />
    <rect x={x - 24} y={y - 70} width={48} height={70} fill="none" stroke={lit("#d8d8d0", light)} strokeWidth={3} opacity={0.6} />
  </g>
);

export const Bottle: React.FC<{ readonly x: number; readonly y?: number; readonly light: Light; readonly tone?: string }> = ({ x, y = -460, light, tone = "#5a3a1a" }) => (
  <g>
    <rect x={x - 30} y={y - 170} width={60} height={170} rx={10} fill={lit(tone, light)} />
    <rect x={x - 12} y={y - 240} width={24} height={74} fill={lit(tone, light)} />
    <rect x={x - 24} y={y - 160} width={10} height={140} fill="#ffffff" opacity={0.15} />
  </g>
);

/** A hospital bed, side-on, head to the left; the monitor behind. */
export const HospitalBed: React.FC<{ readonly x: number; readonly light: Light; readonly t: number }> = ({ x, light, t }) => {
  const beat = (t * 1.1) % 1;
  return (
    <g>
      <rect x={x - 520} y={-330} width={1040} height={60} fill={lit("#c8ccd0", light)} />
      <rect x={x - 540} y={-500} width={24} height={500} fill={lit("#9aa0a6", light)} />
      <rect x={x + 516} y={-400} width={24} height={400} fill={lit("#9aa0a6", light)} />
      <rect x={x - 500} y={-270} width={20} height={270} fill={lit("#7a8086", light)} />
      <rect x={x + 480} y={-270} width={20} height={270} fill={lit("#7a8086", light)} />
      <rect x={x - 500} y={-420} width={240} height={90} rx={40} fill={lit("#eef0f2", light)} />
      {/* monitor on a pole */}
      <rect x={x - 760} y={-1100} width={14} height={1100} fill={lit("#8a9096", light)} />
      <rect x={x - 880} y={-1180} width={250} height={170} rx={10} fill={lit("#2a2e32", light)} />
      <rect x={x - 866} y={-1166} width={222} height={142} fill="#06140c" />
      <path
        d={`M${x - 860} -1095 ${Array.from({ length: 22 }, (_, i) => {
          const u = i / 21;
          const p = (u - beat + 1) % 1;
          const y = p < 0.05 ? -40 : p < 0.08 ? 30 : 0;
          return `L${x - 860 + u * 210} ${-1095 + y}`;
        }).join(" ")}`}
        stroke="#5aff9a"
        strokeWidth={3}
        fill="none"
      />
      <Glow x={x - 755} y={-1095} r={260} color="#5aff9a" opacity={0.15} />
    </g>
  );
};

/** A blanket over a body on the bed, rising and falling. */
export const Blanket: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly tone?: string }> = ({ x, light, t, tone = "#8aa0b8" }) => {
  const b = Math.sin(t * 1.6) * 6;
  return <path d={`M${x - 280} -330 Q${x - 150} ${-430 - b} ${x + 50} -410 Q${x + 300} -390 ${x + 500} -360 L${x + 520} -300 L${x - 280} -300 Z`} fill={lit(tone, light)} />;
};

/** School corridor: a run of lockers under a strip of tubes. */
export const Lockers: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly tone?: string; readonly deco?: boolean }> = ({ x0, x1, light, tone = "#3a5a7a", deco = false }) => {
  const n = Math.ceil((x1 - x0) / 110);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * 110;
        return (
          <g key={i}>
            <rect x={x} y={-400} width={104} height={400} fill={lit(i % 9 === 4 ? darken(tone, 0.2) : tone, light)} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={x + 30} y={-370 + k * 12} width={44} height={5} fill={lit(darken(tone, 0.35), light)} />
            ))}
            <rect x={x + 82} y={-220} width={8} height={30} fill={lit("#b0b0b0", light)} />
            {deco && i % 7 === 2 ? <path d={`M${x + 20} -300 q32 -40 64 0 q-32 40 -64 0`} fill={lit("#e07a20", light)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** The concrete room behind the red door: stained walls, pipes, a row of shower heads. */
export const ShowerWall: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly light: Light;
  readonly t: number;
  readonly heads?: readonly number[];
  readonly drip?: number;
}> = ({ x0, x1, light, t, heads = [], drip = 1 }) => {
  const w = x1 - x0;
  const conc = lit("#6a6a62", light);
  const stain = lit("#3a3424", light);
  return (
    <g>
      <rect x={x0} y={-1800} width={w} height={1800} fill={conc} />
      {Array.from({ length: Math.ceil(w / 400) }, (_, i) => (
        <g key={i}>
          <rect x={x0 + i * 400} y={-1800} width={4} height={1800} fill={darken(conc, 0.25)} />
          <path d={`M${x0 + i * 400 + 60 + hash(i) * 200} -1500 q${20 - hash(i * 3) * 40} 600 ${10} 1500 l60 0 q-30 -800 -20 -1500 Z`} fill={stain} opacity={0.35 + hash(i * 5) * 0.3} />
        </g>
      ))}
      {[-1100, -500].map((y) => (
        <rect key={y} x={x0} y={y} width={w} height={6} fill={darken(conc, 0.2)} />
      ))}
      {/* the supply pipe along the wall */}
      <rect x={x0} y={-1460} width={w} height={34} fill={lit("#5a4a38", light)} />
      {heads.map((hx, i) => {
        const fall = ((t * 0.9 + hash(i * 7)) % 1) * drip;
        return (
          <g key={hx}>
            <rect x={hx - 12} y={-1430} width={24} height={150} fill={lit("#6a5a44", light)} />
            <path d={`M${hx - 12} -1290 l60 0 l0 22 l-60 0 Z`} fill={lit("#7a6a50", light)} />
            <path d={`M${hx + 30} -1270 l-40 60 l110 0 l-40 -60 Z`} fill={lit("#9a9488", light)} />
            <ellipse cx={hx + 45} cy={-1210} rx={56} ry={10} fill={lit("#4a463e", light)} />
            {drip > 0 ? <ellipse cx={hx + 45} cy={-1200 + fall * 1200} rx={5} ry={9} fill={lit("#b8c0b0", light)} opacity={1 - fall * 0.6} /> : null}
            <path d={`M${hx + 45} -1200 q-6 300 4 1200`} stroke={stain} strokeWidth={30} opacity={0.35} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** Wet concrete floor with a drain. */
export const WetFloor: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly drains?: readonly number[] }> = ({ x0, x1, light, drains = [] }) => (
  <g>
    <rect x={x0} y={0} width={x1 - x0} height={1000} fill={lit("#3e3e38", light)} />
    {Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx={x0 + (x1 - x0) * hash(i * 2.2)} cy={60 + hash(i * 3.3) * 300} rx={200 + hash(i) * 300} ry={20 + hash(i * 4) * 30} fill={lit("#5a5e5a", light)} opacity={0.4} />
    ))}
    {drains.map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={80} rx={60} ry={14} fill={lit("#1a1a18", light)} />
        {[-30, -10, 10, 30].map((k) => (
          <rect key={k} x={x + k - 3} y={70} width={6} height={20} fill={lit("#5a5a52", light)} />
        ))}
      </g>
    ))}
  </g>
);

/** A kid's bed, side-on, with a lump under the covers. */
export const KidBed: React.FC<{ readonly x: number; readonly light: Light; readonly tone?: string; readonly t?: number }> = ({ x, light, tone = "#4a6a9a", t = 0 }) => (
  <g>
    <rect x={x - 420} y={-220} width={840} height={70} fill={lit("#6a4a30", light)} />
    <rect x={x - 440} y={-460} width={30} height={460} fill={lit("#5a3a24", light)} />
    <rect x={x + 410} y={-330} width={30} height={330} fill={lit("#5a3a24", light)} />
    <rect x={x - 400} y={-280} width={180} height={60} rx={26} fill={lit("#e8e4da", light)} />
    <path d={`M${x - 300} -230 Q${x - 220} ${-400 - Math.sin(t * 1.4) * 6} ${x - 40} -380 Q${x + 200} -360 ${x + 400} -260 L${x + 410} -200 L${x - 320} -200 Z`} fill={lit(tone, light)} />
    {Array.from({ length: 5 }, (_, i) => (
      <path key={i} d={`M${x - 200 + i * 130} -360 l40 150`} stroke={lit(lighten(tone, 0.15), light)} strokeWidth={10} opacity={0.6} />
    ))}
  </g>
);

/** A cafeteria table with its benches. */
export const CafTable: React.FC<{ readonly x: number; readonly light: Light; readonly w?: number }> = ({ x, light, w = 1400 }) => (
  <g>
    <rect x={x - w / 2} y={-150} width={w} height={18} fill={lit("#c8c0a8", light)} />
    <rect x={x - w / 2 + 60} y={-132} width={12} height={132} fill={lit("#6a6a6a", light)} />
    <rect x={x + w / 2 - 72} y={-132} width={12} height={132} fill={lit("#6a6a6a", light)} />
    {[0.2, 0.45, 0.7].map((u, i) => (
      <g key={i}>
        <rect x={x - w / 2 + w * u} y={-162} width={120} height={12} rx={3} fill={lit(["#c86a4a", "#4a8ac8", "#8ac84a"][i], light)} />
      </g>
    ))}
  </g>
);

