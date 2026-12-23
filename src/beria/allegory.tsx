import React from "react";
import { Img, staticFile } from "remotion";
import {
  C,
  Cam,
  Lines,
  Person,
  R,
  Stage,
  lin,
  mix,
  ramp,
  useDur,
  useT,
} from "./kit";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    viewBox="0 0 1280 720"
    width={1280}
    height={720}
    style={{ position: "absolute" }}
  >
    {children}
  </svg>
);
const KINDS = ["man", "woman", "cap", "man", "woman"] as const;

/** An apartment block at night. A car arrives; windows go dark one after another, except the one they came for. */
export const Windows: React.FC = () => {
  const t = useT(),
    d = useDur();
  const beam = ramp(t, 0.3, d * 0.55);
  return (
    <Stage bg="#0d0d10" vignette={0.75}>
      <Cam from={1} to={1.12} origin="62% 38%">
        <Svg>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b0c10" />
              <stop offset="1" stopColor="#23211f" />
            </linearGradient>
            <radialGradient id="hl">
              <stop offset="0" stopColor="#ffe6b0" stopOpacity=".5" />
              <stop offset="1" stopColor="#ffe6b0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={1280} height={720} fill="url(#sky)" />
          <rect x={150} y={50} width={980} height={600} fill="#1b1917" />
          <rect x={135} y={38} width={1010} height={18} fill="#26231f" />
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 11 }, (_, c) => {
              const id = r * 11 + c,
                target = r === 1 && c === 7;
              const lit = R(`l${id}`) > 0.42 || target;
              const off = target
                ? 0
                : lin(
                    t,
                    0.5 + R(`f${id}`) * d * 0.72,
                    0.6 + R(`f${id}`) * d * 0.72,
                  );
              const x = 182 + c * 84,
                y = 84 + r * 108;
              return (
                <g key={id}>
                  <rect
                    x={x - 5}
                    y={y - 5}
                    width={60}
                    height={80}
                    fill="#131110"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={50}
                    height={70}
                    fill={lit ? (target ? "#ffd58c" : "#d9a968") : "#0e0d0e"}
                    opacity={lit ? 1 - off * 0.96 : 1}
                  />
                  {target && (
                    <g clipPath="url(#tw)">
                      <Person
                        x={x + mix(18, 30, lin(t, 0, d))}
                        y={y + 128}
                        s={0.6}
                        kind="man"
                        fill="#22160c"
                      />
                    </g>
                  )}
                  {target && (
                    <clipPath id="tw">
                      <rect x={x} y={y} width={50} height={70} />
                    </clipPath>
                  )}
                  <path
                    d={`M${x + 25},${y}v70M${x},${y + 26}h50`}
                    stroke="#131110"
                    strokeWidth={3.4}
                  />
                </g>
              );
            }),
          )}
          <rect x={0} y={640} width={1280} height={90} fill="#121110" />
          <rect
            x={610}
            y={548}
            width={62}
            height={104}
            fill="#0a0909"
            stroke="#2b2722"
            strokeWidth={5}
          />
          <ellipse
            cx={mix(-200, 560, beam)}
            cy={655}
            rx={270}
            ry={46}
            fill="url(#hl)"
          />
          <g transform={`translate(${mix(-380, 330, beam)},614)`}>
            <path
              d="M0,52 C-2,28 8,24 44,20 C64,-8 78,-12 122,-12 C156,-12 168,0 182,20 C220,22 236,30 238,52Z"
              fill="#050505"
            />
            <path
              d="M62,18 C74,-2 84,-5 104,-5 L104,18Z M112,-5 C146,-6 156,2 168,18 L112,18Z"
              fill="#1c1c1f"
            />
            <circle cx={52} cy={54} r={18} fill="#020202" />
            <circle cx={190} cy={54} r={18} fill="#020202" />
            <circle cx={235} cy={34} r={6} fill="#ffeec4" />
          </g>
          {[0, 1].map((i) => {
            const w = ramp(t, d * 0.6 + i * 0.3, d * 0.6 + 2.2 + i * 0.3);
            return w > 0 && w < 1 ? (
              <Person
                key={i}
                x={mix(500, 640, w) - i * 16}
                y={656 + i * 3}
                s={0.44}
                kind="officer"
                fill="#030303"
              />
            ) : null;
          })}
        </Svg>
      </Cam>
    </Stage>
  );
};

/** A closed door at the end of a corridor. `shut` ends with the light going out. */
export const Door: React.FC<{ shut?: boolean }> = ({ shut }) => {
  const t = useT(),
    d = useDur();
  const l = shut ? 1 - ramp(t, d - 2.6, d - 0.6) : ramp(t, 0.2, 1.8);
  const pass = Math.max(
    0,
    1 - Math.abs(lin(t, d * 0.35, d * 0.75) * 2 - 1) * 1.4,
  );
  return (
    <Stage bg="#070605" vignette={0.8}>
      <Cam from={1} to={shut ? 0.9 : 1.32} origin="50% 56%">
        <Svg>
          <path d="M-100,-80 L500,170 L500,560 L-100,830Z" fill="#15110d" />
          <path d="M1380,-80 L780,170 L780,560 L1380,830Z" fill="#120f0b" />
          <path d="M-100,-80 L1380,-80 L780,170 L500,170Z" fill="#0b0907" />
          <path d="M-100,830 L1380,830 L780,560 L500,560Z" fill="#1b1510" />
          <path d="M-100,330 L500,390 L500,560 L-100,830Z" fill="#1c130e" />
          <path d="M1380,330 L780,390 L780,560 L1380,830Z" fill="#180f0b" />
          <rect x={500} y={170} width={280} height={390} fill="#100d0a" />
          <path
            d={`M568,560 L712,560 L${712 + 250},830 L${568 - 250},830Z`}
            fill={C.glow}
            opacity={0.17 * l * (1 - pass * 0.6)}
          />
          <rect
            x={562}
            y={236}
            width={156}
            height={324}
            fill={C.glow}
            opacity={0.75 * l}
          />
          <rect x={566} y={240} width={148} height={314} fill="#21160f" />
          {[
            [580, 256, 120, 110],
            [580, 382, 120, 156],
          ].map(([x, y, w, h]) => (
            <rect
              key={y}
              x={x}
              y={y}
              width={w}
              height={h}
              fill="none"
              stroke="#38271a"
              strokeWidth={3}
            />
          ))}
          <circle cx={702} cy={402} r={5} fill="#b08d56" />
          <rect
            x={mix(560, 700, lin(t, d * 0.35, d * 0.75))}
            y={553}
            width={34}
            height={8}
            fill="#000"
            opacity={pass}
          />
          <rect
            x={534}
            y={150}
            width={212}
            height={430}
            fill="none"
            stroke="#1f1812"
            strokeWidth={14}
          />
        </Svg>
      </Cam>
    </Stage>
  );
};

/** Acquaintance as evidence: suspicion travels along ordinary ties until everyone is marked. */
export const Network: React.FC = () => {
  const t = useT(),
    d = useDur();
  const N = 34;
  const p = Array.from({ length: N }, (_, i) => {
    const col = i % 9,
      row = Math.floor(i / 9);
    return {
      x: 110 + col * 134 + (row % 2) * 62 + (R(`nx${i}`) - 0.5) * 40,
      y: 200 + row * 152 + (R(`ny${i}`) - 0.5) * 26,
    };
  });
  const E: [number, number][] = [];
  p.forEach((a, i) =>
    p.forEach((b, j) => {
      if (
        j > i &&
        Math.hypot(a.x - b.x, a.y - b.y) < 184 &&
        R(`e${i}-${j}`) > 0.36
      )
        E.push([i, j]);
    }),
  );
  const depth = Array(N).fill(99);
  depth[13] = 0;
  for (let k = 0; k < 14; k++)
    E.forEach(([a, b]) => {
      depth[a] = Math.min(depth[a], depth[b] + 1);
      depth[b] = Math.min(depth[b], depth[a] + 1);
    });
  const at = (i: number) =>
    depth[i] > 90 ? 99 : 2.4 + (depth[i] / 7) * (d - 5);
  return (
    <Stage>
      <Cam from={1.5} to={1} origin="46% 46%">
        <Svg>
          {E.map(([a, b], i) => {
            const s = depth[a] <= depth[b] ? [a, b] : [b, a];
            const k = lin(t, at(s[0]) + 0.2, at(s[0]) + 1.2);
            const A = p[s[0]],
              B = p[s[1]];
            return (
              <g key={i} strokeLinecap="round">
                <path
                  d={`M${A.x},${A.y - 38} L${B.x},${B.y - 38}`}
                  stroke={C.dim}
                  strokeOpacity={0.32}
                  strokeWidth={1.4}
                />
                <path
                  d={`M${A.x},${A.y - 38} L${mix(A.x, B.x, k)},${mix(A.y, B.y, k) - 38}`}
                  stroke={C.red}
                  strokeWidth={2.4}
                  opacity={k > 0 ? 0.9 : 0}
                />
              </g>
            );
          })}
          {p.map((q, i) => {
            const m = ramp(t, at(i), at(i) + 0.5);
            return (
              <g key={i}>
                <Person
                  x={q.x}
                  y={q.y}
                  s={0.46}
                  kind={KINDS[i % 5]}
                  fill="#0d0b09"
                  o={0.9}
                />
                <Person
                  x={q.x}
                  y={q.y}
                  s={0.44}
                  kind={KINDS[i % 5]}
                  fill={C.bone}
                  o={1 - m}
                />
                <Person
                  x={q.x}
                  y={q.y}
                  s={0.44}
                  kind={KINDS[i % 5]}
                  fill="#c23324"
                  o={m}
                />
              </g>
            );
          })}
        </Svg>
      </Cam>
    </Stage>
  );
};

/** Card-index drawers without end. One slides open. */
export const Drawers: React.FC = () => {
  const t = useT(),
    d = useDur();
  const open = ramp(t, 1.2, 3.4);
  const w = 150,
    h = 88;
  return (
    <Stage vignette={0.8}>
      <Cam from={2.1} to={0.86} origin="50% 50%">
        <Svg>
          <defs>
            <linearGradient id="dr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a3524" />
              <stop offset="1" stopColor="#2c1e14" />
            </linearGradient>
          </defs>
          <rect x={-300} y={-200} width={1900} height={1200} fill="#120c08" />
          {Array.from({ length: 12 }, (_, r) =>
            Array.from({ length: 13 }, (_, c) => {
              const x = 640 - w / 2 + (c - 6) * (w + 8),
                y = 360 - h / 2 + (r - 5) * (h + 8),
                hit = c === 6 && r === 5;
              const pop = hit
                ? open
                : ramp(
                    t,
                    4 + R(`dp${r}${c}`) * (d - 4),
                    5 + R(`dp${r}${c}`) * (d - 4),
                  ) * (R(`dq${r}-${c}`) > 0.72 ? 0.7 : 0);
              return (
                <g key={`${r}-${c}`}>
                  <rect x={x} y={y} width={w} height={h} fill="#080504" />
                  {pop > 0 &&
                    Array.from({ length: 7 }, (_, i) => (
                      <rect
                        key={i}
                        x={x + 8}
                        y={y + 4 - pop * (24 - i * 3)}
                        width={w - 16}
                        height={40}
                        fill={i % 3 ? "#cbbd98" : "#b8a985"}
                        stroke="#5b4e38"
                        strokeWidth={0.8}
                      />
                    ))}
                  <g transform={`translate(0,${pop * 26})`}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      fill="url(#dr)"
                      stroke="#15100b"
                      strokeWidth={2}
                    />
                    <rect
                      x={x + 38}
                      y={y + 18}
                      width={w - 76}
                      height={22}
                      fill="#cfc19c"
                      stroke="#8d6f41"
                      strokeWidth={2.4}
                    />
                    <rect
                      x={x + 46}
                      y={y + 27}
                      width={(w - 92) * (0.5 + R(`dl${r}${c}`) * 0.5)}
                      height={3.4}
                      fill="#4c4030"
                    />
                    <path
                      d={`M${x + w / 2 - 15},${y + 56} q15,20 30,0`}
                      fill="none"
                      stroke="#a5834e"
                      strokeWidth={4.6}
                    />
                  </g>
                </g>
              );
            }),
          )}
        </Svg>
      </Cam>
    </Stage>
  );
};

/** One commissariat, four instruments: guard, listening, police, wire. */
export const Tree: React.FC = () => {
  const t = useT();
  const xs = [220, 500, 780, 1060];
  const icons = [
    <path
      key="s"
      d="M0,-34 L28,-22 L26,8 C22,26 8,36 0,40 C-8,36 -22,26 -26,8 L-28,-22Z"
    />,
    <g key="e">
      <path
        d="M-40,0 C-20,-28 20,-28 40,0 C20,28 -20,28 -40,0Z"
        fill="none"
        stroke={C.bone}
        strokeWidth={6}
      />
      <circle r={12} />
    </g>,
    <path
      key="b"
      d="M0,-36 L10,-12 L36,-11 L15,5 L23,31 L0,16 L-23,31 L-15,5 L-36,-11 L-10,-12Z"
    />,
    <g key="w" fill="none" stroke={C.bone} strokeWidth={5}>
      <path d="M-42,-16 H42 M-42,14 H42" />
      {[-26, 0, 26].map((x) => (
        <path
          key={x}
          d={`M${x - 7},-25 L${x + 7},-7 M${x + 7},-25 L${x - 7},-7 M${x - 7},5 L${x + 7},23 M${x + 7},5 L${x - 7},23`}
          strokeWidth={3.6}
        />
      ))}
    </g>,
  ];
  return (
    <Stage>
      <Cam from={1.08} to={1}>
        <Svg>
          {xs.map((x, i) => {
            const k = ramp(t, 1 + i * 0.95, 2 + i * 0.95);
            return (
              <g key={i}>
                <path
                  d={`M640,262 V330 H${x} V430`}
                  fill="none"
                  stroke={C.red}
                  strokeWidth={4}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - k}
                />
                <g
                  transform={`translate(${x},${mix(520, 500, k)})`}
                  opacity={k}
                  fill={C.bone}
                >
                  <rect
                    x={-84}
                    y={-70}
                    width={168}
                    height={140}
                    fill="#2b241c"
                    stroke={C.bone}
                    strokeOpacity={0.5}
                    strokeWidth={2}
                  />
                  {icons[i]}
                </g>
              </g>
            );
          })}
          <rect
            x={530}
            y={110}
            width={220}
            height={152}
            fill="#2b241c"
            stroke={C.bone}
            strokeWidth={3}
          />
          <Person x={640} y={252} s={0.64} kind="officer" />
        </Svg>
      </Cam>
    </Stage>
  );
};

/** Nobody can tell where the line is: it is redrawn around a man who has not moved. */
export const Boundary: React.FC = () => {
  const t = useT(),
    d = useDur();
  const shapes = [
    [440, 560, 330, 60],
    [860, 590, 300, 56],
    [640, 640, 520, 52],
    [700, 600, 190, 40],
    [640, 598, 96, 27],
  ];
  const s = lin(t, 0.4, d - 1.2) * (shapes.length - 1);
  const i = Math.min(shapes.length - 2, Math.floor(s)),
    k = ramp(s - i, 0.45, 1);
  const q = shapes[i].map((v, n) => mix(v, shapes[i + 1][n], k));
  const inside = ((640 - q[0]) / q[2]) ** 2 + ((598 - q[1]) / q[3]) ** 2 < 1;
  return (
    <Stage bg="#17130f" vignette={0.7}>
      <Cam from={1} to={1.35} origin="50% 74%">
        <Svg>
          <rect x={-100} y={450} width={1480} height={400} fill="#221c16" />
          {Array.from({ length: 15 }, (_, n) => (
            <path
              key={n}
              d={`M${640 + (n - 7) * 90},450 L${640 + (n - 7) * 420},900`}
              stroke="#2d251d"
              strokeWidth={2}
            />
          ))}
          {[474, 512, 566, 640].map((y) => (
            <path
              key={y}
              d={`M-100,${y}H1380`}
              stroke="#2d251d"
              strokeWidth={2}
            />
          ))}
          <ellipse
            cx={q[0]}
            cy={q[1]}
            rx={q[2]}
            ry={q[3]}
            fill={C.red}
            fillOpacity={inside ? 0.2 : 0.06}
            stroke={C.red}
            strokeWidth={6}
          />
          <path
            d="M640,598 l150,34 l-30,8 l-134,-36Z"
            fill="#000"
            opacity={0.4}
          />
          <Person x={640} y={600} s={1.5} fill={C.bone} />
        </Svg>
      </Cam>
    </Stage>
  );
};

/** 0-21 s. A labour table; behind each row a person; then the row again. */
export const Ledger: React.FC = () => {
  const t = useT(),
    d = useDur();
  const reveal = ramp(t, 5.8, 8.2),
    back = ramp(t, 14.8, 17);
  const rows = 9,
    cols = 6;
  return (
    <Stage bg="#1a1510" vignette={0.75}>
      <Cam from={1.16} to={1.02} y={[30, -10]}>
        <Img
          src={staticFile("tx_wide.jpg")}
          style={{
            position: "absolute",
            width: 1180,
            height: 664,
            left: 50,
            top: 28,
            filter: `brightness(${mix(1, 0.24, reveal * (1 - back))})`,
          }}
        />
        <Svg>
          <g opacity={1 - reveal * (1 - back) * 0.85}>
            {Array.from({ length: rows + 1 }, (_, r) => (
              <path
                key={r}
                d={`M100,${96 + r * 60}H1180`}
                stroke="#574a36"
                strokeWidth={r ? 1.3 : 3}
              />
            ))}
            {Array.from({ length: cols + 1 }, (_, c) => (
              <path
                key={c}
                d={`M${c ? 280 + (c - 1) * 180 : 100},96V636`}
                stroke="#574a36"
                strokeWidth={1.3}
              />
            ))}
            {Array.from({ length: rows }, (_, r) =>
              Array.from({ length: cols }, (_, c) => {
                const at = (r * cols + c) * 0.085;
                if (t < at) return null;
                const x = c ? 280 + (c - 1) * 180 : 100,
                  n = 2 + Math.floor(R(`g${r}${c}`) * 4);
                return c === 0 ? (
                  <Lines
                    key={`${r}${c}`}
                    x={x + 14}
                    y={110 + r * 60}
                    w={140}
                    n={2}
                    gap={16}
                    seed={`lr${r}`}
                    h={5}
                    o={0.8}
                  />
                ) : (
                  <g
                    key={`${r}${c}`}
                    stroke="#3a2f22"
                    strokeWidth={4}
                    strokeLinecap="round"
                  >
                    {Array.from({ length: n }, (_, j) => (
                      <path
                        key={j}
                        d={`M${x + 34 + j * 15},${110 + r * 60} l${(R(`tj${r}${c}${j}`) - 0.5) * 6},32`}
                      />
                    ))}
                    {n > 4 && (
                      <path
                        d={`M${x + 24},${136 + r * 60} l${n * 15 + 8},-20`}
                      />
                    )}
                  </g>
                );
              }),
            )}
          </g>
          {Array.from({ length: 27 }, (_, i) => {
            const r = Math.floor(i / 9),
              c = i % 9,
              on =
                ramp(t, 5.9 + i * 0.09, 6.9 + i * 0.09) *
                (1 - ramp(t, 14.4 + i * 0.05, 15.6 + i * 0.05));
            // Families stay together: a man, a woman and a child in each group of three.
            const kind = (["man", "woman", "child"] as const)[c % 3];
            return (
              <Person
                key={i}
                x={168 + c * 118 + (c % 3) * -16 + 20}
                y={262 + r * 196}
                s={0.82}
                kind={kind}
                o={on}
                fill={i % 2 ? "#e3d8be" : "#cfc2a3"}
              />
            );
          })}
          {back > 0 && (
            <rect
              x={100}
              y={mix(96, 396, ramp(t, 17, d - 0.6))}
              width={1080}
              height={60}
              fill={C.red}
              opacity={0.22 * back}
            />
          )}
        </Svg>
      </Cam>
    </Stage>
  );
};
