import React from "react";
import { AbsoluteFill } from "remotion";
import { B, Cam, camAt, DURATION_S, EASE_OUT, hash, lerp, noise, ramp, Stage, useAnalysis, useT, View } from "../engine";
import { Browser, Clip, Premiere, PR, prX, RHOME, SCP_096, SCP_HOME } from "../kit/Apps";
import { Paper, Pipeline, pipeX, Run, timed } from "../kit/Graphics";
import { Icon } from "../kit/Icons";
import { Black, Grain, StageBg, Vignette } from "../kit/Look";
import { Room, ROOM, SPOT } from "../kit/Room";
import { speechLike, Wave } from "../kit/Wave";
import { C } from "../theme";
import { episodeClips, Layer, SPAN_OF } from "./episode";

/* ------------------------------------------------------------- program monitor content */

/** Renders a 1920×1080 picture into the program monitor. */
const Program: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${PR.monitor.w / 1920})`, transformOrigin: "0 0", opacity: o, overflow: "hidden" }}>
    {children}
  </div>
);

const WIDE: View = { x: 836, y: 470, w: 1672 };

const ProgDoc: React.FC<{ T: number }> = ({ T }) => {
  const keys = [
    { t: B(285.0), x: 1650, y: 470, w: 1500 },
    { t: B(287.6), x: 1650, y: 470, w: 1500 },
    { t: B(288.6), x: 1650, y: 780, w: 1500 },
    { t: B(290.3), x: 1650, y: 780, w: 1500 },
    { t: B(291.2), x: 1650, y: 1180, w: 1500 },
  ];
  const v = camAt(T, keys);
  const spotY = v.y - 70;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Stage view={v} w={SCP_096.w} h={SCP_096.h} src={SCP_096.src}>
        <div style={{ position: "absolute", left: 1010, top: spotY, width: 8, height: 170, background: C.red }} />
      </Stage>
    </AbsoluteFill>
  );
};

const ProgArchive: React.FC<{ T: number }> = ({ T }) => {
  const f = Math.floor(T * 24);
  const weave = { x: (hash(f) - 0.5) * 6, y: (hash(f + 11) - 0.5) * 8 };
  const flick = 0.85 + 0.15 * hash(f + 5);
  const scratches = [0, 1, 2].map((k) => ({ x: hash(Math.floor(T * 3) * 7 + k) * 1920, o: hash(f * 3 + k) > 0.4 ? 0.5 : 0 }));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${weave.x}px, ${weave.y}px)`, filter: `grayscale(1) sepia(0.25) contrast(1.35) brightness(${flick})` }}>
        <Room view={{ x: 760, y: 360, w: 1000 }} T={T} state={{ flicker: 0, grade: 0, lamp: 1 }} />
      </div>
      {scratches.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: s.x, top: 0, width: 2, height: 1080, background: "#ddd", opacity: s.o }} />
      ))}
      <Grain opacity={0.35} />
      <Vignette strength={0.85} />
    </AbsoluteFill>
  );
};

const ProgMonitor: React.FC<{ T: number; d: ReturnType<typeof useAnalysis> }> = ({ T }) => {
  const rec = Math.floor(T * 1.25) % 2 === 0;
  const radio = ramp(T, B(305.8), B(306.3));
  const ui = ramp(T, B(307.0), B(307.5));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, filter: "grayscale(1) contrast(1.2) brightness(0.9)" }}>
        <Room view={{ x: 836, y: 470, w: 1672 }} T={T} state={{ flicker: 0.3, grade: 0, lamp: 1 }} />
      </div>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {[
          [60, 60, 1, 1],
          [1860, 60, -1, 1],
          [60, 1020, 1, -1],
          [1860, 1020, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M${x} ${y + sy * 90} V${y} H${x + sx * 90}`} stroke="#e8e8e8" strokeWidth={6} fill="none" />
        ))}
        <circle cx={130} cy={130} r={22} fill="#ff3b2f" opacity={rec ? 1 : 0.15} />
      </svg>
      <div style={{ position: "absolute", left: 160, top: 860, width: 1300, height: 120, opacity: radio }}>
        <Wave width={1300} height={120} t0={T - 4} t1={T} sample={speechLike(83, { level: 0.8 })} color="#e8e8e8" />
      </div>
      <div style={{ position: "absolute", left: 1560, top: 820, opacity: radio }}>
        <Icon name="radio" size={170} color="#e8e8e8" stroke={5} />
      </div>
      <div style={{ position: "absolute", left: 1580, top: 120, opacity: ui }}>
        <svg width={220} height={220} viewBox="-50 -50 100 100">
          <circle r={40} fill="none" stroke="#e8e8e8" strokeWidth={5} />
          <circle r={15} fill="none" stroke="#e8e8e8" strokeWidth={4} />
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <rect x={-3} y={-45} width={6} height={16} fill="#e8e8e8" />
            </g>
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const ProgImagine: React.FC<{ T: number }> = ({ T }) => {
  const lx = 50 + 6 * Math.sin(T * 0.6);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Room view={{ x: SPOT.figure.x, y: SPOT.figure.y, w: 560 }} T={T} state={{ flicker: 1, grade: 0.8, mono: 0.6 }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 22% 34% at ${lx}% 48%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,0.98) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** One picture per V1 clip, for the program monitor while the playhead runs. */
const FRAMES: View[] = [
  WIDE,
  { x: 790, y: 520, w: 900 },
  { x: 828, y: 322, w: 760 },
  { x: 1292, y: 378, w: 660 },
  { x: 836, y: 760, w: 1100 },
  { x: 724, y: 322, w: 520 },
  { x: 250, y: 340, w: 760 },
  { x: 1465, y: 480, w: 700 },
];

/* ------------------------------------------------------------- editing */

const LAYER_AT: Record<Layer, (i: number) => number> = {
  narration: () => B(271.4),
  dialogue: (i) => (i % 2 === 0 ? B(272.4) : B(273.3)) + i * 0.03,
  music: (i) => B(274.24) + i * 0.08,
  images: (i) => B(275.38) + i * 0.04,
  videos: (i) => B(276.12) + i * 0.05,
  graphics: (i) => (i % 2 === 0 ? B(277.04) : B(277.64)) + i * 0.03,
};

export const Edit: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const backbone = ramp(T, B(279.0), B(279.6)) * (1 - ramp(T, B(282.5), B(284.4)));
  const clips = episodeClips(
    d,
    (layer, i) => ramp(T, LAYER_AT[layer](i), LAYER_AT[layer](i) + 0.45, EASE_OUT),
    (layer) => ({ glow: layer === "narration" ? backbone : 0, dim: layer === "narration" ? 0 : backbone }),
  );
  const pics = ramp(T, B(275.4), B(276.0));
  const view = camAt(T, [
    { t: B(255.8), x: 960, y: 540, w: 1920 },
    { t: B(266.4), x: 1060, y: 515, w: 1700 },
    { t: B(268.6), x: 1110, y: 494, w: 1620 },
    { t: B(285.0), x: 1120, y: 494, w: 1600 },
  ]);
  return (
    <Premiere
      view={view}
      clips={clips}
      playhead={0}
      program={
        <Program o={pics}>
          <Room view={WIDE} T={T} state={{ flicker: 0.5, grade: 0.8, lamp: 1 }} />
        </Program>
      }
    />
  );
};

/* Matching the picture to the moment: document, archive, monitoring, and what's left out. */

export const Visual: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const clips = episodeClips(d, () => 1);
  const view = camAt(T, [
    { t: B(285.0), x: 1457, y: 300, w: 1000 },
    { t: B(315.9), x: 1457, y: 290, w: 930 },
  ]);
  const playhead = 60 + (T - B(285.0)) * 2.2;
  let program: React.ReactNode;
  if (T < B(292.1)) program = <ProgDoc T={T} />;
  else if (T < B(300.1)) program = <ProgArchive T={T} />;
  else if (T < B(308.2)) program = <ProgMonitor T={T} d={d} />;
  else program = <ProgImagine T={T} />;
  return <Premiere view={view} clips={clips} playhead={playhead} program={<Program>{program}</Program>} />;
};

/* Balancing the mix: the music ducks under the voice, effects settle, voices cross-fade. */

const narrationGaps = (): [number, number][] => {
  const n = SPAN_OF.narration;
  const gaps: [number, number][] = [];
  for (let i = 0; i < n.length - 1; i++) gaps.push([n[i][1], n[i + 1][0]]);
  return gaps;
};

export const Mix: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const duck = ramp(T, B(320.4), B(322.6));
  const fxLevel = ramp(T, B(323.6), B(324.4));
  const xf = ramp(T, B(326.44), B(327.2));
  const gaps = narrationGaps();
  const musicLevel = (sec: number): number => {
    let near = 0;
    for (const [a, b] of gaps) {
      const inside = sec >= a && sec <= b ? 1 : Math.max(0, 1 - Math.min(Math.abs(sec - a), Math.abs(sec - b)) / 4);
      near = Math.max(near, inside);
    }
    return lerp(0.32, lerp(0.66, 0.16, near), duck);
  };
  const clips = episodeClips(d, () => 1, (layer, i) => {
    if (layer === "music") return { level: musicLevel };
    if (layer === "dialogue") return { level: fxLevel > 0 ? () => lerp(0.32, 0.45 + 0.08 * Math.sin(i), fxLevel) : undefined, xfade: xf * 4 };
    return {};
  });
  const view = camAt(T, [
    { t: B(315.9), x: 1450, y: 850, w: 900 },
    { t: B(329.8), x: 1470, y: 850, w: 860 },
  ]);
  const playhead = 140 + (T - B(315.9)) * 3;
  return (
    <Premiere
      view={view}
      clips={clips}
      playhead={playhead}
      program={
        <Program>
          <Room view={WIDE} T={T} state={{ flicker: 0.5, grade: 0.8, lamp: 1 }} />
        </Program>
      }
    />
  );
};

/* Pace: long, even shots for a routine briefing; shorter and shorter for an incident. */

const PACE_CUTS: number[] = (() => {
  const cuts = [0, 70, 140, 205];
  let len = 40;
  while (cuts[cuts.length - 1] < 468) {
    cuts.push(Math.min(468, cuts[cuts.length - 1] + len));
    len = Math.max(10, len * 0.8);
  }
  return cuts;
})();

export const Pace: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const t0 = B(329.9);
  const t1 = B(342.3);
  const p = Math.max(0, Math.min(1, (T - t0) / (t1 - t0)));
  const playhead = p * 468;
  const base = episodeClips(d, () => 1).filter((c) => c.lane !== "V1");
  const v1: Clip[] = PACE_CUTS.slice(0, -1).map((a, i) => ({
    lane: "V1",
    a,
    b: PACE_CUTS[i + 1] - 0.6,
    color: i % 2 ? "#8c78d8" : C.clipVideo,
    glow: playhead >= a && playhead < PACE_CUTS[i + 1] ? 1 : 0,
  }));
  let idx = 0;
  for (let i = 0; i < PACE_CUTS.length - 1; i++) if (playhead >= PACE_CUTS[i]) idx = i;
  const frame = FRAMES[(idx * 3) % FRAMES.length];
  return (
    <Premiere
      view={{ x: 960, y: 540, w: 1920 }}
      clips={[...base, ...v1]}
      playhead={playhead}
      program={
        <Program>
          <Room view={frame} T={T} state={{ flicker: 0.4, grade: 0.8, lamp: 1 }} />
        </Program>
      }
    />
  );
};

/* "…a video the Foundation itself could have made." Into the monitor, and the room fills the frame. */

export const Made: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const inside = T >= B(349.2);
  const roomView = camAt(T, [
    { t: B(349.2), x: 836, y: 470, w: 1672 },
    { t: B(353.8), x: 832, y: 440, w: 1450 },
  ]);
  if (inside)
    return (
      <AbsoluteFill>
        <Room view={roomView} T={T} state={{ flicker: 0.7, grade: 0.8, lamp: 1 }} />
        <Vignette strength={0.5} />
        <Grain opacity={0.06} />
      </AbsoluteFill>
    );
  const view = camAt(T, [
    { t: B(342.5), x: 960, y: 540, w: 1920 },
    { t: B(344.6), x: 960, y: 540, w: 1920 },
    { t: B(349.2), x: PR.monitor.x + PR.monitor.w / 2, y: PR.monitor.y + PR.monitor.h / 2, w: PR.monitor.w },
  ]);
  return (
    <Premiere
      view={view}
      clips={episodeClips(d, () => 1)}
      playhead={(T - B(342.5)) * 6}
      program={
        <Program>
          <Room view={{ x: 836, y: 470, w: 1672 }} T={T} state={{ flicker: 0.7, grade: 0.8, lamp: 1 }} />
        </Program>
      }
    />
  );
};

/* ------------------------------------------------------------- what we did */

export const Recap: React.FC = () => {
  const T = useT();
  const at = [B(355.84), B(357.82), B(361.26), B(362.56), B(365.92), B(368.68)];
  const lit = at.map((a) => ramp(T, a, a + 0.5));
  const link = [B(357.82), B(359.06), B(362.3), B(365.6), B(368.4)].map((a) => ramp(T, a, a + 0.7));
  const flowO = ramp(T, B(369.4), B(369.9));
  const zoom = camAt(T, [
    { t: B(353.8), x: 960, y: 540, w: 1980 },
    { t: B(372.3), x: 960, y: 540, w: 1900 },
    { t: B(375.25), x: pipeX(5), y: 540, w: 170 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={zoom}>
        <Pipeline lit={lit} link={link} appear={ramp(T, B(353.8), B(354.4))} flow={(T - B(369.4)) * 0.8} flowO={flowO} />
      </Cam>
      <Black opacity={ramp(T, B(374.9), B(375.25))} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the result, taken apart and put back */

const S = 1920 / ROOM.w;
const sx = (x: number) => x * S;
const sy = (y: number) => 540 + (y - 470) * S;

const LightsLayer: React.FC<{ T: number }> = ({ T }) => {
  const sr = SPOT.screenRect;
  const flick = 0.85 + 0.15 * noise(T * 9, 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="lb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe7ef" stopOpacity={0.55} />
          <stop offset="1" stopColor="#dfe7ef" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="lamp">
          <stop offset="0" stopColor="#ffc478" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffa050" stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon
        points={`${sx(SPOT.projector.x - 14)},${sy(SPOT.projector.y + 20)} ${sx(SPOT.projector.x + 14)},${sy(SPOT.projector.y + 20)} ${sx(sr.x + sr.w)},${sy(sr.y + sr.h)} ${sx(sr.x)},${sy(sr.y + sr.h)}`}
        fill="url(#lb)"
        opacity={flick}
      />
      <rect x={sx(sr.x)} y={sy(sr.y)} width={sr.w * S} height={sr.h * S} fill="#e9f0f6" opacity={0.18 * flick} />
      <circle cx={sx(SPOT.lamp.x)} cy={sy(SPOT.lamp.y)} r={160} fill="url(#lamp)" />
    </svg>
  );
};

const SoundLayer: React.FC<{ T: number; radio: number }> = ({ T, radio }) => (
  <>
    <div style={{ position: "absolute", left: 160, top: 880, width: 1400, height: 110 }}>
      <Wave width={1400} height={110} t0={T - 5} t1={T} sample={speechLike(5)} color={C.voice} />
    </div>
    <div style={{ position: "absolute", left: 1620, top: 850, transform: `scale(${1 + 0.12 * radio * Math.abs(Math.sin(T * 6))})` }}>
      <Icon name="radio" size={150} color={radio > 0.5 ? C.sound : "#cfd6de"} stroke={5} />
    </div>
  </>
);

const Layer3D: React.FC<{ e: number; i: number; o: number; hi: number; children: React.ReactNode }> = ({ e, i, o, hi, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
      transform: `perspective(2600px) translateY(${80 * e}px) rotateX(${54 * e}deg) rotateZ(${-30 * e}deg) translateZ(${(i - 1) * 380 * e}px) scale(${1 - 0.4 * e})`,
      opacity: o,
      outline: e > 0.02 ? `3px solid rgba(255,255,255,${0.15 + 0.6 * hi})` : "none",
    }}
  >
    {children}
  </div>
);

export const Result: React.FC = () => {
  const T = useT();
  const e = ramp(T, B(377.3), B(379.6)) * (1 - ramp(T, B(391.5), B(393.6)));
  const hiVoice = ramp(T, B(383.6), B(384.0)) * (1 - ramp(T, B(385.9), B(386.2)));
  const hiImage = ramp(T, B(386.1), B(386.5)) * (1 - ramp(T, B(387.6), B(387.9)));
  const hiRadio = ramp(T, B(387.8), B(388.2)) * (1 - ramp(T, B(391.2), B(391.6)));
  const anyHi = Math.max(hiVoice, hiImage, hiRadio);
  const finalO = ramp(T, B(393.4), B(394.4));
  const soundFade = 1 - ramp(T, B(393.6), B(395.0));
  const finalView = camAt(T, [
    { t: B(375.3), x: 836, y: 470, w: 1672 },
    { t: B(377.2), x: 836, y: 470, w: 1672 },
    { t: B(394.4), x: 836, y: 470, w: 1672 },
    { t: B(398.2), x: 820, y: 470, w: 1380 },
    { t: B(400.9), x: 800, y: 420, w: 1100 },
    { t: B(407.8), x: SPOT.figure.x, y: SPOT.figure.y + 10, w: 700 },
  ]);
  const dip = T > B(405.0) && T < B(405.35) ? 0.25 : 1;
  const glimpse = T < B(377.3);
  const layerO = (h: number) => 1 - 0.65 * anyHi * (1 - h);
  return (
    <AbsoluteFill style={{ background: e > 0.01 ? C.stage : "#000" }}>
      {glimpse || finalO >= 1 ? (
        <>
          <Room view={finalView} T={T} state={{ flicker: T > B(403.4) ? 1.4 : 0.7, grade: 0.85, lamp: 1, lights: dip }} />
          <Vignette strength={0.5} />
          <Grain opacity={0.06} />
        </>
      ) : (
        <>
          <Layer3D e={e} i={0} o={layerO(hiImage)} hi={hiImage}>
            <Room view={WIDE} T={T} state={{ flicker: 0, grade: 0, lamp: 0, projector: 0.4 }} />
          </Layer3D>
          <Layer3D e={e} i={1} o={layerO(0)} hi={0}>
            <LightsLayer T={T} />
          </Layer3D>
          <Layer3D e={e} i={2} o={layerO(Math.max(hiVoice, hiRadio)) * soundFade} hi={Math.max(hiVoice, hiRadio)}>
            <SoundLayer T={T} radio={hiRadio} />
          </Layer3D>
          {finalO > 0 ? (
            <AbsoluteFill style={{ opacity: finalO }}>
              <Room view={finalView} T={T} state={{ flicker: 0.7, grade: 0.85, lamp: 1 }} />
              <Vignette strength={0.5} />
            </AbsoluteFill>
          ) : null}
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the writers, and Hebrew */

const HE: Run[][] = [
  timed("שימו לב,", [0]),
  timed("בשום פנים ואופן אין להיכנס למתחם ההכלה ללא אישור מפורש.", [0]),
  timed("ההנחיה הזאת חלה על כלל אנשי הצוות, ללא יוצא מן הכלל.", [0]),
];

export const Community: React.FC = () => {
  const T = useT();
  const scroll = ramp(T, B(411.9), B(413.6)) * 2973;
  const [gx, gy] = [260 + RHOME.globe.x * (1400 / 2959), 104 + (RHOME.globe.y - 2973) * (1400 / 2959)];
  const view = camAt(T, [
    { t: B(407.6), x: 960, y: 540, w: 1920 },
    { t: B(412.0), x: 960, y: 540, w: 1920 },
    { t: B(414.2), x: gx, y: gy, w: 900 },
    { t: B(417.6), x: gx, y: gy, w: 860 },
    { t: B(418.8), x: 960, y: 540, w: 1920 },
  ]);
  const he = ramp(T, B(417.7), B(418.6), EASE_OUT);
  const tilt = ramp(T, B(419.4), B(421.0));
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-380 * he}px) scale(${1 - 0.18 * he})`, transformOrigin: "50% 50%" }}>
          <Browser src={SCP_HOME.src} pageW={SCP_HOME.w} pageH={SCP_HOME.h} x={260} y={60} w={1400} h={960} scroll={scroll} />
        </div>
      </Cam>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: he, transform: `translateX(${(1 - he) * 300}px)` }}>
        <Paper
          T={T}
          x={1090}
          y={250}
          w={740}
          h={560}
          kind="script"
          fontSize={32}
          lines={HE}
          head={
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <Icon name="podium" size={50} color={C.paperInk} stroke={5} />
              <div style={{ height: 2, flex: 1, background: "rgba(0,0,0,0.2)" }} />
            </div>
          }
          style={{ transform: `rotate(${-4 * tilt}deg) perspective(1600px) rotateY(${-10 * tilt}deg)` }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* The whole edit, played through; markers fall where the process changes hands. */

export const TimelineEnd: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const t0 = B(421.7);
  const t1 = B(440.0);
  const playhead = ((T - t0) / (t1 - t0)) * 468;
  const markers = [30, 105, 190, 262, 335, 420].map((sec, i) => ({
    sec,
    color: [C.ink, "#cfcfcf", C.voice, C.amber, C.sound, C.clipVideo][i],
    on: ramp(T, B(431.0) + i * 0.35, B(431.4) + i * 0.35),
  }));
  const images = SPAN_OF.images;
  let idx = 0;
  for (let i = 0; i < images.length; i++) if (playhead >= images[i][0]) idx = i;
  const view = camAt(T, [
    { t: t0, x: 960, y: 540, w: 1920 },
    { t: t1, x: 1300, y: 560, w: 1400 },
  ]);
  return (
    <Premiere
      view={view}
      clips={episodeClips(d, () => 1)}
      playhead={playhead}
      markers={markers}
      program={
        <Program>
          <Room view={FRAMES[idx % FRAMES.length]} T={T} state={{ flicker: 0.5, grade: 0.8, lamp: 1 }} />
        </Program>
      }
    />
  );
};

/* ------------------------------------------------------------- "This concludes the briefing." */

export const End: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: B(440.0), x: 836, y: 470, w: 1560 },
    { t: DURATION_S, x: 836, y: 480, w: 1672 },
  ]);
  const projector = T < B(444.4) ? 1 : T < B(444.55) ? 0.5 : T < B(444.65) ? 0.9 : 0;
  const lamp = 1 - ramp(T, B(446.2), B(446.5));
  const lights = T > B(448.25) ? 0 : 1;
  const fade = ramp(T, B(450.2), DURATION_S - 0.05);
  return (
    <AbsoluteFill>
      <Room
        view={view}
        T={T}
        state={{ flicker: 0.6, grade: 0.8, lamp: lamp * lights, projector, lights, redLed: 1 - lights }}
      />
      <Vignette strength={0.55} />
      <Grain opacity={0.06} />
      <Black opacity={fade} />
    </AbsoluteFill>
  );
};

export { Browser, lerp, Paper, prX };
