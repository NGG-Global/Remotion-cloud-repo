import React from "react";
import { AbsoluteFill } from "remotion";
import { B, Cam, camAt, EASE, EASE_OUT, hash, lerp, noise, ramp, RADIO, useAnalysis, useT } from "../engine";
import { AudTrack } from "../kit/Apps";
import { Blueprint, ringsFrom } from "../kit/Graphics";
import { Icon, IconName } from "../kit/Icons";
import { Grain, StageBg, Vignette } from "../kit/Look";
import { Room } from "../kit/Room";
import { audioSampler, Sampler, speechLike, Wave } from "../kit/Wave";
import { C } from "../theme";
import { Lane } from "./act3";

const VOICE = speechLike(5);

/* ------------------------------------------------------------- into the ground */

const SURFACE = 1240;
const FACILITY = 3060;

export const Underground: React.FC = () => {
  const T = useT();
  const castO = 1 - ramp(T, B(143.6), B(144.2));
  const single = ramp(T, B(143.8), B(144.4));
  const descend = ramp(T, B(148.7), B(153.9), EASE);
  const camY = lerp(540, FACILITY + 120, descend);
  const inRoom = ramp(T, B(153.4), B(154.3));
  const cast = [C.amber, C.teal, C.clipVideo, "#e06c9f"];
  const strata = ["#1b1714", "#221c17", "#1a1613", "#25201b", "#1c1815", "#201b17"];
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <div style={{ position: "absolute", left: 0, top: 540 - camY, width: 1920, height: 4000 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: SURFACE, background: `radial-gradient(ellipse 60% 40% at 50% 14%, ${C.stageLift}, ${C.stage} 70%)` }} />
        {strata.map((c, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: SURFACE + i * 340, width: 1920, height: 340, background: c }}>
            <svg width={1920} height={340} style={{ position: "absolute", left: 0, top: 0 }}>
              <path
                d={`M0 ${6 + 10 * hash(i)} ${Array.from({ length: 21 }, (_, k) => `L${k * 96} ${4 + 14 * hash(i * 31 + k)}`).join(" ")} L1920 0 L0 0 Z`}
                fill="rgba(255,255,255,0.03)"
              />
              {Array.from({ length: 14 }, (_, k) => (
                <circle key={k} cx={hash(i * 17 + k) * 1920} cy={40 + hash(i * 23 + k) * 260} r={3 + 6 * hash(i * 5 + k)} fill="rgba(255,255,255,0.035)" />
              ))}
            </svg>
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, top: SURFACE - 2, width: 1920, height: 4, background: "#5a5048" }} />
        <svg width={220} height={120} style={{ position: "absolute", left: 1320, top: SURFACE - 118 }}>
          <path d="M20 118 V40 H140 V118 Z M140 70 H200 V118 H140 Z" fill="#2a2724" stroke="#4a443e" strokeWidth={3} />
          <rect x={48} y={62} width={30} height={22} fill="#8a7a52" opacity={0.5} />
        </svg>
        <div style={{ position: "absolute", left: 1424, top: SURFACE, width: 26, height: FACILITY - SURFACE - 40, background: "#111", borderLeft: "2px solid #3c3631", borderRight: "2px solid #3c3631" }} />
        <svg width={120} height={FACILITY - SURFACE} style={{ position: "absolute", left: 60, top: SURFACE }}>
          {Array.from({ length: 36 }, (_, k) => (
            <line key={k} x1={0} x2={k % 5 === 0 ? 60 : 30} y1={k * 50} y2={k * 50} stroke="#6a625a" strokeWidth={k % 5 === 0 ? 3 : 2} />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 260,
            top: FACILITY - 60,
            width: 1400,
            height: 360,
            background: C.planBg,
            border: `4px solid ${C.plan}`,
            boxShadow: "inset 0 0 120px rgba(160,190,220,0.12)",
          }}
        >
          {[350, 700, 1050].map((x) => (
            <div key={x} style={{ position: "absolute", left: x, top: 0, width: 4, height: 360, background: C.plan, opacity: 0.6 }} />
          ))}
          {[200, 560, 900, 1230].map((x) => (
            <div key={x} style={{ position: "absolute", left: x - 30, top: 14, width: 60, height: 6, background: "#dfe8f0", boxShadow: "0 0 20px 6px rgba(200,220,240,0.3)" }} />
          ))}
        </div>
      </div>
      {/* the voices, held in frame while the world moves past */}
      {cast.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: 300 + (i % 2) * 700, top: 300 + Math.floor(i / 2) * 240, width: 620, height: 120, opacity: castO }}>
          <Wave width={620} height={120} t0={i} t1={i + 4} sample={speechLike(5 + i * 9)} color={c} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 610, top: 470, width: 700, height: 140, opacity: single }}>
        <Wave width={700} height={140} t0={0} t1={4} sample={VOICE} color={C.amber} />
        {[1, 2].map((k) => (
          <div key={k} style={{ position: "absolute", left: k * 26, top: 0, opacity: 0.22 * inRoom / k }}>
            <Wave width={700} height={140} t0={0} t1={4} sample={VOICE} color={C.amber} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 470, top: 476, opacity: single * (1 - descend) }}>
        <Icon name="mic" size={120} color={C.ink} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the same voice, four places */

const radioShape = (v: number, t: number) => 0.1 + 0.5 * Math.tanh(3 * v) + 0.06 * hash(Math.floor(t * 200));
const cctvShape = (v: number, t: number) => Math.round(v * 5) / 5 * 0.8 + 0.04 * hash(Math.floor(t * 30));
const paShape = (v: number) => 0.2 + v * 0.75;

export const Devices: React.FC = () => {
  const T = useT();
  const cells: { icon: IconName; at: number; shape?: (v: number, t: number) => number; echo?: boolean; color: string }[] = [
    { icon: "ear", at: B(154.94), color: C.ink },
    { icon: "radio", at: B(159.4), shape: radioShape, color: C.sound },
    { icon: "cctv", at: B(161.6), shape: cctvShape, color: C.sound },
    { icon: "horn", at: B(163.2), shape: paShape, echo: true, color: C.sound },
  ];
  const same = ramp(T, B(165.8), B(166.4)) * (1 - ramp(T, B(168.9), B(169.6)));
  const view = camAt(T, [
    { t: B(154.9), x: 960, y: 540, w: 1920 },
    { t: B(173.0), x: 960, y: 540, w: 1920 },
    { t: B(177.3), x: 1440, y: 330, w: 1500 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        {cells.map((c, i) => {
          const x = 150 + (i % 2) * 860;
          const y = 200 + Math.floor(i / 2) * 380;
          const o = ramp(T, c.at - 0.1, c.at + 0.4, EASE_OUT);
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: 760, height: 300, opacity: o }}>
              <div style={{ position: "absolute", left: 0, top: 70 }}>
                <Icon name={c.icon} size={130} color={c.color} draw={ramp(T, c.at - 0.1, c.at + 0.6)} />
              </div>
              <div style={{ position: "absolute", left: 180, top: 60, width: 560, height: 160 }}>
                {c.echo
                  ? [3, 2].map((k) => (
                      <div key={k} style={{ position: "absolute", left: k * 30, top: 0, opacity: 0.18 * (4 - k) }}>
                        <Wave width={560} height={160} t0={0} t1={4} sample={VOICE} shape={c.shape} color={c.color} />
                      </div>
                    ))
                  : null}
                <Wave width={560} height={160} t0={0} t1={4} sample={VOICE} shape={c.shape} color={c.color} cols={c.icon === "cctv" ? 46 : undefined} />
                <Wave width={560} height={160} t0={0} t1={4} sample={VOICE} color="none" stroke={C.amber} opacity={same} />
              </div>
            </div>
          );
        })}
      </Cam>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- making a radio */

const LINE: [number, number] = [B(179.2), B(182.1)];

const Module: React.FC<{ x: number; on: number; kind: "drive" | "eq" | "noise"; T: number }> = ({ x, on, kind, T }) => {
  const w = 440;
  const h = 220;
  const curve = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      let y = 0;
      if (kind === "drive") {
        const v = u * 2 - 1;
        const lin = v;
        const sat = Math.tanh(3 * v) / Math.tanh(3);
        y = lerp(lin, sat, on);
        pts.push(`${20 + u * (w - 40)},${h / 2 - y * (h / 2 - 30)}`);
      } else if (kind === "eq") {
        const f = u;
        const band = Math.exp(-(((f - 0.45) / 0.18) ** 4));
        y = lerp(0.6, band, on);
        pts.push(`${20 + u * (w - 40)},${h - 30 - y * (h - 60)}`);
      }
    }
    return pts.join(" ");
  })();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: w,
        height: h,
        borderRadius: 14,
        background: "#14171c",
        border: `2px solid ${on > 0.5 ? C.sound : "#2a2f37"}`,
        boxShadow: on > 0.5 ? "0 0 40px rgba(159,208,255,0.15)" : "none",
      }}
    >
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        {kind !== "noise" ? (
          <>
            <line x1={20} x2={w - 20} y1={kind === "drive" ? h / 2 : h - 30} y2={kind === "drive" ? h / 2 : h - 30} stroke="#2e343d" strokeWidth={2} />
            <polyline points={curve} fill="none" stroke={on > 0 ? C.sound : C.dim} strokeWidth={4} strokeLinejoin="round" />
          </>
        ) : (
          Array.from({ length: 160 }, (_, i) => {
            const hx = 20 + hash(i * 3 + Math.floor(T * 24) * 0.37) * (w - 40);
            const hy = 20 + hash(i * 7 + 1 + Math.floor(T * 24) * 0.61) * (h - 40);
            return <rect key={i} x={hx} y={hy} width={3} height={3} fill={C.sound} opacity={on * 0.8} />;
          })
        )}
        {kind === "noise" && on < 0.5 ? <line x1={20} x2={w - 20} y1={h / 2} y2={h / 2} stroke={C.dim} strokeWidth={4} /> : null}
      </svg>
    </div>
  );
};

export const RadioDemo: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const drive = ramp(T, B(185.9), B(186.5));
  const eq = ramp(T, B(187.4), B(188.2));
  const stat = ramp(T, B(188.9), B(189.5));
  const walkie = ramp(T, B(191.6), B(192.4));
  const outIn = ramp(T, RADIO.start - 0.5, RADIO.start - 0.1);
  const live = T > RADIO.start - 0.2 && T < RADIO.end + 0.2;
  const s = audioSampler(d, 1.05);
  const fx: Sampler = (a, b) => {
    let v = s(a, b);
    v = lerp(v, Math.tanh(3 * v) / Math.tanh(3), drive);
    v = lerp(v, v * 0.78 + 0.04, eq);
    v = Math.max(v, stat * (0.1 + 0.08 * hash(Math.floor(a * 300))));
    return v;
  };
  const w = 1449;
  return (
    <AbsoluteFill>
      <StageBg />
      <Lane x={180} y={110} w={1560} h={220} color={C.voice}>
        <AudTrack w={w} h={220} t0={LINE[0]} t1={LINE[1]} sample={fx} playhead={T > LINE[0] && T < LINE[1] ? T : undefined} />
      </Lane>
      <div style={{ position: "absolute", left: 180, top: 400, width: 1560, height: 220 }}>
        <Module x={0} on={drive} kind="drive" T={T} />
        <Module x={560} on={eq} kind="eq" T={T} />
        <Module x={1120} on={stat} kind="noise" T={T} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, opacity: outIn }}>
        <Lane x={180} y={700} w={1560} h={220} color={C.sound} icon="radio">
          <AudTrack
            w={w}
            h={220}
            t0={RADIO.start - 0.15}
            t1={RADIO.end + 0.1}
            d={d}
            gain={1.05}
            color={C.sound}
            bg="#1b2129"
            playhead={live ? T : undefined}
            upTo={RADIO.end + 0.1}
          />
        </Lane>
      </div>
      <div style={{ position: "absolute", left: 1770, top: 720, opacity: walkie }}>
        <Icon name="radio" size={120} color={C.ink} />
        <div
          style={{
            position: "absolute",
            left: 54,
            top: 46,
            width: 14,
            height: 14,
            borderRadius: 7,
            background: live ? "#ff4a3a" : "#3a1a18",
            boxShadow: live ? "0 0 18px 6px rgba(255,74,58,0.6)" : "none",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- where the character is */

const LAYERS: { icon: IconName; at: number; sample: Sampler; color: string }[] = [
  { icon: "hum", at: B(194.04), sample: (a) => 0.22 + 0.05 * noise(a * 3, 1), color: "#7f8fa3" },
  { icon: "steps", at: B(194.92), sample: (a) => ((a * 1.8) % 1 < 0.08 ? 0.75 : 0.03), color: "#c9b48a" },
  { icon: "breath", at: B(195.6), sample: (a) => 0.05 + 0.32 * Math.max(0, Math.sin(a * 1.6)) ** 2, color: "#a7c4a0" },
  { icon: "sound", at: B(196.18), sample: (a) => 0.06 + 0.4 * Math.exp(-((a % 2.2) * 1.6)), color: C.sound },
];

export const Place: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const plan = T >= B(197.5);
  if (!plan) {
    return (
      <AbsoluteFill>
        <StageBg />
        <Lane x={180} y={90} w={1560} h={170} color={C.sound} icon="radio">
          <AudTrack w={1449} h={170} t0={RADIO.start - 0.15} t1={RADIO.end + 0.1} d={d} gain={1.05} color={C.sound} bg="#1b2129" />
        </Lane>
        {LAYERS.map((l, i) => {
          const o = ramp(T, l.at - 0.15, l.at + 0.3, EASE_OUT);
          return (
            <Lane key={i} x={180} y={300 + i * 180} w={1560} h={150} color={l.color} icon={l.icon} o={o} shift={(1 - o) * 30}>
              <AudTrack w={1449} h={150} t0={0} t1={8} sample={l.sample} color={l.color} bg="#171a1f" />
            </Lane>
          );
        })}
      </AbsoluteFill>
    );
  }
  const src = { x: 640 + 80 * ramp(T, B(197.6), B(205.8), (p) => p), y: 690 };
  const rings = ringsFrom(T, src.x, src.y, B(197.7), B(206), 0.85, 460, 2.6);
  const view = camAt(T, [
    { t: B(197.5), x: 640, y: 690, w: 1100 },
    { t: B(201.2), x: 700, y: 640, w: 1500 },
    { t: B(205.8), x: 800, y: 450, w: 1800 },
  ]);
  return (
    <AbsoluteFill>
      <Blueprint view={view} base={0.04} rings={rings} grid={0.6}>
        <circle cx={src.x} cy={src.y} r={12} fill={C.amber} />
        <circle cx={src.x} cy={src.y} r={26} fill="none" stroke={C.amber} strokeWidth={2} opacity={0.6} />
      </Blueprint>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- a control room, a corridor, a fault */

export const Rooms: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: B(205.8), x: 300, y: 205, w: 900 },
    { t: B(209.4), x: 310, y: 210, w: 860 },
    { t: B(210.4), x: 800, y: 435, w: 1000 },
    { t: B(212.4), x: 830, y: 435, w: 960 },
    { t: B(213.4), x: 800, y: 450, w: 1800 },
  ]);
  const hum = [
    ...ringsFrom(T, 190, 150, B(205.8), B(211), 0.35, 260, 1.0, C.sound),
    ...ringsFrom(T, 410, 150, B(205.95), B(211), 0.35, 260, 1.0, C.sound),
  ];
  const stepsAt = (k: number) => B(209.9) + k * 0.42;
  const steps: { x: number; y: number; r: number; strength: number; color?: string }[] = [];
  for (let k = 0; k < 8; k++) {
    steps.push(...ringsFrom(T, 560 + k * 70, k % 2 ? 450 : 420, stepsAt(k), stepsAt(k), 1, 520, 1.6, "#c9b48a"));
  }
  const alarmOn = T > B(212.9);
  const alarm = alarmOn
    ? [
        ...ringsFrom(T, 1140, 120, B(213.0), B(219), 0.7, 700, 1.6, C.redGlow),
        ...ringsFrom(T, 300, 760, B(213.35), B(219), 0.7, 700, 1.6, C.redGlow),
      ]
    : [];
  const glitch = T > B(215.7) ? (hash(Math.floor(T * 12)) > 0.6 ? (hash(Math.floor(T * 12) + 3) - 0.5) * 30 : 0) : 0;
  const redWash = alarmOn ? 0.12 + 0.1 * Math.max(0, Math.sin((T - B(213)) * Math.PI * 2.8)) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${glitch}px)` }}>
        <Blueprint view={view} base={0.18} rings={[...hum, ...steps, ...alarm]} grid={0.6}>
          {[190, 410].map((x) => (
            <g key={x} transform={`translate(${x - 40} ${110})`}>
              <foreignObject width={80} height={80}>
                <Icon name="rack" size={80} color={C.plan} stroke={5} />
              </foreignObject>
            </g>
          ))}
          {alarmOn
            ? [
                [1140, 120],
                [300, 760],
              ].map(([x, y]) => (
                <g key={x} transform={`translate(${x - 40} ${y - 40})`}>
                  <foreignObject width={80} height={80}>
                    <Icon name="alarm" size={80} color={C.redGlow} stroke={6} />
                  </foreignObject>
                </g>
              ))
            : null}
        </Blueprint>
      </div>
      <AbsoluteFill style={{ background: C.red, opacity: redWash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- silence */

const BUSY: { icon: IconName; sample: Sampler; color: string }[] = [
  { icon: "radio", sample: speechLike(61, { level: 0.8 }), color: C.sound },
  ...LAYERS.map((l) => ({ icon: l.icon, sample: l.sample, color: l.color })),
];

export const Silence: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: B(218.4), x: 960, y: 540, w: 1920 },
    { t: B(221.2), x: 960, y: 540, w: 1920 },
    { t: B(224.9), x: 960, y: 540, w: 1500 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        {BUSY.map((l, i) => {
          const mute = ramp(T, B(219.0) + i * 0.4, B(219.4) + i * 0.4);
          const keep = i === 0;
          return (
            <Lane key={i} x={180} y={110 + i * 175} w={1560} h={145} color={l.color} icon={l.icon} o={keep ? 1 : 1 - 0.85 * mute}>
              <AudTrack
                w={1449}
                h={145}
                t0={T * 0.6}
                t1={T * 0.6 + 8}
                sample={(a, b) => l.sample(a, b) * (1 - mute)}
                color={l.color}
                bg="#171a1f"
              />
            </Lane>
          );
        })}
      </Cam>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- contact lost */

const TEAM = [
  { x: 1300, y: 210 },
  { x: 1350, y: 250 },
  { x: 1395, y: 205 },
];

export const LostContact: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const appear = ramp(T, B(224.9), B(225.6));
  const cut = B(234.0);
  const dead = T >= cut;
  const tf = dead ? cut : T;
  const dim = ramp(T, cut, cut + 0.2) * (1 - 0.6 * ramp(T, B(236.6), B(237.4)));
  const hi = [ramp(T, B(229.3), B(229.7)), ramp(T, B(230.7), B(231.1)), ramp(T, B(231.94), B(232.3))];
  const chans: { icon: IconName; sample: Sampler; color: string }[] = [
    { icon: "steps", sample: (a) => ((a * 1.9) % 1 < 0.09 ? 0.7 : 0.04), color: "#c9b48a" },
    { icon: "breath", sample: (a) => 0.05 + 0.4 * Math.max(0, Math.sin(a * 2.1)) ** 2, color: "#a7c4a0" },
    { icon: "radio", sample: (a, b) => (noise(a * 0.9, 4) > 0.55 ? speechLike(83, { level: 0.75 })(a, b) : 0.06), color: C.sound },
  ];
  const view = camAt(T, [
    { t: B(224.9), x: 960, y: 540, w: 1920 },
    { t: B(240.4), x: 960, y: 540, w: 1920 },
    { t: B(245.6), x: 760, y: 420, w: 1500 },
  ]);
  const W = 760;
  return (
    <AbsoluteFill style={{ background: "#07090c" }}>
      <Cam view={view}>
        <div style={{ position: "absolute", left: 80, top: 120, width: 820, height: 620, overflow: "hidden", borderRadius: 10, border: "1px solid #1e2732", opacity: appear }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: "scale(0.427)", transformOrigin: "0 0" }}>
            <Blueprint view={{ x: 1340, y: 250, w: 700 }} base={0.45} grid={0.5}>
              {TEAM.map((m, i) => {
                const wob = dead ? 0 : 1;
                const x = m.x + wob * 16 * Math.sin(tf * 0.7 + i * 2);
                const y = m.y + wob * 10 * Math.cos(tf * 0.5 + i);
                const ping = dead ? 0 : (tf * 1.2 + i * 0.3) % 1;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={9} fill={dead ? "#5a6470" : C.teal} />
                    {!dead ? <circle cx={x} cy={y} r={9 + ping * 30} fill="none" stroke={C.teal} strokeWidth={2} opacity={1 - ping} /> : null}
                  </g>
                );
              })}
            </Blueprint>
          </div>
        </div>
        {chans.map((c, i) => (
          <div key={i} style={{ position: "absolute", left: 960, top: 120 + i * 160, width: W + 120, height: 130, opacity: appear }}>
            <div style={{ position: "absolute", left: 0, top: 18 }}>
              <Icon name={c.icon} size={90} color={hi[i] > 0 && !dead ? c.color : "#4a5260"} />
            </div>
            <div style={{ position: "absolute", left: 120, top: 0, width: W, height: 130, background: "#0e1217", borderRadius: 8 }}>
              <Wave
                width={W}
                height={130}
                t0={tf - 6}
                t1={tf}
                sample={(a, b) => (a < cut ? c.sample(a, b) : 0)}
                color={c.color}
                opacity={0.55 + 0.45 * hi[i]}
                floor={0.01}
              />
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 960, top: 620, width: W + 120, height: 130, opacity: appear }}>
          <div style={{ position: "absolute", left: 0, top: 18 }}>
            <Icon name="mic" size={90} color={T > B(237.4) && T < B(239.8) ? C.ink : "#4a5260"} />
          </div>
          <div style={{ position: "absolute", left: 120, top: 0, width: W, height: 130, background: "#0e1217", borderRadius: 8 }}>
            <Wave width={W} height={130} t0={T - 6} t1={T} sample={(a, b) => (a > B(237.3) ? audioSampler(d, 1.05)(a, b) : 0)} color={C.ink} floor={0.01} />
          </div>
        </div>
      </Cam>
      <AbsoluteFill style={{ background: "#000", opacity: 0.55 * dim }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the archive */

export const Archive: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: B(245.6), x: 1300, y: 460, w: 1000 },
    { t: B(255.8), x: 1465, y: 480, w: 700 },
  ]);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.5, grade: 0.8, lamp: 1 }} />
      <Vignette strength={0.6} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
