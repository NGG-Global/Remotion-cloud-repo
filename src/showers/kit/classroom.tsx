import React from "react";
import { Plane } from "../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { hash, noise } from "../../gacy/engine/time";
import { Glow, Pool, Wash } from "../../gacy/kit/light";
import { Person } from "../../gacy/rig/Person";
import { SIT, idle, pose, type Pose } from "../../gacy/rig/pose";
import { student } from "../cast";
import { candle } from "../fx";
import { Candle } from "./candle";
import { BENCH } from "../bench";

/**
 * Mr. Mays' classroom, in elevation. The students sit in three rows facing
 * right, toward the door and the chair beside it; the back wall carries the
 * board, the windows and the door. The same room is used in four states:
 * an ordinary day, decorated for Halloween, the candlelit lesson, and the
 * lights coming back on after the bell.
 */

export type ClassMode = "day" | "decorated" | "candle" | "after";

export const CLASS = {
  wallH: 660,
  /** Mays' chair, in front of the door. */
  chairX: 1040,
  chairD: 0.5,
  stoolX: 560,
  stoolD: -0.4,
  doorX: 960,
  rows: [
    { d: 1.3, xs: [-1500, -980, -460, 60] },
    { d: 0.1, xs: [-1300, -780, -260, 260] },
    { d: -1.5, xs: [-1650, -1080, -500] },
  ],
} as const;

/** Index of a seat, for casting: row*10 + column. */
export const seatLook = (row: number, col: number) => student(row * 7 + col * 3 + 1);

// ---------------------------------------------------------------- pieces

const Blinds: React.FC<{ x: number; y: number; w: number; h: number; light: Light; closed: boolean; outside: string }> = ({
  x,
  y,
  w,
  h,
  light,
  closed,
  outside,
}) => (
  <g>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill={lit("#c8c4b4", light)} />
    <rect x={x} y={y} width={w} height={h} fill={outside} />
    {Array.from({ length: Math.floor(h / 18) }, (_, i) => (
      <rect key={i} x={x} y={y + i * 18} width={w} height={closed ? 17 : 8} fill={lit(closed ? "#cfc6ae" : "#ddd6c4", light)} />
    ))}
    {Array.from({ length: Math.floor(h / 18) }, (_, i) => (
      <rect key={`s${i}`} x={x} y={y + i * 18 + 15} width={w} height={2} fill={lit("#9a927e", light)} opacity={closed ? 0.8 : 0.3} />
    ))}
    <rect x={x + w / 2 - 2} y={y} width={4} height={h} fill={lit("#8a8270", light)} opacity={0.5} />
    <rect x={x - 26} y={y + h + 14} width={w + 52} height={14} fill={lit("#b8b2a0", light)} />
  </g>
);

const Boards: React.FC<{ x: number; y: number; w: number; h: number; light: Light; seed: number }> = ({ x, y, w, h, light, seed }) => (
  <g>
    {[0.18, 0.5, 0.8].map((f, i) => {
      const a = (hash(seed + i) - 0.5) * 10;
      return (
        <g key={i} transform={`translate(${x + w / 2} ${y + h * f}) rotate(${a})`}>
          <rect x={-w / 2 - 30} y={-22} width={w + 60} height={44} fill={lit(i === 1 ? "#6a4a32" : "#5a3e2a", light)} />
          <rect x={-w / 2 - 30} y={-22} width={w + 60} height={6} fill={lit("#7a5a40", light)} />
          <circle cx={-w / 2 - 10} cy={0} r={4} fill={lit("#2a2420", light)} />
          <circle cx={w / 2 + 10} cy={0} r={4} fill={lit("#2a2420", light)} />
        </g>
      );
    })}
  </g>
);

const Blackboard: React.FC<{ light: Light; chalk: number }> = ({ light, chalk }) => {
  const c = lit("#e8e6dc", light);
  return (
    <g>
      <rect x={-680} y={-560} width={1360} height={320} fill={lit("#6a5a44", light)} />
      <rect x={-660} y={-540} width={1320} height={280} fill={lit("#24342c", light)} />
      <rect x={-660} y={-540} width={1320} height={280} fill={lit("#3a4a42", light)} opacity={0.35} />
      {/* chalk: the lesson on Native American history, drawn not written */}
      <g stroke={c} strokeWidth={3} fill="none" opacity={0.55 * chalk} strokeLinecap="round">
        <path d="M-560 -330 C-520 -460 -420 -500 -300 -470 C-220 -450 -200 -380 -260 -330 C-330 -280 -480 -280 -560 -330 Z" />
        <path d="M-240 -400 L-60 -400" />
        <path d="M-80 -412 L-58 -400 L-80 -388" />
        <path d="M60 -300 L130 -460 L200 -300 Z" />
        <path d="M110 -460 L100 -490 M150 -460 L160 -490" />
        <path d="M290 -470 C330 -470 330 -430 370 -430 C410 -430 410 -470 450 -470 C490 -470 490 -430 530 -430" />
        <path d="M290 -380 C330 -380 330 -340 370 -340 C410 -340 410 -380 450 -380" />
        <path d="M280 -300 L560 -300" opacity={0.5} />
      </g>
      <rect x={-680} y={-244} width={1360} height={16} fill={lit("#5a4a38", light)} />
      <rect x={-500} y={-252} width={40} height={10} rx={3} fill={c} opacity={0.8} />
      <rect x={-420} y={-254} width={70} height={14} rx={3} fill={lit("#4a3a2c", light)} />
    </g>
  );
};

/** A carved pumpkin. `face` 0 = plain, 1 = the angry one from the lesson. */
export const Pumpkin: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly r?: number;
  readonly t: number;
  readonly light: Light;
  readonly lit?: number;
  readonly face?: "angry" | "smile";
  readonly seed?: number;
}> = ({ x, y, r = 70, t, light, lit: on = 1, face = "angry", seed = 2 }) => {
  const k = candle(t, seed);
  const inner = mix("#7a3a10", "#ffd060", Math.min(1, on * (0.75 + (k - 1) * 4)));
  const body = lit("#d8701e", light);
  const rib = lit(darken("#d8701e", 0.22), light);
  return (
    <g transform={`translate(${x} ${y})`}>
      {on > 0 ? <Glow x={0} y={-r * 0.6} r={r * 4.2 * k} color="#ff9a40" opacity={0.42 * on} /> : null}
      <ellipse cx={0} cy={-r * 0.82} rx={r * 1.18} ry={r * 0.86} fill={body} />
      <ellipse cx={-r * 0.45} cy={-r * 0.82} rx={r * 0.5} ry={r * 0.84} fill={rib} opacity={0.5} />
      <ellipse cx={r * 0.45} cy={-r * 0.82} rx={r * 0.5} ry={r * 0.84} fill={rib} opacity={0.5} />
      <ellipse cx={0} cy={-r * 0.82} rx={r * 0.42} ry={r * 0.86} fill={body} />
      <path d={`M-4 ${-r * 1.62} Q-8 ${-r * 1.95} 6 ${-r * 2.02} L10 ${-r * 1.95} Q2 ${-r * 1.84} 6 ${-r * 1.62} Z`} fill={lit("#4a5a2a", light)} />
      {face === "angry" ? (
        <g fill={inner}>
          {/* brows slashed down toward the nose: the anger is all in the eyes */}
          <path d={`M${-r * 0.78} ${-r * 1.18} L${-r * 0.18} ${-r * 0.9} L${-r * 0.62} ${-r * 0.78} Z`} />
          <path d={`M${r * 0.78} ${-r * 1.18} L${r * 0.18} ${-r * 0.9} L${r * 0.62} ${-r * 0.78} Z`} />
          <path d={`M-8 ${-r * 0.82} L8 ${-r * 0.82} L0 ${-r * 0.66} Z`} />
          <path
            d={`M${-r * 0.82} ${-r * 0.5} L${-r * 0.6} ${-r * 0.36} L${-r * 0.42} ${-r * 0.48} L${-r * 0.24} ${-r * 0.3} L0 ${-r * 0.46} L${r * 0.24} ${-r * 0.3} L${r * 0.42} ${-r * 0.48} L${r * 0.6} ${-r * 0.36} L${r * 0.82} ${-r * 0.5} C${r * 0.6} ${-r * 0.08} ${-r * 0.6} ${-r * 0.08} ${-r * 0.82} ${-r * 0.5} Z`}
          />
        </g>
      ) : (
        <g fill={inner}>
          <path d={`M${-r * 0.55} ${-r * 1.0} L${-r * 0.3} ${-r * 1.18} L${-r * 0.12} ${-r * 0.96} Z`} />
          <path d={`M${r * 0.55} ${-r * 1.0} L${r * 0.3} ${-r * 1.18} L${r * 0.12} ${-r * 0.96} Z`} />
          <path d={`M${-r * 0.7} ${-r * 0.58} Q0 ${-r * 0.05} ${r * 0.7} ${-r * 0.58} Q0 ${-r * 0.3} ${-r * 0.7} ${-r * 0.58} Z`} />
        </g>
      )}
    </g>
  );
};

const PaperPumpkin: React.FC<{ x: number; y: number; light: Light }> = ({ x, y, light }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={62} ry={48} fill={lit("#e0802a", light)} />
    <path d="M-4 -46 L4 -46 L6 -62 L-2 -60 Z" fill={lit("#4a6a2a", light)} />
    <g fill={lit("#2a1a10", light)}>
      <path d="M-30 -14 L-16 -26 L-8 -10 Z" />
      <path d="M30 -14 L16 -26 L8 -10 Z" />
      <path d="M-30 10 Q0 34 30 10 Q0 20 -30 10 Z" />
    </g>
  </g>
);

const PaperCat: React.FC<{ x: number; y: number; light: Light; flip?: boolean }> = ({ x, y, light, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill={lit("#16141a", light)}>
    <ellipse cx={0} cy={0} rx={44} ry={30} />
    <circle cx={34} cy={-30} r={22} />
    <path d="M22 -46 L26 -64 L36 -48 Z M40 -48 L50 -62 L52 -44 Z" />
    <path d="M-40 -4 C-70 -10 -70 -60 -50 -70" stroke={lit("#16141a", light)} strokeWidth={9} fill="none" strokeLinecap="round" />
    <circle cx={28} cy={-32} r={3.5} fill={lit("#e8d040", light)} />
    <circle cx={40} cy={-32} r={3.5} fill={lit("#e8d040", light)} />
  </g>
);

const BatGarland: React.FC<{ x0: number; x1: number; y: number; light: Light; t: number }> = ({ x0, x1, y, light, t }) => {
  const n = 9;
  return (
    <g>
      <path d={`M${x0} ${y} Q${(x0 + x1) / 2} ${y + 70} ${x1} ${y}`} stroke={lit("#3a3030", light)} strokeWidth={2} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        const bx = x0 + (x1 - x0) * u;
        const by = y + 70 * 4 * u * (1 - u) * 0.5 + 18;
        const sw = Math.sin(t * 1.3 + i) * 4;
        return (
          <path
            key={i}
            transform={`translate(${bx} ${by}) rotate(${sw})`}
            d="M0 -6 C-10 -14 -22 -12 -30 -4 C-24 -4 -20 0 -18 6 C-12 0 -6 2 0 6 C6 2 12 0 18 6 C20 0 24 -4 30 -4 C22 -12 10 -14 0 -6 Z"
            fill={lit("#121014", light)}
          />
        );
      })}
    </g>
  );
};

const WallClock: React.FC<{ x: number; y: number; light: Light }> = ({ x, y, light }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={46} fill={lit("#2a2a2a", light)} />
    <circle r={40} fill={lit("#ece8dc", light)} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={-1.5} y={-37} width={3} height={i % 3 === 0 ? 9 : 5} fill={lit("#2a2a2a", light)} transform={`rotate(${i * 30})`} />
    ))}
    <rect x={-2} y={-28} width={4} height={30} fill={lit("#1a1a1a", light)} transform="rotate(-30)" />
    <rect x={-2} y={-20} width={4} height={22} fill={lit("#1a1a1a", light)} transform="rotate(95)" />
  </g>
);

/** The back wall, drawn on its own plane. */
export const BackWall: React.FC<{ readonly mode: ClassMode; readonly light: Light; readonly t: number; readonly door?: number }> = ({
  mode,
  light,
  t,
  door = 0,
}) => {
  const H = CLASS.wallH;
  const block = "#a8b0a0";
  const candleMode = mode === "candle";
  const deco = mode !== "day";
  const outside = mode === "day" || mode === "decorated" || mode === "after" ? lit("#a8c0d0", { ...light, amb: 0 }) : "#120c08";
  return (
    <g>
      <rect x={-3200} y={-H - 1400} width={6400} height={1400} fill={lit("#7a7a70", light)} />
      <rect x={-3200} y={-H} width={6400} height={H} fill={lit(block, light)} />
      {Array.from({ length: 16 }, (_, r) => (
        <rect key={r} x={-3200} y={-H + r * 42} width={6400} height={2} fill={lit(darken(block, 0.16), light)} opacity={0.7} />
      ))}
      {BENCH.noBlocks ? null : Array.from({ length: 16 }, (_, r) =>
        Array.from({ length: 34 }, (_, c) => (
          <rect key={`${r}-${c}`} x={-3200 + c * 190 + (r % 2) * 95} y={-H + r * 42} width={2} height={42} fill={lit(darken(block, 0.14), light)} opacity={0.55} />
        )),
      )}
      <rect x={-3200} y={-60} width={6400} height={60} fill={lit("#5a5048", light)} />
      {/* windows */}
      {[-2350, -1900, -1450].map((x, i) => (
        <g key={x}>
          <Blinds x={x} y={-560} w={340} h={330} light={light} closed={mode !== "day"} outside={outside} />
          {candleMode ? <Boards x={x} y={-560} w={340} h={330} light={light} seed={i * 3} /> : null}
        </g>
      ))}
      <g transform="translate(-200 0)">
        <Blackboard light={light} chalk={mode === "candle" ? 0.6 : 1} />
      </g>
      {/* the door */}
      <g transform={`translate(${CLASS.doorX - 100} 0)`}>
        <rect x={-16} y={-470} width={232} height={470} fill={lit("#7a6a58", light)} />
        <rect x={0} y={-454} width={200} height={454} fill="#0a0806" />
        <rect x={0} y={-454} width={200 * Math.cos(door * 1.3)} height={454} fill={lit("#8a6a48", light)} />
        <rect x={40 * Math.cos(door * 1.3)} y={-400} width={60 * Math.cos(door * 1.3)} height={130} fill={candleMode ? "#140e0a" : lit("#9ab0c0", light)} />
        <circle cx={176 * Math.cos(door * 1.3)} cy={-220} r={8} fill={lit("#c8b070", light)} />
      </g>
      <WallClock x={CLASS.doorX} y={-560} light={light} />
      {/* notice board */}
      <rect x={1340} y={-540} width={560} height={300} fill={lit("#8a6a48", light)} />
      <rect x={1356} y={-524} width={528} height={268} fill={lit("#b89a70", light)} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${1390 + i * 100} ${-500 + (i % 2) * 40}) rotate(${(hash(i) - 0.5) * 8})`}>
          <rect width={80} height={110} fill={lit(["#ece6d6", "#e0d0a0", "#d8e0e8", "#ece6d6", "#e8c8b8"][i], light)} />
          {[0, 1, 2, 3, 4].map((l) => (
            <rect key={l} x={10} y={18 + l * 16} width={60 - (l % 2) * 18} height={3} fill={lit("#8a8478", light)} opacity={0.6} />
          ))}
        </g>
      ))}
      {deco ? (
        <g>
          <BatGarland x0={-860} x1={460} y={-600} light={light} t={t} />
          <PaperPumpkin x={-1050} y={-430} light={light} />
          <PaperPumpkin x={720} y={-380} light={light} />
          <PaperCat x={1520} y={-600} light={light} />
          <PaperCat x={-2620} y={-420} light={light} flip />
          <PaperPumpkin x={2140} y={-420} light={light} />
        </g>
      ) : null}
      {candleMode ? (
        <g>
          {[-2300, -2200, -1840, -1760, -1400, -1300].map((x, i) => (
            <Candle key={x} x={x} y={-216} t={t} seed={i + 20} light={light} h={40 + (i % 3) * 12} glow={0.8} />
          ))}
        </g>
      ) : null}
      <Wash x={-3200} y={-H} w={6400} h={H * 0.6} from="top" color="#000" opacity={candleMode ? 0.75 : 0.25} />
    </g>
  );
};

/** A school desk with its chair, facing right. Drawn in two halves so a seated student sits between them. */
export const DeskChair: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g>
    <rect x={x - 46} y={-96} width={74} height={10} rx={3} fill={lit("#6a5848", light)} />
    <rect x={x - 46} y={-200} width={10} height={110} fill={lit("#5a4a3c", light)} />
    <rect x={x - 40} y={-86} width={5} height={86} fill={lit("#4a4a50", light)} />
    <rect x={x + 18} y={-86} width={5} height={86} fill={lit("#4a4a50", light)} />
  </g>
);

export const DeskTop: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g>
    <rect x={x + 40} y={-158} width={150} height={12} rx={2} fill={lit("#9a7a58", light)} />
    <rect x={x + 40} y={-146} width={150} height={6} fill={lit("#6a5440", light)} />
    <rect x={x + 160} y={-146} width={6} height={146} fill={lit("#4a4a50", light)} />
    <rect x={x + 56} y={-146} width={6} height={146} fill={lit("#4a4a50", light)} />
  </g>
);

export type SeatState = {
  readonly pose?: Pose;
  readonly look?: ReturnType<typeof student>;
  readonly empty?: boolean;
  readonly candle?: boolean;
};

/**
 * One row of seated students. `pose` lets a shot override any seat by
 * column (raised hand, leaning in, laughing); everyone else idles.
 */
export const Row: React.FC<{
  readonly row: 0 | 1 | 2;
  readonly t: number;
  readonly light: Light;
  readonly mode: ClassMode;
  readonly seats?: Record<number, SeatState>;
  readonly lean?: number;
}> = ({ row, t, light, mode, seats = {}, lean = 0 }) => {
  const R = CLASS.rows[row];
  return (
    <Plane d={R.d}>
      {R.xs.map((x, c) => {
        const s = seats[c] ?? {};
        const base = pose({ lean: 6 + lean * 14, neck: -2 + lean * 6, turn: 0.5 }, SIT);
        const p = s.pose ?? idle(base, t, row * 10 + c, 0.6);
        const look = s.look ?? seatLook(row, c);
        const withCandle = s.candle ?? (mode === "candle" && (row + c) % 2 === 0);
        return (
          <g key={x}>
            <DeskChair x={x} light={light} />
            {s.empty || BENCH.noPeople ? null : <Person x={x} pose={p} look={look} light={light} shadow={false} />}
            <DeskTop x={x} light={light} />
            {withCandle ? <Candle x={x + 150} y={-158} t={t} seed={row * 10 + c} light={light} h={38} glow={0.9} /> : null}
            {mode !== "candle" ? (
              <rect x={x + 70} y={-164} width={60} height={8} fill={lit("#e8e0d0", light)} opacity={0.8} />
            ) : null}
          </g>
        );
      })}
    </Plane>
  );
};

export const TeacherDesk: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly candles?: boolean }> = ({
  x,
  light,
  t,
  candles,
}) => (
  <g>
    <rect x={x} y={-160} width={420} height={18} fill={lit("#7a5a3e", light)} />
    <rect x={x + 10} y={-142} width={400} height={142} fill={lit("#5e4430", light)} />
    <rect x={x + 30} y={-120} width={360} height={4} fill={lit("#4a3424", light)} />
    <rect x={x + 60} y={-196} width={120} height={36} fill={lit("#e8e0cc", light)} />
    <rect x={x + 64} y={-204} width={112} height={8} fill={lit("#d8d0bc", light)} />
    <rect x={x + 240} y={-230} width={60} height={70} rx={6} fill={lit("#2a2a30", light)} />
    {candles ? (
      <>
        <Candle x={x + 330} y={-160} t={t} seed={41} light={light} h={64} />
        <Candle x={x + 370} y={-160} t={t} seed={42} light={light} h={44} />
        <Candle x={x + 200} y={-160} t={t} seed={43} light={light} h={52} />
      </>
    ) : null}
  </g>
);

export const Stool: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g>
    <rect x={x - 70} y={-170} width={140} height={16} rx={4} fill={lit("#7a5a3a", light)} />
    <path d={`M${x - 58} -154 L${x - 74} 0 M${x + 58} -154 L${x + 74} 0 M${x - 20} -154 L${x - 24} 0 M${x + 20} -154 L${x + 24} 0`} stroke={lit("#5a4028", light)} strokeWidth={10} />
    <rect x={x - 66} y={-70} width={132} height={8} fill={lit("#5a4028", light)} />
  </g>
);

export const ClassFloor: React.FC<{ readonly light: Light }> = ({ light }) => (
  <g>
    <rect x={-4000} y={0} width={8000} height={1400} fill={lit("#6e6a5e", light)} />
    {Array.from({ length: 14 }, (_, i) => (
      <rect key={i} x={-4000} y={8 + i * i * 8} width={8000} height={2} fill={lit("#5a564c", light)} opacity={0.6} />
    ))}
    {Array.from({ length: 40 }, (_, i) => (
      <rect key={`v${i}`} x={-4000 + i * 200} y={0} width={2} height={1400} fill={lit("#5a564c", light)} opacity={0.35} />
    ))}
  </g>
);

/** Candle pool on the floor around Mays' chair, for the lesson. */
export const FloorCandles: React.FC<{ readonly x: number; readonly t: number; readonly light: Light; readonly out?: number; readonly outAt?: number }> = ({
  x,
  t,
  light,
  out = 0,
  outAt = 0,
}) => (
  <g>
    <Pool x={x} y={10} rx={520} ry={70} color="#ffa050" opacity={0.22 * (1 - out)} />
    {[-210, -170, -120, 150, 190, 240].map((dx, i) => (
      <Candle key={dx} x={x + dx} y={i % 2 ? 6 : 0} t={t} seed={60 + i} light={light} h={50 + (i % 3) * 16} out={i === 3 ? out : 0} outAt={outAt} />
    ))}
  </g>
);

/** Breathing amber: the candle light, as a Light that flickers with time. */
export const candleLight = (base: Light, t: number): Light => ({
  ...base,
  amb: Math.min(0.95, base.amb + (1 - candle(t, 7)) * 1.6 + noise(t * 0.4, 3) * 0.02),
});

/** Every light in the candlelit room, for the light map. */
export const lessonLamps = (t: number, opts: { floorOut?: number; back?: number } = {}): import("./lightmap").Lamp[] => {
  const lamps: import("./lightmap").Lamp[] = [];
  CLASS.rows.forEach((R, row) => {
    R.xs.forEach((x, c) => {
      if ((row + c) % 2 === 0) {
        lamps.push({ x: x + 150, y: -200, d: R.d, r: 330, k: candle(t, row * 10 + c) * 0.95 });
      }
    });
  });
  [-2300, -2200, -1840, -1760, -1400, -1300].forEach((x, i) =>
    lamps.push({ x, y: -260, d: 2.4, r: 300, k: candle(t, i + 20) * 0.8 * (opts.back ?? 1) }),
  );
  [1650, 1780, 1820].forEach((x, i) => lamps.push({ x, y: -220, d: 2.4, r: 380, k: candle(t, 41 + i) * 0.9 * (opts.back ?? 1) }));
  lamps.push({ x: CLASS.stoolX, y: -230, d: CLASS.stoolD, r: 520, color: "#ff9a40", k: candle(t, 2) });
  const fo = 1 - (opts.floorOut ?? 0) * 0.35;
  lamps.push({ x: CLASS.chairX, y: -180, d: CLASS.chairD, r: 820, color: "#ffa860", k: candle(t, 61) * fo });
  lamps.push({ x: CLASS.chairX, y: 0, d: CLASS.chairD, r: 700, color: "#ff9a50", k: 0.8 * fo, squash: 0.3 });
  return lamps;
};
