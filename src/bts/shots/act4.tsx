import React from "react";
import { AbsoluteFill } from "remotion";
import { B, Cam, camAt, clamp01, EASE_OUT, hash, lerp, ramp, useAnalysis, useT } from "../engine";
import { AudTrack } from "../kit/Apps";
import { Bust, BustKind } from "../kit/Graphics";
import { Icon } from "../kit/Icons";
import { Grain, StageBg, Vignette } from "../kit/Look";
import { Room } from "../kit/Room";
import { audioSampler, Sampler, speechLike, Wave } from "../kit/Wave";
import { C } from "../theme";
import { Lane } from "./act3";

/* ------------------------------------------------------------- the model */

/** The conversion model, drawn as a hexagon with a small network inside. */
const Model: React.FC<{ x: number; y: number; r: number; build: number; pulse?: number; children?: React.ReactNode }> = ({
  x,
  y,
  r,
  build,
  pulse = 0,
  children,
}) => {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
  const nodes = Array.from({ length: 9 }, (_, i) => [
    x + (((i % 3) - 1) * r) / 2.3,
    y + ((Math.floor(i / 3) - 1) * r) / 2.3,
  ]);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <polygon
        points={pts.map((p) => p.join(",")).join(" ")}
        fill={C.stage}
        stroke={C.ink}
        strokeWidth={4}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - build}
      />
      {nodes.map(([nx, ny], i) =>
        nodes.map(([mx, my], j) =>
          Math.floor(j / 3) === Math.floor(i / 3) + 1 ? (
            <line
              key={`${i}-${j}`}
              x1={nx}
              y1={ny}
              x2={mx}
              y2={my}
              stroke={C.muted}
              strokeWidth={1.5}
              opacity={clamp01(build * 2 - 1) * (0.3 + 0.55 * pulse * hash(i * 7 + j))}
            />
          ) : null,
        ),
      )}
      {nodes.map(([nx, ny], i) => (
        <circle key={i} cx={nx} cy={ny} r={7} fill={C.ink} opacity={clamp01(build * 2 - 1) * (0.5 + 0.5 * pulse)} />
      ))}
      {children}
    </svg>
  );
};

/* "An open-source model called Seed VC, built on voice conversion." */

export const VCIntro: React.FC = () => {
  const T = useT();
  const build = ramp(T, B(10.6), B(13.2));
  const codeIn = ramp(T, B(10.4), B(11.4)) * (1 - ramp(T, B(13.0), B(13.8)));
  const flow = ramp(T, B(15.6), B(18.6), (p) => p);
  const glyphs = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const p = ramp(T, B(10.4) + i * 0.06, B(12.6) + i * 0.04);
    const rr = lerp(520, 170, p);
    return { x: 960 + rr * Math.cos(a), y: 540 + rr * Math.sin(a) * 0.8, o: (1 - p) * codeIn + 0.0001 };
  });
  return (
    <AbsoluteFill>
      <StageBg />
      {glyphs.map((g, i) => (
        <div key={i} style={{ position: "absolute", left: g.x - 22, top: g.y - 22, opacity: g.o }}>
          <Icon name="code" size={44} color={C.muted} stroke={6} />
        </div>
      ))}
      <Model x={960} y={540} r={170} build={build} pulse={flow > 0 && flow < 1 ? 1 : 0} />
      <div style={{ position: "absolute", left: 120, top: 480, width: 640, height: 120 }}>
        <Wave width={640} height={120} t0={0} t1={4} sample={speechLike(5)} color={C.voice} upTo={flow * 4.6} />
      </div>
      <div style={{ position: "absolute", left: 1160, top: 480, width: 640, height: 120 }}>
        <Wave width={640} height={120} t0={0} t1={4} sample={speechLike(5)} color={C.amber} upTo={Math.max(0, flow * 4.6 - 0.6)} />
      </div>
    </AbsoluteFill>
  );
};

/* "Unlike systems that make narration out of text, we start from a real recording." */

export const TTSvsVC: React.FC = () => {
  const T = useT();
  const top = ramp(T, B(19.3), B(19.9));
  const dimTop = ramp(T, B(22.3), B(22.9));
  const bot = ramp(T, B(22.4), B(23.0));
  const row = (y: number, o: number, icon: "lines" | "mic", color: string, sample: Sampler, upTo: number) => (
    <div style={{ position: "absolute", left: 0, top: y, width: 1920, height: 220, opacity: o }}>
      <div style={{ position: "absolute", left: 260, top: 40 }}>
        <Icon name={icon} size={140} color={color} stroke={4} />
      </div>
      <svg width={1920} height={220} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M460 110 H560" stroke={color} strokeWidth={4} />
        <path d="M548 98 L564 110 L548 122" stroke={color} strokeWidth={4} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: 600, top: 50, width: 1060, height: 120 }}>
        <Wave width={1060} height={120} t0={0} t1={5} sample={sample} color={color} upTo={upTo} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <StageBg />
      {row(200, top * (1 - 0.7 * dimTop), "lines", C.muted, (a) => 0.42 + 0.06 * Math.sin(a * 22) * (hash(Math.floor(a * 4)) > 0.2 ? 1 : 0), (T - B(19.5)) * 2.4)}
      {row(560, bot, "mic", C.voice, speechLike(9, { level: 0.9, jitter: 0.35 }), (T - B(22.6)) * 2.4)}
    </AbsoluteFill>
  );
};

/* "…intonation, pace, breaths, hesitations, emphasis, feeling." The narrator's own voice, marked up. */

export const Acting: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const t0 = B(25.45);
  const t1 = B(35.75);
  const off = ramp(T, B(35.0), B(35.6));
  const overlay = {
    pitch: ramp(T, B(29.44), B(29.9)) * (1 - off),
    ticks: ramp(T, B(30.72), B(31.1)) * (1 - off),
    pauses: ramp(T, B(31.74), B(32.2)) * (1 - off),
  };
  const emph = ramp(T, B(33.8), B(34.2)) * (1 - off);
  const w = 1449;
  const peaks: number[] = [];
  for (let k = 0; k < 6; k++) {
    let best = -1;
    let bt = 0;
    for (let s = t0 + (k * (t1 - t0)) / 6; s < t0 + ((k + 1) * (t1 - t0)) / 6; s += 0.05) {
      const v = audioSampler(d)(s, s + 0.05);
      if (v > best) {
        best = v;
        bt = s;
      }
    }
    peaks.push(bt);
  }
  return (
    <AbsoluteFill>
      <StageBg />
      <Lane x={180} y={360} w={1560} h={340} color={C.voice}>
        <AudTrack w={w} h={340} t0={t0} t1={t1} d={d} upTo={T} playhead={T} overlay={overlay} />
        <svg width={w} height={340} style={{ position: "absolute", left: 0, top: 0, opacity: emph }}>
          {peaks
            .filter((p) => p < T)
            .map((p, i) => {
              const x = ((p - t0) / (t1 - t0)) * w;
              return <path key={i} d={`M${x - 12} 6 L${x + 12} 6 L${x} 24 Z`} fill={C.red} />;
            })}
        </svg>
      </Lane>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- how conversion works */

const SRC: [number, number] = [B(56.75), B(61.3)];

export const VCDiagram: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const srcIn = ramp(T, B(35.8), B(37.4), EASE_OUT);
  const refIn = ramp(T, B(39.0), B(40.6), EASE_OUT);
  const analyse = ramp(T, B(42.3), B(44.2));
  const out = ramp(T, B(46.1), B(49.2), (p) => p);
  const match = ramp(T, B(50.6), B(51.6));
  const s = audioSampler(d, 1.05);
  const span = SRC[1] - SRC[0];
  // reference card falls from above into the model
  const refY = lerp(110, 420, ramp(T, B(41.6), B(42.6)));
  const refO = refIn * (1 - ramp(T, B(42.3), B(42.9)));
  const bars = Array.from({ length: 18 }, (_, i) => 0.25 + 0.7 * Math.abs(Math.sin(i * 0.7 + 1.3)) * (0.6 + 0.4 * hash(i * 5)));
  return (
    <AbsoluteFill>
      <StageBg />
      <Model x={960} y={540} r={160} build={1} pulse={analyse > 0 && out < 1 ? 1 : 0.3}>
        <g opacity={analyse}>
          {bars.map((b, i) => (
            <rect key={i} x={960 - 99 + i * 11} y={540 + 70 - b * 140 * analyse} width={7} height={b * 140 * analyse} rx={2} fill={C.amber} opacity={0.85} />
          ))}
        </g>
      </Model>
      {/* the performance, in */}
      <div style={{ position: "absolute", left: 80 + (1 - srcIn) * -300, top: 470, width: 640, height: 140, opacity: srcIn }}>
        <Wave width={640} height={140} t0={SRC[0]} t1={SRC[1]} sample={s} color={C.voice} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M735 540 H790" stroke={C.voice} strokeWidth={4} opacity={srcIn} />
        <path d="M1130 540 H1185" stroke={C.amber} strokeWidth={4} opacity={out > 0 ? 1 : 0} />
      </svg>
      {/* the reference voice */}
      <div style={{ position: "absolute", left: 800, top: refY, width: 320, height: 90, opacity: refO, transform: `scale(${1 - 0.4 * ramp(T, B(41.8), B(42.6))})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "rgba(234,162,58,0.08)", border: `2px solid ${C.amber}` }} />
        <div style={{ position: "absolute", left: 16, top: 10 }}>
          <Wave width={288} height={70} t0={0} t1={2} sample={speechLike(77, { level: 0.85, rate: 5.2 })} color={C.amber} />
        </div>
      </div>
      {/* the result: the same performance, another voice */}
      <div style={{ position: "absolute", left: 1200, top: 470, width: 640, height: 140 }}>
        <Wave width={640} height={140} t0={SRC[0]} t1={SRC[1]} sample={s} color={C.amber} upTo={SRC[0] + out * span} />
        <Wave width={640} height={140} t0={SRC[0]} t1={SRC[1]} sample={s} color="none" stroke={C.voice} opacity={match} />
      </div>
      <div style={{ position: "absolute", left: 80, top: 470, width: 640, height: 140, opacity: match * 0.9 }}>
        <Wave width={640} height={140} t0={SRC[0]} t1={SRC[1]} sample={s} color="none" stroke={C.ink} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- in practice */

export const Demo: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const s = audioSampler(d, 1.05);
  const span = SRC[1] - SRC[0];
  const w = 1449;
  const in2 = ramp(T, B(65.3), B(65.9), EASE_OUT);
  const in3 = ramp(T, B(70.0), B(70.6), EASE_OUT);
  const play1 = T >= SRC[0] && T <= SRC[1] ? T : undefined;
  const p2 = (T - B(66.6)) / 3.8;
  const p3 = (T - B(71.0)) / 3.8;
  const head = (p: number) => (p > 0 && p < 1 ? SRC[0] + p * span : undefined);
  const view = camAt(T, [
    { t: B(54.8), x: 960, y: 330, w: 1920 },
    { t: B(65.2), x: 960, y: 330, w: 1920 },
    { t: B(66.4), x: 960, y: 450, w: 1920 },
    { t: B(70.0), x: 960, y: 450, w: 1920 },
    { t: B(71.2), x: 960, y: 560, w: 1920 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Lane x={180} y={200} w={1560} h={220} color={C.voice}>
          <AudTrack w={w} h={220} t0={SRC[0]} t1={SRC[1]} d={d} gain={1.05} playhead={play1} />
        </Lane>
        <Lane x={180} y={460} w={1560} h={220} color={C.amber} icon="voice" o={in2} shift={(1 - in2) * 50}>
          <AudTrack w={w} h={220} t0={SRC[0]} t1={SRC[1]} sample={s} color={C.amber} bg="#2a2620" playhead={head(p2)} />
        </Lane>
        <Lane x={180} y={720} w={1560} h={220} color={C.teal} icon="voice" o={in3} shift={(1 - in3) * 50}>
          <AudTrack w={w} h={220} t0={SRC[0]} t1={SRC[1]} sample={s} color={C.teal} bg="#1d2826" playhead={head(p3)} />
        </Lane>
      </Cam>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- one actor, a cast */

const CAST: { kind: BustKind; color: string; at: number }[] = [
  { kind: "researcher", color: C.amber, at: B(83.9) },
  { kind: "guard", color: C.teal, at: B(85.2) },
  { kind: "director", color: C.clipVideo, at: B(86.8) },
  { kind: "subject", color: "#e06c9f", at: B(88.9) },
];

export const Cast: React.FC = () => {
  const T = useT();
  const branch = ramp(T, B(75.4), B(78.0));
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 90, top: 480, width: 460, height: 120 }}>
        <Wave width={460} height={120} t0={0} t1={4} sample={speechLike(5)} color={C.voice} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {CAST.map((c, i) => {
          const x = 760 + i * 300;
          const lit = ramp(T, c.at - 0.2, c.at + 0.3);
          return (
            <path
              key={i}
              d={`M555 540 C 660 540, ${x - 110} 600, ${x - 8} 600`}
              fill="none"
              stroke={lit > 0 ? c.color : C.dim}
              strokeWidth={3}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - branch}
              opacity={0.5 + 0.5 * lit}
            />
          );
        })}
      </svg>
      {CAST.map((c, i) => {
        const x = 760 + i * 300;
        const lit = ramp(T, c.at - 0.2, c.at + 0.4, EASE_OUT);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 300, width: 200 }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 200,
                height: 240,
                borderRadius: 12,
                border: `2px dashed ${C.dim}`,
                opacity: branch * (1 - lit),
              }}
            />
            <div style={{ opacity: lit, transform: `translateY(${(1 - lit) * 24}px)` }}>
              <Bust kind={c.kind} size={200} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 265, width: 200, height: 70, opacity: lit }}>
              <Wave width={200} height={70} t0={0} t1={4} sample={speechLike(5)} color={c.color} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the acting still matters */

const FEAR = speechLike(31, { rate: 8, level: 0.55, gap: 0.18, jitter: 0.75 });
const ANGER = speechLike(32, { rate: 3.6, level: 1, gap: 0.1, jitter: 0.3 });
const HIDE = speechLike(33, { rate: 3, level: 0.32, gap: 0.55, jitter: 0.2 });
const NEUTRAL = speechLike(5);

export const ActIt: React.FC = () => {
  const T = useT();
  const fear = ramp(T, B(94.6), B(95.2));
  const anger = ramp(T, B(99.3), B(99.8));
  const hide = ramp(T, B(102.0), B(102.6));
  const tex = ramp(T, B(108.1), B(108.8));
  const same = ramp(T, B(110.4), B(111.2));
  const mix: Sampler = (a, b) => {
    let v = NEUTRAL(a, b);
    v = lerp(v, FEAR(a, b) * (0.85 + 0.3 * Math.sin(a * 60)), fear);
    v = lerp(v, ANGER(a, b), anger);
    v = lerp(v, HIDE(a, b), hide);
    return Math.max(0, v);
  };
  const bust: BustKind | null = hide > 0.5 ? "director" : anger > 0.5 ? "guard" : fear > 0.5 ? "subject" : null;
  const bustO = Math.max(fear * (1 - anger), anger * (1 - hide), hide) * (1 - tex);
  const copies = [C.amber, C.teal, C.clipVideo];
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 120, top: 330 - 160 * tex, opacity: bustO }}>
        {bust ? <Bust kind={bust} size={220} /> : null}
      </div>
      <div style={{ position: "absolute", left: 420, top: lerp(420, 160, tex), width: 1380, height: 200 }}>
        <Wave width={1380} height={200} t0={0} t1={6} sample={mix} color={C.voice} />
        <Wave width={1380} height={200} t0={0} t1={6} sample={mix} color="none" stroke={C.ink} opacity={same} />
      </div>
      {copies.map((c, i) => {
        const o = ramp(T, B(108.3) + i * 0.35, B(108.9) + i * 0.35);
        return (
          <div key={i} style={{ position: "absolute", left: 420, top: 420 + i * 200, width: 1380, height: 160, opacity: o }}>
            <Wave width={1380} height={160} t0={0} t1={6} sample={mix} color={c} />
            <Wave width={1380} height={160} t0={0} t1={6} sample={mix} color="none" stroke={C.ink} opacity={same} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 230, top: 430, opacity: tex }}>
        <Icon name="voice" size={120} color={C.ink} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- not always perfect */

export const Imperfect: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const s = audioSampler(d, 1.05);
  const w = 1449;
  const span = SRC[1] - SRC[0];
  const X = (t: number) => ((t - SRC[0]) / span) * w;
  const g1 = ramp(T, B(117.3), B(117.7));
  const g2 = ramp(T, B(119.3), B(119.7));
  const back = ramp(T, B(120.8), B(121.6), EASE_OUT);
  const rerec = (T - B(122.4)) / 2.8;
  const takes = ramp(T, B(125.7), B(126.4));
  const pick = ramp(T, B(128.9), B(129.4));
  const glitch1: [number, number] = [SRC[0] + 1.2, SRC[0] + 1.9];
  const glitch2: [number, number] = [SRC[0] + 3.0, SRC[0] + 3.6];
  const damaged: Sampler = (a, b) => {
    let v = s(a, b);
    if (a > glitch1[0] && a < glitch1[1]) v = lerp(v, 0.3 + 0.7 * hash(Math.floor(a * 140)), g1);
    if (a > glitch2[0] && a < glitch2[1]) v = lerp(v, v * (0.6 + 0.5 * Math.sin(a * 40)), g2);
    return v;
  };
  const view = camAt(T, [
    { t: B(114.2), x: 960, y: 540, w: 1920 },
    { t: B(125.6), x: 960, y: 540, w: 1920 },
    { t: B(126.4), x: 960, y: 560, w: 2000 },
  ]);
  const takeRows = [0, 1, 2, 3];
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <div style={{ opacity: 1 - takes }}>
          <Lane x={180} y={lerp(420, 640, back)} w={1560} h={220} color={C.amber} icon="voice">
            <AudTrack w={w} h={220} t0={SRC[0]} t1={SRC[1]} sample={damaged} color={C.amber} bg="#2a2620" />
            <svg width={w} height={220} style={{ position: "absolute", left: 0, top: 0 }}>
              <rect x={X(glitch1[0])} y={4} width={X(glitch1[1]) - X(glitch1[0])} height={212} fill="none" stroke={C.redGlow} strokeWidth={4} opacity={g1} rx={6} />
              <rect x={X(glitch2[0])} y={4} width={X(glitch2[1]) - X(glitch2[0])} height={212} fill="none" stroke={C.redGlow} strokeWidth={4} opacity={g2} rx={6} />
            </svg>
          </Lane>
          <Lane x={180} y={240} w={1560} h={220} color={C.voice} o={back} shift={(1 - back) * -40}>
            <AudTrack w={w} h={220} t0={SRC[0]} t1={SRC[1]} sample={speechLike(91, { level: 0.85 })} upTo={rerec > 0 ? SRC[0] + Math.min(1, rerec) * span : SRC[0]} playhead={rerec > 0 && rerec < 1 ? SRC[0] + rerec * span : undefined} />
          </Lane>
          <div style={{ position: "absolute", left: 60, top: 300, opacity: back * (1 - ramp(T, B(122.6), B(123.2))) }}>
            <Icon name="rewind" size={90} color={C.ink} />
          </div>
        </div>
        {takeRows.map((i) => {
          const o = takes * (i === 2 ? 1 : 1 - 0.7 * pick);
          const listen = ramp(T, B(126.6) + i * 0.6, B(127.2) + i * 0.6, (p) => p);
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
              <Lane x={180} y={120 + i * 220} w={1560} h={180} color={C.amber} icon={i === 2 && pick > 0 ? "check" : "voice"}>
                <AudTrack
                  w={w}
                  h={180}
                  t0={0}
                  t1={5}
                  sample={speechLike(120 + i * 3, { level: 0.85 })}
                  color={C.amber}
                  bg={i === 2 ? lerp(0, 1, pick) > 0.5 ? "#3a3120" : "#2a2620" : "#2a2620"}
                  playhead={listen > 0 && listen < 1 ? listen * 5 : undefined}
                />
              </Lane>
            </div>
          );
        })}
      </Cam>
    </AbsoluteFill>
  );
};

/* "If you enjoy the series…" — the room, the empty seats. */

export const Seats: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: B(130.0), x: 560, y: 720, w: 1000 },
    { t: B(138.4), x: 1120, y: 700, w: 1000 },
  ], (p) => p);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.6, grade: 0.75, lamp: 1 }} />
      <Vignette strength={0.55} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
