import React from "react";
import { darken, lighten, lit, mix, type Light } from "../../gacy/engine/color";
import { hash, noise } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { candle } from "../fx";

/**
 * Exterior pieces for Mays' road trip and for the legends that open the
 * film. Elevation drawings on the shared 200-units-per-metre scale, ground
 * at y = 0, drawn to be lit by a Light and finished by the light map.
 */

const pts = (a: readonly (readonly [number, number])[]) => a.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** A pair of eyes catching light. `k` 0..1. */
export const Eyes: React.FC<{ readonly x: number; readonly y: number; readonly k: number; readonly color?: string; readonly gap?: number; readonly r?: number }> = ({
  x,
  y,
  k,
  color = "#ff2a18",
  gap = 26,
  r = 7,
}) =>
  k <= 0.01 ? null : (
    <g opacity={k}>
      <Glow x={x} y={y} r={gap * 2.6} color={color} opacity={0.35} />
      <ellipse cx={x - gap / 2} cy={y} rx={r} ry={r * 0.6} fill={lighten(color, 0.25)} />
      <ellipse cx={x + gap / 2} cy={y} rx={r} ry={r * 0.6} fill={lighten(color, 0.25)} />
    </g>
  );

/** A wall of pines. */
export const Pines: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly light: Light;
  readonly h?: number;
  readonly gap?: number;
  readonly seed?: number;
  readonly tone?: string;
  readonly t?: number;
}> = ({ x0, x1, light, h = 1500, gap = 260, seed = 0, tone = "#1e2a24", t = 0 }) => {
  const n = Math.ceil((x1 - x0) / gap);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * gap + hash(i + seed) * gap * 0.6;
        const hh = h * (0.7 + hash(i * 3.1 + seed) * 0.6);
        const w = hh * 0.22;
        const sway = noise(t * 0.3 + i, seed) * 8;
        const c = lit(i % 3 === 0 ? darken(tone, 0.15) : tone, light);
        const rim = lit(lighten(tone, 0.14), light);
        const tiers = 6;
        const tier = (j: number) => {
          const yb = -hh * (0.01 + (j / tiers) * 0.86);
          const yt = yb - hh * 0.26;
          const ww = w * (1 - j / (tiers + 1));
          return { yb, yt, ww, tx: x + sway * (j / tiers) };
        };
        const d = Array.from({ length: tiers }, (_, j) => {
          const { yb, yt, ww, tx } = tier(j);
          return `M${x - ww} ${yb} L${tx} ${yt} L${x + ww} ${yb} Z`;
        }).join(" ");
        const dr = Array.from({ length: tiers }, (_, j) => {
          const { yb, yt, ww, tx } = tier(j);
          return `M${tx} ${yt} L${x + ww} ${yb} L${x + ww * 0.35} ${yb - hh * 0.03} Z`;
        }).join(" ");
        return (
          <g key={i}>
            <rect x={x - w * 0.05} y={-hh * 0.2} width={w * 0.1} height={hh * 0.2} fill={darken(c, 0.3)} />
            <path d={d} fill={c} />
            <path d={dr} fill={rim} />
          </g>
        );
      })}
    </g>
  );
};

/** Bare, crooked trees whose branches reach toward the road. */
export const ClawTrees: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly light: Light;
  readonly h?: number;
  readonly gap?: number;
  readonly seed?: number;
  readonly reach?: number;
  readonly t?: number;
  readonly tone?: string;
}> = ({ x0, x1, light, h = 1300, gap = 340, seed = 0, reach = 1, t = 0, tone = "#1c1814" }) => {
  const n = Math.ceil((x1 - x0) / gap);
  const c = lit(tone, light);
  return (
    <g fill="none" stroke={c} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * gap + hash(i * 1.3 + seed) * gap * 0.5;
        const hh = h * (0.75 + hash(i * 2.1 + seed) * 0.5);
        const lean = noise(i * 0.7, seed) * 80;
        const w = 22 + hash(i + seed) * 18;
        const branches = Array.from({ length: 7 }, (_, j) => {
          const y0 = -hh * (0.35 + j * 0.09);
          const dir = (j + i) % 2 ? 1 : -1;
          const len = (160 + hash(i * 7 + j) * 220) * (0.7 + reach * 0.5);
          const sway = noise(t * 0.5 + i + j, seed + j) * 12 * reach;
          const xb = x + lean * (-y0 / hh);
          const ex = xb + dir * len;
          const ey = y0 - len * (0.25 - reach * 0.2) + sway;
          const mx = xb + dir * len * 0.5;
          const my = y0 - len * 0.35;
          return (
            <g key={j}>
              <path d={`M${xb} ${y0} Q${mx} ${my} ${ex} ${ey}`} strokeWidth={w * 0.32 * (1 - j * 0.08)} />
              <path d={`M${ex} ${ey} l${dir * 40} ${-30 + reach * 50} M${ex} ${ey} l${dir * 50} ${10 + reach * 20} M${(xb + ex) / 2} ${(y0 + ey) / 2 - 20} l${dir * 30} ${-60}`} strokeWidth={4} />
            </g>
          );
        });
        return (
          <g key={i}>
            <path d={`M${x - w / 2} 0 Q${x + lean * 0.4} ${-hh * 0.5} ${x + lean} ${-hh} L${x + lean + 4} ${-hh} Q${x + lean * 0.4 + w * 0.3} ${-hh * 0.5} ${x + w / 2} 0 Z`} fill={c} stroke="none" />
            {branches}
          </g>
        );
      })}
    </g>
  );
};

/** Rows of corn, head high, swaying. */
export const Corn: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly t: number; readonly h?: number; readonly seed?: number; readonly tone?: string }> = ({
  x0,
  x1,
  light,
  t,
  h = 420,
  seed = 0,
  tone = "#6a7a3a",
}) => {
  const n = Math.ceil((x1 - x0) / 34);
  const c1 = lit(tone, light);
  const c2 = lit(darken(tone, 0.25), light);
  const c3 = lit("#a89a58", light);
  return (
    <g>
      <rect x={x0} y={-h * 0.55} width={x1 - x0} height={h * 0.55} fill={c2} />
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * 34 + hash(i + seed) * 20;
        const hh = h * (0.85 + hash(i * 1.7 + seed) * 0.3);
        const sw = noise(t * 0.6 + i * 0.13, seed) * 18;
        const col = i % 3 === 0 ? c2 : c1;
        return (
          <g key={i}>
            <path d={`M${x} 0 Q${x + sw * 0.3} ${-hh * 0.5} ${x + sw} ${-hh}`} stroke={col} strokeWidth={7} fill="none" />
            <path d={`M${x + sw * 0.4} ${-hh * 0.45} q-60 -10 -90 30 M${x + sw * 0.55} ${-hh * 0.62} q60 -20 95 20 M${x + sw * 0.75} ${-hh * 0.8} q-50 -20 -70 10`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d={`M${x + sw} ${-hh} l-8 -40 M${x + sw} ${-hh} l10 -36`} stroke={c3} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** A farm silo: ribbed cylinder, domed cap, cage ladder; a cellar hatch at its foot. */
export const Silo: React.FC<{ readonly x: number; readonly light: Light; readonly h?: number; readonly w?: number; readonly hatch?: number; readonly hatchGlow?: number }> = ({
  x,
  light,
  h = 2600,
  w = 760,
  hatch = 0,
  hatchGlow = 0,
}) => {
  const body = lit("#8a8a84", light);
  const shade = lit("#5a5a56", light);
  const rust = lit("#6e5038", light);
  const hx = x + w / 2 + 60;
  return (
    <g>
      <rect x={x - w / 2} y={-h} width={w} height={h} fill={body} />
      <rect x={x + w * 0.12} y={-h} width={w * 0.38} height={h} fill={shade} opacity={0.6} />
      <rect x={x - w / 2} y={-h} width={w * 0.1} height={h} fill={lighten(body, 0.08)} opacity={0.5} />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={x - w / 2} y={-h + i * (h / 13)} width={w} height={6} fill={darken(body, 0.3)} />
      ))}
      <path d={`M${x - w / 2 + 120} ${-h * 0.62} q30 160 -10 420 l40 0 q20 -240 -10 -420 Z`} fill={rust} opacity={0.6} />
      <path d={`M${x - w / 2 - 10} ${-h} Q${x} ${-h - w * 0.55} ${x + w / 2 + 10} ${-h} Z`} fill={lit("#9a9a94", light)} />
      <rect x={x - 22} y={-h - w * 0.32} width={44} height={40} fill={shade} />
      <g stroke={lit("#3a3a38", light)} strokeWidth={6} fill="none">
        <path d={`M${x - w / 2 + 60} 0 L${x - w / 2 + 60} ${-h} M${x - w / 2 + 120} 0 L${x - w / 2 + 120} ${-h}`} />
        {Array.from({ length: 40 }, (_, i) => (
          <path key={i} d={`M${x - w / 2 + 60} ${-i * (h / 40)} L${x - w / 2 + 120} ${-i * (h / 40)}`} strokeWidth={4} />
        ))}
      </g>
      {/* cellar hatch: two slanted doors on a concrete curb */}
      <rect x={hx - 20} y={-70} width={300} height={70} fill={lit("#6a6660", light)} />
      {hatchGlow > 0 ? <rect x={hx} y={-74} width={260} height={10} fill="#d8e08a" opacity={hatchGlow} /> : null}
      <path d={pts([[hx, -70], [hx + 130 - hatch * 40, -110 - hatch * 230], [hx + 130, -110 - hatch * 230 + 10], [hx + 130, -70]])} fill={lit("#5a4a3a", light)} />
      <path d={pts([[hx + 130, -70], [hx + 130, -110], [hx + 260, -70]])} fill={lit("#4a3c30", light)} />
      <circle cx={hx + 110} cy={-90} r={6} fill={lit("#2a2420", light)} />
    </g>
  );
};

/** The long, low chicken house: corrugated roof, a ribbon of windows lit from inside. */
export const Coop: React.FC<{ readonly x: number; readonly w?: number; readonly light: Light; readonly lit?: number; readonly t?: number; readonly figureAt?: number | null }> = ({
  x,
  w = 5200,
  light,
  lit: on = 1,
  t = 0,
  figureAt = null,
}) => {
  const h = 420;
  const wall = lit("#8a8070", light);
  const roof = lit("#6a6a66", light);
  const winC = mix(lit("#1a1e1a", light), "#e0f4dc", on * (0.94 + noise(t * 30, 3) * 0.06));
  const nWin = Math.floor(w / 260);
  return (
    <g>
      <rect x={x - w / 2} y={-h} width={w} height={h} fill={wall} />
      {Array.from({ length: Math.floor(w / 60) }, (_, i) => (
        <rect key={i} x={x - w / 2 + i * 60} y={-h} width={4} height={h} fill={darken(wall, 0.2)} opacity={0.5} />
      ))}
      <path d={pts([[x - w / 2 - 60, -h + 10], [x - w / 2 + 120, -h - 200], [x + w / 2 - 120, -h - 200], [x + w / 2 + 60, -h + 10]])} fill={roof} />
      {Array.from({ length: Math.floor(w / 40) }, (_, i) => (
        <path key={i} d={`M${x - w / 2 + 20 + i * 40} ${-h - 190} l-6 190`} stroke={darken(roof, 0.3)} strokeWidth={4} />
      ))}
      {Array.from({ length: nWin }, (_, i) => (
        <rect key={i} x={x - w / 2 + 60 + i * 260} y={-h + 90} width={200} height={110} fill={winC} />
      ))}
      {figureAt !== null ? (
        <g opacity={0.85}>
          <rect x={figureAt - 18} y={-h + 112} width={36} height={88} fill="#141814" rx={14} />
          <circle cx={figureAt} cy={-h + 108} r={16} fill="#141814" />
        </g>
      ) : null}
      {on > 0 ? <rect x={x - w / 2} y={-6} width={w} height={6} fill="#c8e0c0" opacity={on * 0.25} /> : null}
    </g>
  );
};

/** A great brick asylum on a rise: central tower, two wings, a few windows still lit. */
export const Asylum: React.FC<{ readonly x: number; readonly light: Light; readonly t?: number; readonly lit?: number }> = ({ x, light, t = 0, lit: on = 0.6 }) => {
  const brick = lit("#4a3a34", light);
  const dark = lit("#2a2220", light);
  const roof = lit("#22201e", light);
  const W = 4200;
  const win = (wx: number, wy: number, i: number) => {
    const litHere = hash(i * 7.3) > 0.82 ? on * candle(t, i) : 0;
    const broken = hash(i * 3.9) > 0.7;
    return (
      <g key={`${wx}-${wy}`}>
        <rect x={wx} y={wy} width={70} height={130} fill={litHere > 0 ? mix(dark, "#e8c87a", litHere) : lit("#141418", light)} />
        <path d={`M${wx} ${wy + 30} Q${wx + 35} ${wy - 12} ${wx + 70} ${wy + 30}`} fill={brick} />
        {broken && !litHere ? <path d={`M${wx + 10} ${wy + 60} l30 30 l20 -20 l10 40`} stroke={lit("#3a3a40", light)} strokeWidth={4} fill="none" /> : null}
      </g>
    );
  };
  return (
    <g>
      <rect x={x - W / 2} y={-900} width={W} height={900} fill={brick} />
      <path d={pts([[x - W / 2 - 40, -900], [x - W / 2 + 200, -1150], [x + W / 2 - 200, -1150], [x + W / 2 + 40, -900]])} fill={roof} />
      <rect x={x - 420} y={-1700} width={840} height={1700} fill={darken(brick, 0.1)} />
      <path d={pts([[x - 470, -1700], [x, -2400], [x + 470, -1700]])} fill={roof} />
      <rect x={x - 30} y={-2700} width={14} height={340} fill={roof} />
      <circle cx={x} cy={-1450} r={120} fill={lit("#1a1a1c", light)} stroke={lit("#5a4a40", light)} strokeWidth={14} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + s * 1500 - 60} y={-1500} width={120} height={600} fill={roof} />
        </g>
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const col = i % 12;
        const row = Math.floor(i / 12);
        const wx = x - W / 2 + 130 + col * 335 + (col >= 6 ? 120 : 0);
        if (Math.abs(wx + 35 - x) < 480) {
          return null;
        }
        return win(wx, -760 + row * 340, i);
      })}
      {Array.from({ length: 6 }, (_, i) => win(x - 300 + (i % 3) * 230, -1250 + Math.floor(i / 3) * 330, 100 + i))}
      <rect x={x - 110} y={-300} width={220} height={300} fill={lit("#100c0c", light)} />
      <path d={`M${x - 110} -300 Q${x} -380 ${x + 110} -300`} fill={lit("#100c0c", light)} />
    </g>
  );
};

/** A narrow house that is far too tall: thirteen floors of windows. */
export const TallHouse: React.FC<{ readonly x: number; readonly light: Light; readonly t?: number; readonly litFloor?: number }> = ({ x, light, t = 0, litFloor = 9 }) => {
  const wall = lit("#3e3a44", light);
  const trim = lit("#2a2630", light);
  const fh = 300;
  return (
    <g>
      <rect x={x - 380} y={-fh * 13} width={760} height={fh * 13} fill={wall} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={x - 400} y={-fh * i - 14} width={800} height={14} fill={trim} />
      ))}
      <path d={pts([[x - 440, -fh * 13], [x, -fh * 13 - 520], [x + 440, -fh * 13]])} fill={trim} />
      {Array.from({ length: 13 }, (_, i) =>
        [-1, 1].map((s) => {
          const on = i === litFloor && s === 1 ? candle(t, i) : 0;
          return <rect key={`${i}${s}`} x={x + s * 170 - 60} y={-fh * (i + 1) + 70} width={120} height={170} fill={on ? mix(trim, "#e8b866", on) : lit("#121016", light)} />;
        }),
      )}
      <rect x={x - 70} y={-240} width={140} height={240} fill={lit("#1a1418", light)} />
    </g>
  );
};

/** A one-storey roadside motel: a row of doors, a light over each, a tall blank sign. */
export const Motel: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly rooms?: number }> = ({ x, light, t, rooms = 9 }) => {
  const w = rooms * 380;
  const x0 = x - w / 2;
  const wall = lit("#c8b89a", light);
  const signOn = 0.9 + noise(t * 9, 2) * 0.1;
  return (
    <g>
      <rect x={x0} y={-560} width={w} height={560} fill={wall} />
      <rect x={x0 - 60} y={-620} width={w + 120} height={70} fill={lit("#6a3a2a", light)} />
      {Array.from({ length: rooms }, (_, i) => (
        <g key={i}>
          <rect x={x0 + 60 + i * 380} y={-420} width={110} height={420} fill={lit(i % 2 ? "#3a5a6a" : "#5a3a3a", light)} />
          <rect x={x0 + 200 + i * 380} y={-360} width={130} height={110} fill={i === 4 ? mix(lit("#1a1a1a", light), "#f0d090", 0.8) : lit("#22262a", light)} />
          <circle cx={x0 + 115 + i * 380} cy={-470} r={14} fill="#ffe0a0" />
          <Glow x={x0 + 115 + i * 380} y={-470} r={120} color="#ffd890" opacity={0.25} />
        </g>
      ))}
      {/* sign: an arrow and a panel of bulbs, no lettering */}
      <rect x={x0 + w + 200} y={-1500} width={24} height={1500} fill={lit("#3a3a3a", light)} />
      <rect x={x0 + w + 40} y={-1700} width={340} height={260} fill={lit("#2a3a5a", light)} stroke={mix("#000", "#ff4a6a", signOn)} strokeWidth={14} />
      <path d={`M${x0 + w + 20} -1360 l300 0 l0 -40 l90 80 l-90 80 l0 -40 l-300 0 Z`} fill="none" stroke={mix("#000", "#ffb040", signOn)} strokeWidth={12} />
      <Glow x={x0 + w + 210} y={-1570} r={420} color="#ff4a6a" opacity={0.35 * signOn} />
    </g>
  );
};

/** A payphone on a post with its hood light. */
export const Payphone: React.FC<{ readonly x: number; readonly light: Light; readonly on?: number }> = ({ x, light, on = 1 }) => (
  <g>
    <rect x={x - 8} y={-300} width={16} height={300} fill={lit("#4a4a4a", light)} />
    <rect x={x - 70} y={-420} width={140} height={190} fill={lit("#6a6e72", light)} />
    <rect x={x - 80} y={-440} width={160} height={30} fill={lit("#3a5a8a", light)} />
    <rect x={x - 40} y={-390} width={60} height={110} fill={lit("#2a2c2e", light)} />
    <rect x={x + 28} y={-400} width={22} height={70} rx={8} fill={lit("#1a1a1a", light)} />
    {on > 0 ? <Glow x={x} y={-400} r={260} color="#e8f0ff" opacity={0.3 * on} /> : null}
  </g>
);

/** A campfire: logs, a living flame, sparks. Its light is the caller's job. */
export const Campfire: React.FC<{ readonly x: number; readonly t: number; readonly s?: number; readonly light: Light }> = ({ x, t, s = 1, light }) => {
  const fl = (i: number) => noise(t * 3.2 + i, i + 20);
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={190} ry={30} fill={lit("#2a2420", light)} />
      {[-1, 1].map((k) => (
        <rect key={k} x={-150} y={-30} width={300} height={34} rx={14} fill={lit("#4a3424", light)} transform={`rotate(${k * 12})`} />
      ))}
      {[0, 1, 2, 3].map((i) => {
        const hh = 210 + fl(i) * 60 - i * 30;
        const w = 90 - i * 14;
        const ox = (i - 1.5) * 30 + fl(i + 5) * 20;
        return (
          <path
            key={i}
            d={`M${ox - w} -20 Q${ox - w * 0.6} ${-hh * 0.5} ${ox + fl(i + 9) * 30} ${-hh} Q${ox + w * 0.6} ${-hh * 0.5} ${ox + w} -20 Z`}
            fill={["#c8401a", "#f07a28", "#ffb040", "#ffe08a"][i]}
            opacity={0.95}
          />
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const life = (t * 0.6 + hash(i)) % 1;
        return <circle key={`s${i}`} cx={(hash(i * 3) - 0.5) * 160 + noise(t + i, i) * 60 * life} cy={-200 - life * 600} r={4 * (1 - life)} fill="#ffc060" opacity={1 - life} />;
      })}
      <Glow x={0} y={-120} r={700} color="#ff9040" opacity={0.45 + fl(30) * 0.08} />
    </g>
  );
};

/** Mountain backdrop: `rockies` with snow, `hills` soft, `mesa` flat-topped. */
export const Range: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly kind?: "rockies" | "hills" | "mesa"; readonly seed?: number; readonly h?: number; readonly tone?: string }> = ({
  x0,
  x1,
  light,
  kind = "rockies",
  seed = 0,
  h = 3000,
  tone = "#4a5468",
}) => {
  const n = 18;
  const step = (x1 - x0) / n;
  const P: [number, number][] = [[x0, 0]];
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    const r = hash(i * 2.7 + seed);
    const y = kind === "mesa" ? (r > 0.45 ? -h * 0.55 : -h * 0.15) : -h * (0.35 + r * 0.65) * (kind === "hills" ? 0.45 : 1);
    if (kind === "mesa" && i > 0) {
      P.push([x - step * 0.3, P[P.length - 1][1]]);
    }
    P.push([x, y]);
  }
  P.push([x1, 0]);
  const body = lit(tone, light);
  return (
    <g>
      <path d={pts(P) + " Z"} fill={body} />
      {kind === "rockies"
        ? P.slice(1, -1).map(([x, y], i) =>
            y < -h * 0.7 ? <path key={i} d={pts([[x - 260, y + 300], [x, y], [x + 240, y + 280], [x + 80, y + 220], [x - 60, y + 300]]) + " Z"} fill={lit("#e8ecf0", light)} /> : null,
          )
        : null}
    </g>
  );
};

/** A palm tree for the Florida leg. */
export const Palm: React.FC<{ readonly x: number; readonly light: Light; readonly h?: number; readonly t?: number; readonly seed?: number }> = ({ x, light, h = 1400, t = 0, seed = 0 }) => {
  const c = lit("#3a5a3a", light);
  const tr = lit("#6a5a44", light);
  const lean = 120 + hash(seed) * 120;
  const sw = noise(t * 0.4, seed) * 20;
  return (
    <g>
      <path d={`M${x - 20} 0 Q${x + lean * 0.3} ${-h * 0.5} ${x + lean} ${-h} L${x + lean + 26} ${-h} Q${x + lean * 0.3 + 30} ${-h * 0.5} ${x + 20} 0 Z`} fill={tr} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const ex = x + lean + Math.cos(a) * 420 + sw;
        const ey = -h + Math.sin(a) * 140 + 160;
        return <path key={i} d={`M${x + lean + 12} ${-h} Q${(x + lean + ex) / 2} ${-h - 140} ${ex} ${ey}`} stroke={c} strokeWidth={46} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Flat ground with a road running across it, and its dashes. */
export const Road: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly dirt?: boolean; readonly w?: number }> = ({ x0, x1, light, dirt = false, w = 60 }) => (
  <g>
    <rect x={x0} y={-4} width={x1 - x0} height={w} fill={lit(dirt ? "#5a4a38" : "#2e2e30", light)} />
    {dirt ? null : Array.from({ length: Math.ceil((x1 - x0) / 600) }, (_, i) => <rect key={i} x={x0 + i * 600} y={w / 2 - 6} width={300} height={6} fill={lit("#c8b060", light)} />)}
  </g>
);

/** Telephone poles marching away along a road. */
export const Poles: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly gap?: number }> = ({ x0, x1, light, gap = 1800 }) => {
  const c = lit("#2a2420", light);
  const n = Math.ceil((x1 - x0) / gap);
  return (
    <g stroke={c} fill="none">
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * gap;
        return (
          <g key={i}>
            <path d={`M${x} 0 L${x} -1500 M${x - 160} -1400 L${x + 160} -1400`} strokeWidth={26} />
            {i + 1 < n ? <path d={`M${x - 150} -1400 Q${x + gap / 2} -1280 ${x + gap - 150} -1400 M${x + 150} -1400 Q${x + gap / 2} -1280 ${x + gap + 150} -1400`} strokeWidth={4} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** The van, as a silhouette on a night road: two hard beams ahead of it. */
export const beams = (x: number, facing: 1 | -1, k: number, len = 3400) =>
  k <= 0 ? null : (
    <path
      d={`M${x + facing * 250} -170 L${x + facing * (250 + len)} ${-420} L${x + facing * (250 + len)} ${40} Z`}
      fill="url(#van-beam)"
      opacity={k}
      style={{ mixBlendMode: "screen" }}
    />
  );

export const BeamDefs: React.FC<{ readonly facing?: 1 | -1 }> = ({ facing = 1 }) => (
  <defs>
    <linearGradient id="van-beam" x1={facing > 0 ? "0" : "1"} y1="0" x2={facing > 0 ? "1" : "0"} y2="0">
      <stop offset="0" stopColor="#fff8e0" stopOpacity={0.75} />
      <stop offset="1" stopColor="#fff8e0" stopOpacity={0} />
    </linearGradient>
  </defs>
);
