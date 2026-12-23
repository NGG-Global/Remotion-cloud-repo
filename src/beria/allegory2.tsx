import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, Cam, Person, R, Stage, lin, mix, ramp, useDur, useT } from "./kit";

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

/** 21,857 marks, one for each person in the 1959 Shelepin note. Drawn one by one, then dimmed. */
export const Count: React.FC = () => {
  const t = useT(),
    d = useDur();
  const ref = useRef<HTMLCanvasElement>(null);
  const N = 21857,
    cols = 197;
  const n = Math.floor(N * lin(t, -0.15, d * 0.72) ** 1.6);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = C.ink;
    g.fillRect(0, 0, 2560, 1440);
    const px = 2560 / cols,
      py = 1440 / Math.ceil(N / cols);
    for (let i = 0; i < n; i++) {
      const x = (i % cols) * px + px / 2,
        y = Math.floor(i / cols) * py + py / 2,
        a = 0.62 + R(i) * 0.38;
      g.fillStyle = `rgba(222,209,180,${a})`;
      g.beginPath();
      g.arc(x, y - 2.6, 1.9, 0, 7);
      g.fill();
      g.fillRect(x - 1.9, y - 0.6, 3.8, 5.2);
    }
  }, [n]);
  return (
    <Stage vignette={0.5}>
      <Cam from={3.4} to={1.3} origin="24% 12%">
        <canvas
          ref={ref}
          width={2560}
          height={1440}
          style={{ width: 1280, height: 720 }}
        />
      </Cam>
    </Stage>
  );
};

/** Fifty years around one empty chair. */
export const Family: React.FC = () => {
  const t = useT(),
    d = useDur();
  const y = lin(t, 0.6, d - 0.8);
  const day = 0.5 + 0.5 * Math.sin(t * 3.1);
  const grow = ramp(y, 0, 0.62);
  const mother = 1 - ramp(y, 0.62, 0.8);
  const kids = ramp(y, 0.5, 0.72);
  return (
    <Stage bg="#1b1712" vignette={0.75}>
      <Cam from={1.02} to={1.2} origin="42% 60%">
        <Svg>
          <rect x={-60} y={-60} width={1400} height={640} fill="#2c251c" />
          <rect x={-60} y={574} width={1400} height={240} fill="#19140f" />
          <rect x={-60} y={560} width={1400} height={14} fill="#3a3024" />
          <rect
            x={880}
            y={110}
            width={210}
            height={250}
            fill={`rgba(${mix(60, 235, day)},${mix(66, 208, day)},${mix(84, 160, day)},.9)`}
          />
          <path
            d="M985,110V360M880,226H1090"
            stroke="#1d1711"
            strokeWidth={9}
          />
          <rect
            x={872}
            y={102}
            width={226}
            height={266}
            fill="none"
            stroke="#1d1711"
            strokeWidth={14}
          />
          <path
            d="M880,574 L1090,574 L900,780 L480,780Z"
            fill="#f0d9a4"
            opacity={0.17 * day}
          />
          <g fill="#0d0a07">
            <rect x={456} y={404} width={9} height={210} />
            <rect x={536} y={404} width={9} height={210} />
            <rect x={456} y={404} width={89} height={13} />
            <rect x={456} y={440} width={89} height={9} />
            <rect x={456} y={476} width={89} height={9} />
            <rect x={448} y={518} width={105} height={13} />
          </g>
          <Person
            x={630}
            y={622}
            s={1.42}
            kind="woman"
            fill="#cdbf9f"
            o={mother}
          />
          <Person
            x={735}
            y={622}
            s={mix(0.98, 1.44, grow)}
            kind={grow > 0.55 ? "man" : "child"}
            fill="#dccfb1"
            o={grow > 0.5 && grow < 0.6 ? 0.85 : 1}
          />
          <Person
            x={372}
            y={622}
            s={mix(0.8, 1.36, grow)}
            kind={grow > 0.55 ? "woman" : "child"}
            fill="#d4c6a6"
          />
          <Person
            x={820}
            y={624}
            s={1.05}
            kind="child"
            fill="#e2d6ba"
            o={kids}
          />
          <Person
            x={296}
            y={624}
            s={0.92}
            kind="child"
            fill="#e2d6ba"
            o={kids}
          />
        </Svg>
      </Cam>
    </Stage>
  );
};

/** Whom can she tell? Every door on the street belongs to the same building. */
export const Doors: React.FC = () => {
  const t = useT(),
    d = useDur();
  const pull = ramp(t, 5.2, 11);
  const doors = [250, 510, 770, 1030];
  const sweep = lin(t, 0.4, 7.6) * 3;
  return (
    <Stage bg="#0e0c0a" vignette={0.7}>
      <Svg>
        <g
          transform={`translate(640,620) scale(${mix(1.3, 0.62, pull)}) translate(-640,-620)`}
        >
          <rect x={-500} y={-420} width={2280} height={1060} fill="#241d16" />
          <rect x={-500} y={-440} width={2280} height={26} fill="#33291f" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 15 }, (_, c) => (
              <g key={`${r}${c}`}>
                <rect
                  x={-430 + c * 150}
                  y={-370 + r * 160}
                  width={76}
                  height={108}
                  fill="#15110d"
                  stroke="#3a2f24"
                  strokeWidth={5}
                />
                {R(`w${r}-${c}`) > 0.84 && (
                  <rect
                    x={-426 + c * 150}
                    y={-366 + r * 160}
                    width={68}
                    height={100}
                    fill="#c99a57"
                    opacity={0.7 * lin(pull, R(`q${c}`) * 0.6, 1)}
                  />
                )}
              </g>
            )),
          )}
          <path
            d="M640,-300 l22,62 66,2 -52,40 18,63 -54,-37 -54,37 18,-63 -52,-40 66,-2Z"
            fill={C.red}
            opacity={ramp(pull, 0.35, 0.9)}
          />
          {doors.map((x, i) => {
            const near =
              Math.max(0, 1 - Math.abs(sweep - i) * 1.3) * (1 - pull);
            return (
              <g key={x}>
                <rect
                  x={x - 66}
                  y={330}
                  width={132}
                  height={290}
                  fill="#120e0a"
                  stroke="#4a3b2b"
                  strokeWidth={9}
                />
                <rect
                  x={x - 54}
                  y={344}
                  width={108}
                  height={276}
                  fill="#2c1f15"
                />
                {[
                  [356, 104],
                  [474, 130],
                ].map(([y, h]) => (
                  <rect
                    key={y}
                    x={x - 42}
                    y={y}
                    width={84}
                    height={h}
                    fill="none"
                    stroke="#45321f"
                    strokeWidth={3}
                  />
                ))}
                <circle cx={x + 42} cy={488} r={5} fill="#b08d56" />
                <rect
                  x={x - 66}
                  y={330}
                  width={132}
                  height={290}
                  fill={C.glow}
                  opacity={near * 0.13}
                />
              </g>
            );
          })}
          <rect x={-500} y={618} width={2280} height={260} fill="#16120e" />
          <path
            d={`M${mix(130, 900, lin(t, 0.4, 7.6))},664 l-120,26 l-26,-3 l136,-28Z`}
            fill="#000"
            opacity={0.5}
          />
          <Person
            x={mix(150, 900, lin(t, 0.4, 7.6))}
            y={664}
            s={0.98}
            kind="woman"
            fill={C.bone}
          />
        </g>
      </Svg>
      <AbsoluteFill
        style={{ background: "#000", opacity: lin(t, d - 2, d) * 0.45 }}
      />
    </Stage>
  );
};

/** The whole table was arranged around one chair. */
export const Table: React.FC = () => {
  const t = useT(),
    d = useDur();
  const go = ramp(t, 2.0, 4.4);
  const seats = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI * (0.06 + (i / 9) * 0.88);
    return { x: 640 - Math.cos(a) * 470, y: 372 + Math.sin(a) * 210, i };
  });
  return (
    <Stage bg="#0f0c0a" vignette={0.8}>
      <Cam from={1.1} to={1.0} origin="50% 40%">
        <Svg>
          <defs>
            <radialGradient id="tl" cx=".5" cy=".2" r=".75">
              <stop offset="0" stopColor="#7a2a1f" />
              <stop offset="1" stopColor="#2d0f0b" />
            </radialGradient>
          </defs>
          <rect x={-80} y={-80} width={1440} height={340} fill="#1c1611" />
          <path
            d={`M640,-60 L${640 - 190},420 L${640 + 190},420Z`}
            fill={C.glow}
            opacity={0.12 + 0.06 * (1 - go)}
          />
          <g fill="#4a3524" transform="translate(-64,40) scale(1.1)">
            <path d="M575,40 C575,6 705,6 705,40 L712,262 L568,262Z" />
            <path
              d="M588,54 C590,28 690,28 692,54 L696,240 L584,240Z"
              fill="#5a1d16"
            />
          </g>
          <Person
            x={640}
            y={352}
            s={1.42}
            kind="officer"
            fill="#d8ccb0"
            o={1 - go}
          />
          <ellipse cx={640} cy={452} rx={450} ry={150} fill="#070505" />
          <ellipse cx={640} cy={438} rx={450} ry={150} fill="url(#tl)" />
          {seats.map(({ x, y, i }) => {
            const turn =
              ramp(t, 4.6 + (i % 4) * 0.7, 6.2 + (i % 4) * 0.7) *
              (i < 5 ? 1 : -1);
            // Three of them step out of the row: the contest for the empty chair.
            const lead = i === 2 ? 0 : i === 5 ? 1 : i === 7 ? 2 : -1;
            const on =
              lead < 0 ? 0 : ramp(t, 12.2 + lead * 0.7, 13.2 + lead * 0.7);
            const fill = mixRed(on),
              sc = 1 + on * 0.1;
            return (
              <g key={i} transform={`translate(${x},${y + 90}) scale(${sc})`}>
                <path
                  d="M-62,130 C-62,30 -46,14 -14,8 L14,8 C46,14 62,30 62,130Z"
                  fill={fill}
                  stroke="#0a0705"
                  strokeWidth={3}
                />
                <path d="M-12,14 L-10,-12 L10,-12 L12,14Z" fill={fill} />
                <g transform={`translate(${turn * 5},0)`}>
                  <ellipse
                    cx={0}
                    cy={-34}
                    rx={22}
                    ry={27}
                    fill={fill}
                    stroke="#0a0705"
                    strokeWidth={2.5}
                  />
                </g>
              </g>
            );
          })}
        </Svg>
      </Cam>
      <AbsoluteFill
        style={{ background: "#000", opacity: lin(t, d - 0.5, d) * 0.4 }}
      />
    </Stage>
  );
};
const mixRed = (k: number) =>
  `rgb(${Math.round(mix(66, 178, k))},${Math.round(mix(53, 42, k))},${Math.round(mix(42, 30, k))})`;

/** Marks go out as a pen crosses the original memo. */
export const Signature: React.FC = () => {
  const t = useT(),
    d = useDur(),
    k = lin(t, 0, d);
  return (
    <Stage bg="#120e0a" vignette={0.75}>
      <Img
        src={staticFile("tx_wood.jpg")}
        style={{ position: "absolute", width: 1600, left: -160, top: -90 }}
      />
      <Img
        src={staticFile("katmemo1.jpg")}
        style={{
          position: "absolute",
          width: 1120,
          left: mix(90, 50, k),
          top: mix(-270, -400, k),
          transform: `rotate(-2deg) scale(${mix(1, 1.12, k)})`,
          boxShadow: "0 20px 60px rgba(0,0,0,.7)",
        }}
      />
    </Stage>
  );
};

const Gear: React.FC<{
  x: number;
  y: number;
  r: number;
  n: number;
  a: number;
  fill: string;
  children?: React.ReactNode;
}> = ({ x, y, r, n, a, fill, children }) => {
  const p = Array.from({ length: n }, (_, i) => {
    const u = (Math.PI * 2) / n,
      b = i * u;
    return [
      [r - 11, b - u * 0.33],
      [r + 11, b - u * 0.18],
      [r + 11, b + u * 0.18],
      [r - 11, b + u * 0.33],
    ]
      .map(
        ([q, h]) =>
          `${(Math.cos(h) * q).toFixed(1)},${(Math.sin(h) * q).toFixed(1)}`,
      )
      .join(" ");
  }).join(" ");
  return (
    <g transform={`translate(${x},${y})`}>
      <g transform={`rotate(${a})`}>
        <polygon points={p} fill={fill} stroke="#0c0906" strokeWidth={3} />
        <circle
          r={r * 0.76}
          fill="none"
          stroke="#0c0906"
          strokeOpacity={0.45}
          strokeWidth={5}
        />
        {[0, 60, 120].map((d) => (
          <rect
            key={d}
            x={-r * 0.7}
            y={-5}
            width={r * 1.4}
            height={10}
            fill="#0c0906"
            opacity={0.3}
            transform={`rotate(${d})`}
          />
        ))}
      </g>
      <circle r={r * 0.5} fill="#1a140f" stroke="#0c0906" strokeWidth={3} />
      {children}
    </g>
  );
};

/** One mechanism turns both wheels: the laboratory and the wire. */
export const Machine: React.FC = () => {
  const t = useT(),
    d = useDur();
  const a = t * 15,
    k = ramp(t, 1.2, 4.6);
  return (
    <Stage bg="#120e0b" vignette={0.75}>
      <Cam from={1.7} to={1} origin="50% 47%">
        <Svg>
          <Gear x={640} y={340} r={150} n={30} a={a} fill="#7d2119">
            <Person x={0} y={62} s={0.6} kind="officer" />
          </Gear>
          <g opacity={0.25 + 0.75 * k}>
            <Gear
              x={395}
              y={340}
              r={95}
              n={19}
              a={-a * (30 / 19) + 9.47}
              fill="#6d5d45"
            />
            <Gear
              x={885}
              y={340}
              r={95}
              n={19}
              a={-a * (30 / 19)}
              fill="#6d5d45"
            />
            <Gear
              x={224}
              y={226}
              r={110}
              n={22}
              a={a * (30 / 22) + 4}
              fill="#94805d"
            >
              <g fill="none" stroke={C.bone} strokeWidth={4}>
                {[0, 60, 120].map((r) => (
                  <ellipse
                    key={r}
                    rx={38}
                    ry={14}
                    transform={`rotate(${r + t * 20})`}
                  />
                ))}
                <circle r={6} fill={C.bone} />
              </g>
            </Gear>
            <Gear
              x={1056}
              y={454}
              r={110}
              n={22}
              a={a * (30 / 22) + 4}
              fill="#94805d"
            >
              <g fill="none" stroke={C.bone} strokeWidth={4}>
                <path d="M-44,-14H44M-44,14H44" />
                {[-24, 0, 24].map((x) => (
                  <path
                    key={x}
                    d={`M${x - 6},-22l12,16m0,-16l-12,16M${x - 6},6l12,16m0,-16l-12,16`}
                    strokeWidth={3}
                  />
                ))}
              </g>
            </Gear>
          </g>
          <AbsoluteFillRect o={lin(t, d - 0.4, d) * 0.3} />
        </Svg>
      </Cam>
    </Stage>
  );
};
const AbsoluteFillRect: React.FC<{ o: number }> = ({ o }) => (
  <rect x={-200} y={-200} width={1700} height={1200} opacity={o} />
);
