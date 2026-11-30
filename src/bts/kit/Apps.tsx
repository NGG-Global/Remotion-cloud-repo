import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Analysis, Stage, View } from "../engine";
import { C, UI } from "../theme";
import { audioSampler, PitchLine, Sampler, Wave } from "./Wave";

/* ------------------------------------------------------------------ Audacity */

/** public/bts/audacity.png, 891×570. Regions in its pixels. */
export const AUD = {
  src: "bts/audacity.png",
  w: 891,
  h: 570,
  record: { x: 298, y: 77, r: 21 },
  ruler: { x: 137, y: 166, w: 726, h: 30 },
  ch1: { x: 137, y: 211, w: 726, h: 87 },
  ch2: { x: 137, y: 301, w: 726, h: 87 },
  labels: { x: 103, y: 394, w: 763, h: 38 },
  status: { x: 6, y: 551, w: 200, h: 16 },
  full: { x: 445, y: 285, w: 891 },
  tracks: { x: 500, y: 290, w: 760 },
} as const;

export const AUD_BLUE = "#3232c8";
export const AUD_LIGHT = "#6464dc";

/** The Audacity ruler: seconds from t0 to t1, ticks every second, labels every 5. */
export const AudRuler: React.FC<{ t0: number; t1: number; origin: number; w: number; h: number }> = ({
  t0,
  t1,
  origin,
  w,
  h,
}) => {
  const ticks: React.ReactNode[] = [];
  const span = t1 - t0;
  for (let s = Math.ceil(t0 - origin); s <= t1 - origin; s++) {
    const x = ((s + origin - t0) / span) * w;
    const major = s % 5 === 0;
    ticks.push(
      <g key={s}>
        <line x1={x} x2={x} y1={major ? h * 0.45 : h * 0.7} y2={h} stroke="#444" strokeWidth={1} />
        {major ? (
          <text x={x + 2} y={h * 0.5} fontSize={11} fontFamily={UI} fill="#222">
            {s < 60 ? `${s}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}
          </text>
        ) : null}
      </g>,
    );
  }
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, background: "#f0f0f0" }}>
      <rect x={0} y={0} width={w} height={6} fill="#f0ab60" />
      {ticks}
    </svg>
  );
};

export type TrackOverlay = {
  pitch?: number;
  ticks?: number;
  pauses?: number;
};

/**
 * One mono track drawn in Audacity's style: grey lane, blue waveform. With
 * `d` it draws the narration itself; otherwise `sample`.
 */
export const AudTrack: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly t0: number;
  readonly t1: number;
  readonly d?: Analysis;
  readonly sample?: Sampler;
  readonly upTo?: number;
  readonly playhead?: number;
  readonly overlay?: TrackOverlay;
  readonly color?: string;
  readonly bg?: string;
  readonly selection?: [number, number];
  readonly gain?: number;
}> = ({ w, h, t0, t1, d, sample, upTo, playhead, overlay = {}, color = AUD_LIGHT, bg = "#c0c0c0", selection, gain = 1 }) => {
  const s = sample ?? (d ? audioSampler(d, gain) : () => 0);
  const span = t1 - t0;
  const X = (t: number): number => ((t - t0) / span) * w;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: bg, overflow: "hidden" }}>
      {selection ? (
        <div
          style={{
            position: "absolute",
            left: X(selection[0]),
            width: X(selection[1]) - X(selection[0]),
            top: 0,
            height: h,
            background: "#9494aa",
          }}
        />
      ) : null}
      {d && overlay.pauses ? (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: overlay.pauses }}>
          {d.pauses
            .filter(([a, b]) => b > t0 && a < Math.min(t1, upTo ?? t1))
            .map(([a, b]) => (
              <rect
                key={a}
                x={X(a)}
                y={0}
                width={X(Math.min(b, upTo ?? b)) - X(a)}
                height={h}
                fill="rgba(234,162,58,0.35)"
              />
            ))}
        </svg>
      ) : null}
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#9a9a9a" strokeWidth={1} />
      </svg>
      <Wave width={w} height={h} t0={t0} t1={t1} sample={s} color={color} upTo={upTo} />
      {d && overlay.ticks ? (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: overlay.ticks }}>
          {d.words
            .filter(([a]) => a > t0 && a < Math.min(t1, upTo ?? t1))
            .map(([a]) => (
              <line key={a} x1={X(a)} x2={X(a)} y1={h - 16} y2={h} stroke="#1b1a18" strokeWidth={3} />
            ))}
        </svg>
      ) : null}
      {d && overlay.pitch ? (
        <div style={{ position: "absolute", left: 0, top: 4 }}>
          <PitchLine d={d} width={w} height={h - 8} t0={t0} t1={t1} upTo={upTo} color="#d23a2c" opacity={overlay.pitch} />
        </div>
      ) : null}
      {playhead !== undefined && playhead >= t0 && playhead <= t1 ? (
        <div style={{ position: "absolute", left: X(playhead) - 1, top: 0, width: 2, height: h, background: "#000" }} />
      ) : null}
    </div>
  );
};

/** The Audacity window with its ruler, both channels and label row repainted. */
export const Audacity: React.FC<{
  readonly view: View;
  readonly t0: number;
  readonly t1: number;
  readonly rulerOrigin: number;
  readonly d?: Analysis;
  readonly sample?: Sampler;
  readonly upTo?: number;
  readonly playhead?: number;
  readonly overlay?: TrackOverlay;
  readonly recordGlow?: number;
  readonly status?: string;
  readonly extra?: React.ReactNode;
}> = ({ view, t0, t1, rulerOrigin, d, sample, upTo, playhead, overlay, recordGlow = 0, status, extra }) => (
  <AbsoluteFill>
    <Stage view={view} w={AUD.w} h={AUD.h} src={AUD.src}>
      <div style={{ position: "absolute", left: AUD.ruler.x, top: AUD.ruler.y, width: AUD.ruler.w, height: AUD.ruler.h }}>
        <AudRuler t0={t0} t1={t1} origin={rulerOrigin} w={AUD.ruler.w} h={AUD.ruler.h} />
      </div>
      {[AUD.ch1, AUD.ch2].map((r, i) => (
        <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
          <AudTrack w={r.w} h={r.h} t0={t0} t1={t1} d={d} sample={sample} upTo={upTo} playhead={playhead} overlay={overlay} />
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: AUD.labels.x,
          top: AUD.labels.y,
          width: AUD.labels.w,
          height: AUD.labels.h,
          background: "#c0c0c0",
        }}
      />
      {status ? (
        <div
          style={{
            position: "absolute",
            left: AUD.status.x,
            top: AUD.status.y,
            width: AUD.status.w,
            height: AUD.status.h,
            background: "#f0f0f0",
            fontFamily: UI,
            fontSize: 11,
            lineHeight: `${AUD.status.h}px`,
            color: "#111",
            paddingLeft: 3,
          }}
        >
          {status}
        </div>
      ) : null}
      {recordGlow > 0 ? (
        <div
          style={{
            position: "absolute",
            left: AUD.record.x - AUD.record.r * 2,
            top: AUD.record.y - AUD.record.r * 2,
            width: AUD.record.r * 4,
            height: AUD.record.r * 4,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,60,40,0.55) 0%, rgba(255,40,30,0.15) 40%, rgba(0,0,0,0) 70%)",
            opacity: recordGlow,
          }}
        />
      ) : null}
      {extra}
    </Stage>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ Premiere */

/** public/bts/premiere.jpg, 1920×1080. */
export const PR = {
  src: "bts/premiere.jpg",
  w: 1920,
  h: 1080,
  monitor: { x: 1042, y: 38, w: 830, h: 467 },
  programTc: { x: 828, y: 510, w: 110, h: 20 },
  seqTc: { x: 920, y: 651, w: 110, h: 22 },
  zero: 1166,
  pxPerMin: 91,
  lane: { V3: 792, V2: 820, V1: 847, A1: 879, A2: 906, A3: 934 } as Record<string, number>,
  laneH: 24,
  laneLeft: 1166,
  laneRight: 1905,
  rulerY: 664,
  timelineBottom: 1028,
  effectsVideo: { x: 99, y: 777 },
} as const;

export const prX = (sec: number): number => PR.zero + (sec / 60) * PR.pxPerMin;

export type Clip = {
  lane: keyof typeof PR.lane | string;
  a: number;
  b: number;
  color: string;
  /** 0..1 appearance */
  on?: number;
  wave?: Sampler;
  thumb?: string;
  dim?: number;
  glow?: number;
  /** Volume line (0..1 of lane height from the top), sampled over the clip. */
  level?: (sec: number) => number;
  /** Crossfade handles at the clip's start and end, seconds. */
  xfade?: number;
};

const tc = (sec: number): string => {
  const f = Math.floor((sec % 1) * 24);
  const s = Math.floor(sec) % 60;
  const m = Math.floor(sec / 60) % 60;
  const h = Math.floor(sec / 3600);
  return [h, m, s, f].map((v) => String(v).padStart(2, "0")).join(":");
};

/**
 * The Premiere workspace with clips, a playhead and a program monitor drawn
 * over the empty timeline of the screenshot.
 */
export const Premiere: React.FC<{
  readonly view: View;
  readonly clips: readonly Clip[];
  readonly playhead: number;
  readonly program?: React.ReactNode;
  readonly extra?: React.ReactNode;
  readonly markers?: readonly { sec: number; color: string; on: number }[];
}> = ({ view, clips, playhead, program, extra, markers = [] }) => {
  const px = prX(playhead);
  return (
    <AbsoluteFill style={{ background: "#1d1d1d" }}>
      <Stage view={view} w={PR.w} h={PR.h} src={PR.src}>
        <div
          style={{
            position: "absolute",
            left: PR.monitor.x,
            top: PR.monitor.y,
            width: PR.monitor.w,
            height: PR.monitor.h,
            background: "#000",
            overflow: "hidden",
          }}
        >
          {program}
        </div>
        {[PR.programTc, PR.seqTc].map((r, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              background: i === 0 ? "#232323" : "#1f1f1f",
              color: "#2d8ceb",
              fontFamily: UI,
              fontSize: i === 0 ? 14 : 16,
              lineHeight: `${r.h}px`,
              paddingLeft: 4,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {tc(playhead)}
          </div>
        ))}
        <svg width={PR.w} height={PR.h} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <clipPath id="lanes">
              <rect x={PR.laneLeft} y={680} width={PR.laneRight - PR.laneLeft} height={300} />
            </clipPath>
          </defs>
          <g clipPath="url(#lanes)">
            {clips.map((c, i) => (
              <ClipBox key={i} c={c} />
            ))}
          </g>
          {markers.map((m, i) => (
            <g key={i} opacity={m.on}>
              <path
                d={`M${prX(m.sec) - 6} ${PR.rulerY + 4} h12 v8 l-6 6 l-6 -6 z`}
                fill={m.color}
              />
            </g>
          ))}
          <line x1={px} x2={px} y1={PR.rulerY + 18} y2={PR.timelineBottom} stroke="#2d8ceb" strokeWidth={1.5} />
          <path d={`M${px - 6} ${PR.rulerY + 6} h12 v8 l-6 7 l-6 -7 z`} fill="#2d8ceb" />
        </svg>
        {extra}
      </Stage>
    </AbsoluteFill>
  );
};

const ClipBox: React.FC<{ c: Clip }> = ({ c }) => {
  const on = c.on ?? 1;
  if (on <= 0) return null;
  const y0 = (PR.lane[c.lane] ?? 0) - PR.laneH / 2;
  const x0 = prX(c.a);
  const x1 = prX(c.b);
  const w = Math.max(2, (x1 - x0) * Math.min(1, on * 1.2));
  const h = PR.laneH;
  const dim = c.dim ?? 0;
  const waveN = Math.max(8, Math.round(w / 2));
  let wavePath = "";
  if (c.wave) {
    const pts: string[] = [];
    const bot: string[] = [];
    for (let i = 0; i <= waveN; i++) {
      const sec = c.a + ((c.b - c.a) * i) / waveN;
      const v = c.wave(sec, sec + (c.b - c.a) / waveN);
      const x = x0 + (w * i) / waveN;
      pts.push(`${x.toFixed(1)},${(y0 + h / 2 - v * h * 0.42).toFixed(1)}`);
      bot.push(`${x.toFixed(1)},${(y0 + h / 2 + v * h * 0.42).toFixed(1)}`);
    }
    wavePath = `M${pts.join(" L")} L${bot.reverse().join(" L")} Z`;
  }
  let levelPath = "";
  if (c.level) {
    const pts: string[] = [];
    const n = Math.max(10, Math.round(w / 3));
    for (let i = 0; i <= n; i++) {
      const sec = c.a + ((c.b - c.a) * i) / n;
      pts.push(`${(x0 + (w * i) / n).toFixed(1)},${(y0 + 2 + c.level(sec) * (h - 4)).toFixed(1)}`);
    }
    levelPath = `M${pts.join(" L")}`;
  }
  return (
    <g opacity={Math.min(1, on * 2) * (1 - 0.6 * dim)}>
      <rect x={x0} y={y0} width={w} height={h} rx={2} fill={c.color} opacity={0.9} />
      {c.glow ? (
        <rect x={x0 - 1} y={y0 - 1} width={w + 2} height={h + 2} rx={3} fill="none" stroke="#fff" strokeWidth={2} opacity={c.glow} />
      ) : null}
      <rect x={x0} y={y0} width={w} height={5} fill="rgba(255,255,255,0.18)" />
      {wavePath ? <path d={wavePath} fill="rgba(10,30,20,0.55)" /> : null}
      {levelPath ? <path d={levelPath} fill="none" stroke="#f4d03f" strokeWidth={1.5} /> : null}
      {c.xfade ? (
        <>
          <path d={`M${x0} ${y0 + h} L${x0 + c.xfade * 2} ${y0}`} stroke="#fff" strokeWidth={1.2} opacity={0.8} />
          <path d={`M${x0 + w - c.xfade * 2} ${y0} L${x0 + w} ${y0 + h}`} stroke="#fff" strokeWidth={1.2} opacity={0.8} />
        </>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ browser */

/**
 * A browser window: a light chrome bar over a page screenshot. `scroll` is the
 * page y (in page pixels) at the top of the viewport, `pageW` the page width
 * the viewport shows.
 */
export const Browser: React.FC<{
  readonly src: string;
  readonly pageW: number;
  readonly pageH: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly scroll: number;
  readonly children?: React.ReactNode;
}> = ({ src, pageW, pageH, x, y, w, h, scroll, children }) => {
  const bar = 44;
  const s = w / pageW;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 12,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.1)",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: bar, background: "#dfe1e5" }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 18 + i * 22,
              top: 16,
              width: 12,
              height: 12,
              borderRadius: 6,
              background: ["#ec6a5e", "#f4bf4f", "#61c554"][i],
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 110,
            right: 110,
            top: 9,
            height: 26,
            borderRadius: 13,
            background: "#fff",
          }}
        />
      </div>
      <div style={{ position: "absolute", left: 0, top: bar, width: w, height: h - bar, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: pageW,
            height: pageH,
            transform: `translate(0px, ${-scroll * s}px) scale(${s})`,
            transformOrigin: "0 0",
          }}
        >
          <Img src={staticFile(src)} style={{ maxWidth: "none", position: "absolute", left: 0, top: 0, width: pageW, height: pageH }} />
          {children}
        </div>
      </div>
    </div>
  );
};

export const SCP_HOME = { src: "bts/scp-home.jpg", w: 2959, h: 4909 } as const;
export const SCP_096 = { src: "bts/scp-096.jpg", w: 2960, h: 5799 } as const;

/** Regions on the SCP-096 page, page pixels. */
export const R096 = {
  title: { x: 1029, y: 70, w: 400, h: 90 },
  header: { x: 1029, y: 262, w: 420, h: 105 },
  procedures: { x: 1025, y: 397, w: 1340, h: 162 },
  description: { x: 1025, y: 696, w: 1340, h: 162 },
  docile: { x: 1025, y: 1058, w: 1340, h: 245 },
  docLink: { x: 1028, y: 1488, w: 220, h: 42 },
  interview: { x: 1025, y: 2020, w: 1150, h: 190 },
  log: { x: 1100, y: 2232, w: 1190, h: 1000 },
  incidentLink: { x: 1082, y: 1926, w: 230, h: 44 },
  languages: { x: 575, y: 1600, w: 390, h: 680 },
  weekly: { x: 1255, y: 438, w: 680, h: 42 },
} as const;

/** Regions on the SCP home page, page pixels. */
export const RHOME = {
  header: { x: 1480, y: 260, w: 2000 },
  classified: { x: 1140, y: 740, w: 1500 },
  features: { x: 1480, y: 1600, w: 2300 },
  globe: { x: 1980, y: 4290, w: 1150 },
  art: { x: 2140, y: 1270, w: 760 },
  newest: { x: 2140, y: 2450, w: 900 },
} as const;

export { C as COLORS };
