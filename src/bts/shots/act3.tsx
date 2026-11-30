import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { A, B, Cam, camAt, EASE_OUT, hash, lerp, ramp, Stage, useAnalysis, useT } from "../engine";
import { AUD, AUD_LIGHT, Audacity, AudTrack } from "../kit/Apps";
import { Icon, IconName } from "../kit/Icons";
import { StageBg } from "../kit/Look";
import { Sampler, speechLike } from "../kit/Wave";
import { C } from "../theme";

/** A mouse pointer, tip at (0, 0). */
export const Pointer: React.FC<{ x: number; y: number; scale?: number; press?: number }> = ({ x, y, scale = 1, press = 0 }) => (
  <svg
    width={28 * scale}
    height={40 * scale}
    viewBox="0 0 28 40"
    style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: `scale(${1 - 0.15 * press})`, transformOrigin: "0 0" }}
  >
    <path d="M1 1 L1 31 L8.5 24 L13.5 36 L18 34 L13 22.5 L23 22.5 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/* ------------------------------------------------------------- the studio */

const REC0 = A(222.7);

/**
 * "Welcome to the White Night recording studio." A red light in the dark,
 * which on "well, studio may be a big word" turns out to be the record button
 * in Audacity. Then a real recording: the waveform is the narration itself,
 * written as it is spoken.
 */
export const Studio: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const view = camAt(T, [
    { t: A(207.4), x: AUD.record.x, y: AUD.record.y, w: 170 },
    { t: A(215.9), x: AUD.record.x, y: AUD.record.y, w: 118 },
    { t: A(218.9), x: 445, y: 285, w: 891 },
    { t: A(231.0), x: 445, y: 285, w: 891 },
    { t: A(233.6), x: 520, y: 290, w: 700 },
    { t: A(240.6), x: 520, y: 290, w: 680 },
    { t: A(244.5), x: 445, y: 285, w: 891 },
  ]);
  const shot = ramp(T, A(216.0), A(217.4));
  const glow = 1 - ramp(T, A(216.4), A(217.6));
  const lightUp = ramp(T, A(207.5), A(210.5));
  const recording = T >= REC0;
  const t0 = Math.max(REC0 - 1, T - 18);
  const t1 = t0 + 20;
  const overlay = {
    ticks: ramp(T, A(233.84), A(234.3)) * (1 - ramp(T, A(238.3), A(239.2))),
    pitch: ramp(T, A(235.64), A(236.1)) * (1 - ramp(T, A(238.3), A(239.2))),
    pauses: ramp(T, A(236.9), A(237.3)) * (1 - ramp(T, A(238.3), A(239.2))),
  };
  // pointer: arrives at the record button, clicks, leaves
  const pIn = ramp(T, A(220.4), A(222.1));
  const pOut = ramp(T, A(223.2), A(224.4));
  const px = lerp(lerp(700, AUD.record.x + 4, pIn), 760, pOut);
  const py = lerp(lerp(480, AUD.record.y + 4, pIn), 520, pOut);
  const press = ramp(T, A(222.45), A(222.55)) * (1 - ramp(T, A(222.65), A(222.8)));
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <div style={{ position: "absolute", inset: 0, opacity: shot }}>
        <Audacity
          view={view}
          t0={recording ? t0 : REC0 - 1}
          t1={recording ? t1 : REC0 + 19}
          rulerOrigin={REC0 - 1}
          d={d}
          upTo={recording ? T : REC0 - 1}
          playhead={recording ? T : undefined}
          overlay={overlay}
          recordGlow={recording ? 0.6 + 0.4 * Math.sin(T * 5) : 0}
          status={recording ? "Recording." : undefined}
          extra={pIn > 0 && pOut < 1 ? <Pointer x={px} y={py} scale={0.6} press={press} /> : null}
        />
      </div>
      {glow > 0 ? (
        <AbsoluteFill style={{ opacity: glow }}>
          <Stage view={view} w={AUD.w} h={AUD.h}>
            <div
              style={{
                position: "absolute",
                left: AUD.record.x - 90,
                top: AUD.record.y - 90,
                width: 180,
                height: 180,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,70,50,0.55) 0%, rgba(255,40,30,0.12) 45%, rgba(0,0,0,0) 70%)",
                opacity: lightUp,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: AUD.record.x - 13,
                top: AUD.record.y - 13,
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: "radial-gradient(circle at 40% 35%, #ff7a68 0%, #d8261a 55%, #8e140d 100%)",
                boxShadow: "0 0 8px 2px rgba(255,60,40,0.65)",
                opacity: lightUp,
              }}
            />
          </Stage>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- two characters in a dialogue */

export const TwoVoices: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(246.9), x: 560, y: 300, w: 900 },
    { t: A(254.8), x: 560, y: 300, w: 800 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#2b2b2b" }}>
      <Stage view={view} w={1006} h={682} src="bts/audacity-tracks.jpg" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- takes */

export const Lane: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  icon?: IconName;
  children: React.ReactNode;
  o?: number;
  shift?: number;
}> = ({ x, y, w, h, color, icon = "mic", children, o = 1, shift = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y + shift, width: w, height: h, opacity: o }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 110,
        height: h,
        background: "#d6d6d6",
        borderRight: "1px solid #9a9a9a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={52} color={color} stroke={6} />
    </div>
    <div style={{ position: "absolute", left: 111, top: 0, width: w - 111, height: h }}>{children}</div>
  </div>
);

const TAKE1: [number, number] = [A(254.7), A(259.75)];
const TAKE2: [number, number] = [A(262.6), A(269.45)];

export const Takes: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const w = 1560;
  const inner = w - 111;
  const in1 = ramp(T, A(254.75), A(255.2), EASE_OUT);
  const in2 = ramp(T, A(259.7), A(260.3), EASE_OUT);
  const pitch = ramp(T, A(270.4), A(271.2));
  const view = camAt(T, [
    { t: A(254.8), x: 960, y: 540, w: 1920 },
    { t: A(270.0), x: 960, y: 540, w: 1920 },
    { t: A(276.0), x: 990, y: 560, w: 1760 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Lane x={180} y={230} w={w} h={240} color={C.voice} o={in1} shift={(1 - in1) * 40}>
          <AudTrack w={inner} h={240} t0={TAKE1[0]} t1={TAKE1[1]} d={d} playhead={T < TAKE1[1] ? T : undefined} overlay={{ pitch }} />
        </Lane>
        <Lane x={180} y={560} w={w} h={240} color={C.red} o={in2} shift={(1 - in2) * 40}>
          <AudTrack w={inner} h={240} t0={TAKE2[0]} t1={TAKE2[1]} d={d} playhead={T > TAKE2[0] && T < TAKE2[1] ? T : undefined} overlay={{ pitch }} />
        </Lane>
      </Cam>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- cleanup */

/** A raw take: room tone, a fumbled word, speech, and a tail to trim. */
const RAW_LEN = 14;
const rawSpeech = speechLike(71, { level: 0.82, gap: 0.22 });
const raw = (t: number, clean: number): number => {
  const tone = 0.06 + 0.04 * hash(Math.floor(t * 80));
  let v = 0;
  if (t > 1.5 && t < 5.0) v = rawSpeech(t, t);
  if (t >= 5.2 && t < 6.6) v = 0.55 + 0.4 * hash(Math.floor(t * 60) + 3);
  if (t > 6.8 && t < 11.5) v = rawSpeech(t + 3, t + 3);
  if (t > 12.4 && t < 13.0) v = 0.3 * hash(Math.floor(t * 50));
  return Math.max(v, tone * (1 - clean));
};

export const Cleanup: React.FC = () => {
  const T = useT();
  const cut = ramp(T, A(277.95), A(278.5));
  const clean = ramp(T, A(278.8), A(279.6));
  const gain = lerp(0.55, 0.95, ramp(T, A(280.15), A(280.9)));
  const trimSel = ramp(T, A(281.4), A(281.7));
  const trim = ramp(T, A(282.0), A(282.8));
  // the fumble [5.1, 6.7] closes up
  const GAP: [number, number] = [5.1, 6.7];
  const gapLen = (GAP[1] - GAP[0]) * cut;
  const src = (u: number): number => (u < GAP[0] ? u : u + gapLen);
  const total = RAW_LEN - gapLen;
  const head = 1.3 * trim;
  const tail = (RAW_LEN - 11.7) * trim;
  const u0 = head;
  const u1 = total - tail;
  const sample: Sampler = (a) => raw(src(a), clean) * gain;
  const w = 1449;
  const sel1 = ramp(T, A(277.0), A(277.3)) * (1 - cut);
  const playhead = T > A(283.4) ? u0 + ((T - A(283.4)) / 3.6) * (u1 - u0) : undefined;
  return (
    <AbsoluteFill>
      <StageBg />
      <Lane x={180} y={380} w={1560} h={280} color={C.voice}>
        <AudTrack
          w={w}
          h={280}
          t0={u0}
          t1={u1}
          sample={sample}
          playhead={playhead}
          selection={sel1 > 0 ? [GAP[0], GAP[0] + (GAP[1] - GAP[0]) * (1 - cut)] : undefined}
        />
        {trimSel > 0 && trim < 1
          ? [
              [u0, 1.3],
              [11.7 - gapLen, u1],
            ].map(([a, b], k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: 111 + ((a - u0) / (u1 - u0)) * w,
                  top: 0,
                  width: Math.max(0, ((b - a) / (u1 - u0)) * w),
                  height: 280,
                  background: "rgba(80,80,120,0.35)",
                  opacity: trimSel * (1 - trim),
                }}
              />
            ))
          : null}
      </Lane>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- one voice, many characters */

const COLS = 4;
const ROWS = 9;
const CELL_W = 400;
const CELL_H = 86;
const GAP_X = 24;
const GAP_Y = 22;
const GRID_W = COLS * CELL_W + (COLS - 1) * GAP_X;
const GRID_H = ROWS * CELL_H + (ROWS - 1) * GAP_Y;
const GX = (1920 - GRID_W) / 2;
const GY = (1080 - GRID_H) / 2;
const VOICES = [C.amber, C.teal, "#e06c9f", C.clipVideo, "#7fd36b", "#f08a4b", "#6ec6ff", "#d9c35a"];

export const Crowd: React.FC = () => {
  const T = useT();
  const n = COLS * ROWS;
  const appearAt = (i: number): number => (i === 0 ? A(287.0) : A(287.9) + Math.pow(i / n, 0.8) * 4.2);
  const view = camAt(T, [
    { t: A(287.0), x: GX + CELL_W / 2, y: GY + CELL_H / 2, w: 560 },
    { t: A(293.2), x: 960, y: 540, w: 1920 },
    { t: B(4.0), x: 960, y: 540, w: 1920 },
    { t: B(7.06), x: 960, y: 540, w: 1700 },
  ]);
  const sweep = ramp(T, A(296.9), A(299.6));
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        {Array.from({ length: n }, (_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const x = GX + col * (CELL_W + GAP_X);
          const y = GY + row * (CELL_H + GAP_Y);
          const o = ramp(T, appearAt(i), appearAt(i) + 0.35);
          const hit = sweep * (GRID_W + 200) - 100 > x - GX;
          const color = hit ? VOICES[i % VOICES.length] : AUD_LIGHT;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: CELL_W, height: CELL_H, opacity: o, borderRadius: 4, overflow: "hidden" }}>
              <AudTrack
                w={CELL_W}
                h={CELL_H}
                t0={0}
                t1={6}
                sample={speechLike(100 + i, { level: 0.8 })}
                color={color}
                bg={hit ? "#1c1f25" : "#c0c0c0"}
              />
            </div>
          );
        })}
        {sweep > 0 && sweep < 1 ? (
          <div
            style={{
              position: "absolute",
              left: GX - 100 + sweep * (GRID_W + 200),
              top: GY - 30,
              width: 4,
              height: GRID_H + 60,
              background: C.amber,
              boxShadow: `0 0 30px 8px rgba(234,162,58,0.5)`,
            }}
          />
        ) : null}
      </Cam>
    </AbsoluteFill>
  );
};

export { Img, staticFile };
