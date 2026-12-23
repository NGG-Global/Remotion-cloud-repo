import React from "react";
import geo from "./geo.json";
import { C, Cam, R, Stage, lin, mix, ramp, useDur, useT } from "./kit";

type P = [number, number];
const G = geo as unknown as {
  ussr: {
    land: string;
    su: string;
    borders: string;
    camps: P[];
    cities: Record<string, P>;
  };
  caucasus: { land: string; borders: string; cities: Record<string, P> };
  bering: { land: string; grat: string };
};

const Water: React.FC<{ d: string; tone?: string }> = ({
  d,
  tone = "#3c352c",
}) => (
  <g fill="none" stroke={tone} strokeLinejoin="round">
    {[22, 15, 9, 4].map((w, i) => (
      <path key={w} d={d} strokeWidth={w} opacity={0.16 + i * 0.07} />
    ))}
  </g>
);

const Empire: React.FC<{ su?: string }> = ({ su = "#4a4135" }) => (
  <g>
    <Water d={G.ussr.land} />
    <path d={G.ussr.land} fill="#29231d" />
    <path
      d={G.ussr.su}
      fill={su}
      stroke={C.bone}
      strokeOpacity={0.45}
      strokeWidth={1}
    />
  </g>
);

const Ping: React.FC<{
  p: P;
  t: number;
  at: number;
  r?: number;
  color?: string;
}> = ({ p, t, at, r = 5, color = C.red }) => {
  const k = ramp(t, at, at + 0.5);
  const w = lin(t, at, at + 1.6);
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r={r * k} fill={color} />
      <circle
        cx={p[0]}
        cy={p[1]}
        r={r + w * 34}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        opacity={t > at ? (1 - w) * 0.8 : 0}
      />
    </g>
  );
};

/** Birth in a village on the Black Sea coast, then the road to Baku. */
export const MapBirth: React.FC = () => {
  const t = useT();
  const z = ramp(t, 0.2, 4.6);
  const near = ramp(t, 3.2, 4.8);
  const f = G.ussr.cities.georgia;
  const c = G.caucasus.cities;
  const route = `M${c.merkheuli} C${c.merkheuli[0] + 130},${c.merkheuli[1] + 150} ${c.tiflis[0] - 60},${c.tiflis[1] - 50} ${c.tiflis} S${c.baku[0] - 130},${c.baku[1] - 30} ${c.baku}`;
  const go = ramp(t, 9.4, 12.6);
  const pan = ramp(t, 8.6, 13);
  return (
    <Stage>
      <svg
        viewBox="0 0 1280 720"
        width={1280}
        height={720}
        style={{ position: "absolute" }}
      >
        <g
          opacity={1 - near}
          transform={`translate(${mix(0, 640, z)},${mix(0, 360, z)}) rotate(${mix(0, -45, z)}) scale(${mix(1, 7, z)}) translate(${mix(0, -f[0], z)},${mix(0, -f[1], z)})`}
        >
          <Empire />
        </g>
        <g
          opacity={near}
          transform={`translate(640,360) scale(${mix(1.25, 1.02, pan)}) translate(${mix(-480, -690, pan)},${mix(-300, -400, pan)})`}
        >
          <rect x={-200} y={-200} width={1800} height={1200} fill={C.ink} />
          <Water d={G.caucasus.land} />
          <path
            d={G.caucasus.land}
            fill="#4a4135"
            stroke={C.bone}
            strokeOpacity={0.6}
            strokeWidth={1.2}
          />
          {Array.from({ length: 120 }, (_, i) => {
            // Greater Caucasus ridge, drawn as hachures from the Black Sea to the Caspian.
            const k = i / 119;
            const x = mix(210, 1060, k) + (R(`rx${i}`) - 0.5) * 40;
            const y =
              mix(95, 470, k) + Math.sin(k * 5) * 14 + (R(`ry${i}`) - 0.5) * 70;
            const s = 5 + R(`rs${i}`) * 11;
            return (
              <path
                key={i}
                d={`M${x - s},${y + s * 0.8} L${x},${y - s * 0.7} L${x + s},${y + s * 0.8}`}
                fill="none"
                stroke="#15110d"
                strokeOpacity={0.55}
                strokeWidth={1.8}
              />
            );
          })}
          <path
            d={route}
            fill="none"
            stroke={C.red}
            strokeWidth={3.4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - go}
          />
          <Ping p={c.merkheuli} t={t} at={4.6} r={7} />
          <Ping p={c.baku} t={t} at={12.3} r={7} />
        </g>
      </svg>
    </Stage>
  );
};

/** Camps light up across the country. In the amnesty reprise most go dark again and the red ones remain. */
export const MapCamps: React.FC<{ reprise?: boolean }> = ({ reprise }) => {
  const t = useT();
  const all: P[] = [];
  G.ussr.camps.forEach((p, i) => {
    all.push(p);
    for (let j = 0; j < 7; j++)
      all.push([
        p[0] + (R(`cx${i}-${j}`) - 0.5) * 58,
        p[1] + (R(`cy${i}-${j}`) - 0.5) * 40,
      ]);
  });
  return (
    <Stage>
      <Cam
        from={reprise ? 1.12 : 1.02}
        to={reprise ? 1.02 : 1.14}
        origin="50% 45%"
      >
        <svg viewBox="0 0 1280 720" width={1280} height={720}>
          <defs>
            <clipPath id="su">
              <path d={G.ussr.su} />
            </clipPath>
          </defs>
          <Empire su="#3b342a" />
          <path
            d={G.ussr.borders}
            fill="none"
            stroke={C.bone}
            strokeOpacity={0.12}
          />
          <g clipPath="url(#su)">
            {all.map((p, i) => {
              const main = i % 8 === 0;
              const political = i % 3 === 0;
              const at =
                0.4 +
                (Math.hypot(
                  p[0] - G.ussr.cities.moscow[0],
                  p[1] - G.ussr.cities.moscow[1],
                ) /
                  1000) *
                  4.4 +
                R(`a${i}`) * 0.7;
              const on = reprise ? 1 : lin(t, at, at + 0.35);
              const off =
                reprise && !political
                  ? 1 - lin(t, 0.8 + R(`o${i}`) * 4.2, 1.3 + R(`o${i}`) * 4.2)
                  : 1;
              const flash = reprise
                ? 0
                : Math.max(0, 1 - Math.abs(t - at - 0.3) * 2);
              return (
                <g key={i} opacity={on * Math.max(off, 0.07)}>
                  <circle
                    cx={p[0]}
                    cy={p[1]}
                    r={(main ? 11 : 6) + flash * 10}
                    fill={C.red}
                    opacity={0.22}
                  />
                  <circle
                    cx={p[0]}
                    cy={p[1]}
                    r={main ? 3.6 : 1.9}
                    fill={political || !reprise ? "#d8493a" : C.glow}
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </Cam>
    </Stage>
  );
};

/** Whole peoples moved east: Chechens and Ingush first, then the Crimean Tatars. */
export const MapDeport: React.FC = () => {
  const t = useT();
  const c = G.ussr.cities;
  const flows: [P, P, number, number][] = [
    [c.grozny, c.kaz1, 1.2, -70],
    [c.grozny, c.kaz2, 1.6, 40],
    [c.nazran, c.kaz3, 2.0, -40],
    [c.nazran, c.frunze, 2.3, 60],
    [c.crimea, c.tashkent, 3.8, 90],
    [c.crimea, c.samarkand, 4.1, 120],
    [c.crimea, c.ural, 4.5, -60],
    [c.crimea, c.mari, 4.8, -40],
  ];
  const k = lin(t, 0, useDur());
  return (
    <Stage>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        <g
          transform={`translate(640,360) scale(${mix(1.75, 1.95, k)}) translate(${mix(-330, -400, k)},-440)`}
        >
          <Empire su="#453c31" />
          <path
            d={G.ussr.borders}
            fill="none"
            stroke={C.bone}
            strokeOpacity={0.16}
            strokeWidth={0.8}
          />
          {flows.map(([a, b, at, bend], i) => {
            const m: P = [
              (a[0] + b[0]) / 2 + bend * 0.2,
              (a[1] + b[1]) / 2 - bend,
            ];
            const go = ramp(t, at, at + 3);
            const q = (u: number): P =>
              [0, 1].map(
                (n) =>
                  (1 - u) ** 2 * a[n] + 2 * u * (1 - u) * m[n] + u * u * b[n],
              ) as P;
            return (
              <g key={i}>
                <path
                  d={`M${a} Q${m} ${b}`}
                  fill="none"
                  stroke={C.red}
                  strokeOpacity={0.35}
                  strokeWidth={1.4}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - go}
                />
                {Array.from({ length: 16 }, (_, j) => {
                  // Each dash is a wagon, following the one before it.
                  const u = ((t - at) * 0.17 - j * 0.026) % 1.35;
                  if (t < at || u <= 0 || u >= 1) return null;
                  const p = q(u),
                    n = q(Math.min(1, u + 0.01));
                  const ang =
                    (Math.atan2(n[1] - p[1], n[0] - p[0]) * 180) / Math.PI;
                  return (
                    <rect
                      key={j}
                      x={-3}
                      y={-1.5}
                      width={6}
                      height={3}
                      fill={C.bone}
                      transform={`translate(${p}) rotate(${ang})`}
                    />
                  );
                })}
                <circle
                  cx={b[0]}
                  cy={b[1]}
                  r={3.4 * ramp(t, at + 2.8, at + 3.4)}
                  fill={C.bone}
                  opacity={0.85}
                />
              </g>
            );
          })}
          {[c.grozny, c.crimea].map((p, i) => (
            <Ping key={i} p={p} t={t} at={i ? 3.4 : 0.7} r={5} />
          ))}
        </g>
      </svg>
    </Stage>
  );
};

export const BeringArt: React.FC = () => (
  <g>
    <rect width={1280} height={720} fill="#e2d7b6" />
    <path
      d={G.bering.grat}
      fill="none"
      stroke="#4a4234"
      strokeOpacity={0.35}
      strokeWidth={0.8}
    />
    <Water d={G.bering.land} tone="#4a4234" />
    <path d={G.bering.land} fill="#94804f" stroke="#2a2016" strokeWidth={1.8} />
  </g>
);
