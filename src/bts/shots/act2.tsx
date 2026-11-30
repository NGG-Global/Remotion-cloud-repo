import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { A, Cam, camAt, EASE_OUT, Key, ramp, Stage, useT } from "../engine";
import { Browser, R096, RHOME, SCP_096, SCP_HOME } from "../kit/Apps";
import { Paper, Run, ScpMark, timed } from "../kit/Graphics";
import { Icon } from "../kit/Icons";
import { Grain, StageBg, Vignette } from "../kit/Look";
import { Room, SPOT } from "../kit/Room";
import { speechLike, Wave } from "../kit/Wave";
import { C, SANS } from "../theme";

/** The browser sits at x 260, y 60, 1400 × 960 in the layout; this maps page pixels into it. */
const BX = 260;
const BY = 104;
const BS = 1400 / 2960;
const layoutOf = (px: number, py: number, scroll: number): [number, number] => [BX + px * BS, BY + (py - scroll) * BS];

type Rect = { x: number; y: number; w: number; h: number };

/** Dims the page except one region, with a red rule down its leading edge. */
const Spot: React.FC<{ r: Rect; o: number; pad?: number }> = ({ r, o, pad = 14 }) =>
  o <= 0 ? null : (
    <>
      <div
        style={{
          position: "absolute",
          left: r.x - pad,
          top: r.y - pad,
          width: r.w + pad * 2,
          height: r.h + pad * 2,
          borderRadius: 8,
          boxShadow: `0 0 0 6000px rgba(12,12,14,${0.55 * o})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: r.x - pad - 14,
          top: r.y - pad,
          width: 7,
          height: (r.h + pad * 2) * o,
          background: C.red,
        }}
      />
    </>
  );

/* ------------------------------------------------------------- the wiki */

export const WikiHome: React.FC = () => {
  const T = useT();
  const scroll =
    ramp(T, A(57.9), A(59.6)) * 900 + ramp(T, A(60.3), A(62.4)) * (2973 - 900);
  const [gx, gy] = layoutOf(RHOME.globe.x, RHOME.globe.y, 2973);
  const view = camAt(T, [
    { t: A(54.4), x: 960, y: 520, w: 1920 },
    { t: A(57.9), x: 960, y: 380, w: 1500 },
    { t: A(59.6), x: 960, y: 520, w: 1800 },
    { t: A(61.0), x: 960, y: 540, w: 1920 },
    { t: A(62.6), x: gx, y: gy, w: 820 },
    { t: A(65.2), x: gx, y: gy, w: 740 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Browser src={SCP_HOME.src} pageW={SCP_HOME.w} pageH={SCP_HOME.h} x={260} y={60} w={1400} h={960} scroll={scroll} />
      </Cam>
    </AbsoluteFill>
  );
};

/* "…entities, objects, places and phenomena that don't obey reality." */

export const ArtSpotlight: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(65.2), x: 2140, y: 1236, w: 700 },
    { t: A(71.0), x: 2136, y: 1226, w: 610 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Stage view={view} w={SCP_HOME.w} h={SCP_HOME.h} src={SCP_HOME.src} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- SCP-096 read as a document */

export const Doc096: React.FC = () => {
  const T = useT();
  const scroll = 250 * ramp(T, A(76.2), A(80.6));
  const L = (r: Rect): Rect => r;
  const [wx, wy] = layoutOf(R096.weekly.x + R096.weekly.w / 2, R096.weekly.y + R096.weekly.h / 2, 250);
  const [dx, dy] = layoutOf(1700, 950, 250);
  const view = camAt(T, [
    { t: A(71.0), x: 960, y: 330, w: 1320 },
    { t: A(76.0), x: 960, y: 360, w: 1240 },
    { t: A(80.6), x: 960, y: 540, w: 1920 },
    { t: A(87.2), x: 960, y: 540, w: 1920 },
    { t: A(88.8), x: 900, y: 190, w: 860 },
    { t: A(94.3), x: 930, y: 196, w: 800 },
    { t: A(95.9), x: dx, y: dy, w: 980 },
    { t: A(99.6), x: dx, y: dy, w: 930 },
    { t: A(101.0), x: wx, y: wy, w: 760 },
    { t: A(102.9), x: wx, y: wy, w: 720 },
    { t: A(105.0), x: 960, y: 420, w: 1400 },
  ]);
  const spots: [Rect, number][] = [
    [L(R096.procedures), ramp(T, A(81.8), A(82.3)) * (1 - ramp(T, A(83.2), A(83.5)))],
    [L(R096.description), ramp(T, A(83.25), A(83.6)) * (1 - ramp(T, A(84.4), A(84.7)))],
    [L(R096.docLink), ramp(T, A(84.45), A(84.8)) * (1 - ramp(T, A(85.4), A(85.7)))],
    [L(R096.interview), ramp(T, A(85.45), A(85.8)) * (1 - ramp(T, A(86.3), A(86.6)))],
    [L(R096.incidentLink), ramp(T, A(86.3), A(86.6)) * (1 - ramp(T, A(87.3), A(87.8)))],
    [L(R096.weekly), ramp(T, A(100.7), A(101.4)) * (1 - ramp(T, A(103.6), A(104.4)))],
  ];
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Browser src={SCP_096.src} pageW={SCP_096.w} pageH={SCP_096.h} x={260} y={60} w={1400} h={960} scroll={scroll}>
          {spots.map(([r, o], i) => (
            <Spot key={i} r={r} o={o} />
          ))}
        </Browser>
      </Cam>
    </AbsoluteFill>
  );
};

/* "We don't want to just read the document to you" — a flat reading, then
   the page goes up on the projector and we are in the room. */

const PROC_CROP = { x: 1025, y: 397, w: 1340, h: 162 };

const Crop: React.FC<{ r: Rect; scale: number; src?: string; pw?: number; ph?: number }> = ({
  r,
  scale,
  src = SCP_096.src,
  pw = SCP_096.w,
  ph = SCP_096.h,
}) => (
  <div style={{ position: "relative", width: r.w * scale, height: r.h * scale, overflow: "hidden", background: "#fff" }}>
    <Img
      src={staticFile(src)}
      style={{ maxWidth: "none",
        position: "absolute",
        left: -r.x * scale,
        top: -r.y * scale,
        width: pw * scale,
        height: ph * scale,
      }}
    />
  </div>
);

export const ReadAloud: React.FC = () => {
  const T = useT();
  const s = 1.18;
  const w = PROC_CROP.w * s;
  const h = PROC_CROP.h * s;
  const lineH = h / 4;
  const read = (T - A(105.8)) / 1.95;
  const line = Math.max(0, Math.min(3.999, read));
  const li = Math.floor(line);
  const frac = line - li;
  const inRoom = T >= A(114.2);
  const roomView = camAt(T, [
    { t: A(114.2), x: 828, y: 320, w: 600 },
    { t: A(116.4), x: 830, y: 400, w: 1240 },
  ]);
  return (
    <AbsoluteFill>
      {!inRoom ? (
        <>
          <StageBg />
          <div style={{ position: "absolute", left: (1920 - w) / 2 - 40, top: 260, padding: 40, background: "#fff", borderRadius: 8 }}>
            <Crop r={PROC_CROP} scale={s} />
            <div
              style={{
                position: "absolute",
                left: 40,
                top: 40 + li * lineH,
                width: w * frac,
                height: lineH,
                background: "rgba(93,124,255,0.22)",
              }}
            />
          </div>
          <div style={{ position: "absolute", left: (1920 - w) / 2, top: 640, width: w, height: 170 }}>
            <Wave
              width={w}
              height={170}
              t0={A(105.6)}
              t1={A(105.6) + 9}
              sample={speechLike(11, { rate: 4, level: 0.5, gap: 0.12, jitter: 0.05 })}
              shape={(v) => 0.18 + v * 0.35}
              color="#3a3d45"
              playedColor="#7a7f8c"
              playhead={T}
            />
            <svg width={w} height={170} style={{ position: "absolute", left: 0, top: 0 }}>
              <line x1={0} x2={w * Math.min(1, (T - A(105.6)) / 9)} y1={40} y2={40} stroke={C.muted} strokeWidth={3} />
            </svg>
          </div>
        </>
      ) : (
        <Room
          view={roomView}
          T={T}
          state={{ flicker: 0.4, grade: 0.7 }}
          screen={
            <div style={{ width: 543, height: 344, background: "#e9edf0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ opacity: 0.88, filter: "contrast(0.9)" }}>
                <Crop r={PROC_CROP} scale={0.36} />
              </div>
            </div>
          }
        />
      )}
      {inRoom ? <Vignette strength={0.5} /> : null}
      {inRoom ? <Grain opacity={0.06} /> : null}
    </AbsoluteFill>
  );
};

/* Translation and adaptation: the English sentences, and the Hebrew they become. */

const HE_LITERAL: Run[][] = [
  timed("SCP-096 יוחזק בתאו, קובייה אטומה מפלדה בגודל 5×5×5 מטרים, בכל עת.", [118.9]),
  timed("יש לבצע בדיקה שבועית לאיתור סדקים או חורים.", [119.9]),
  timed("אין להציב בתא מצלמות או אמצעים אופטיים מכל סוג.", [120.9]),
].map((l) => l.map((r) => ({ ...r, at: A(r.at ?? 0) })));

export const Translate: React.FC = () => {
  const T = useT();
  const enS = 0.62;
  const lineH = (PROC_CROP.h * enS) / 4;
  const hl = [A(118.85), A(119.85), A(120.85)];
  const ctx = ramp(T, A(123.5), A(124.3));
  return (
    <AbsoluteFill>
      <StageBg />
      <div style={{ position: "absolute", left: 1010, top: 330, padding: 30, background: "#fff", borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", opacity: ramp(T, A(116.3), A(116.8)) }}>
        <Crop r={PROC_CROP} scale={enS} />
        {hl.map((at, i) => {
          const o = ramp(T, at - 0.1, at + 0.2) * (i < 2 ? 1 - ramp(T, hl[i + 1] - 0.1, hl[i + 1] + 0.2) : 1 - ramp(T, A(121.8), A(122.2)));
          return (
            <div
              key={i}
              style={{ position: "absolute", left: 30, top: 30 + i * lineH, width: PROC_CROP.w * enS, height: lineH, background: `rgba(234,162,58,${0.3 * o})` }}
            />
          );
        })}
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d="M990 400 C960 400 950 400 930 400"
          stroke={C.ink}
          strokeWidth={4}
          fill="none"
          opacity={ramp(T, A(118.6), A(119.0))}
        />
        <path d="M940 388 L922 400 L940 412" stroke={C.ink} strokeWidth={4} fill="none" opacity={ramp(T, A(118.6), A(119.0))} />
      </svg>
      <Paper
        T={T}
        x={120}
        y={240}
        w={780}
        h={560}
        kind="script"
        fontSize={30}
        lines={HE_LITERAL}
        style={{ opacity: ramp(T, A(118.5), A(118.9)) }}
        head={
          <div style={{ display: "flex", gap: 22, alignItems: "center", marginBottom: 26, height: 72, opacity: ctx }}>
            <Icon name="podium" size={64} color={C.paperInk} draw={ramp(T, A(123.6), A(124.6))} stroke={5} />
            <Icon name="seats" size={64} color={C.paperInk} draw={ramp(T, A(124.4), A(125.4))} stroke={5} />
            <div style={{ fontFamily: SANS, fontSize: 52, fontWeight: 600, color: C.red, opacity: ramp(T, A(125.4), A(125.9)) }}>?</div>
          </div>
        }
      />
    </AbsoluteFill>
  );
};

/* Who is speaking, to whom, what they need, what they know. */

export const Who: React.FC = () => {
  const T = useT();
  const shots: { from: number; keys: Key[] }[] = [
    { from: A(126.8), keys: [{ t: A(126.8), x: 800, y: 560, w: 900 }, { t: A(128.3), x: 796, y: 556, w: 860 }] },
    { from: A(128.25), keys: [{ t: A(128.25), x: 700, y: 760, w: 1120 }, { t: A(129.3), x: 730, y: 755, w: 1080 }] },
    { from: A(129.3), keys: [{ t: A(129.3), x: 828, y: 322, w: 760 }, { t: A(131.0), x: 828, y: 322, w: 720 }] },
    { from: A(131.0), keys: [{ t: A(131.0), x: 1292, y: 378, w: 660 }, { t: A(132.3), x: 1292, y: 378, w: 630 }] },
    { from: A(132.3), keys: [{ t: A(132.3), x: 810, y: 480, w: 1300 }, { t: A(136.1), x: 806, y: 490, w: 1160 }] },
  ];
  let cur = shots[0];
  for (const s of shots) if (T >= s.from) cur = s;
  return (
    <AbsoluteFill>
      <Room view={camAt(T, cur.keys, EASE_OUT)} T={T} state={{ flicker: 0.5, grade: 0.7 }} />
      <Vignette strength={0.5} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/* "You work here, and someone has to prepare you." From the back row to the screen. */

export const Seated: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(136.0), x: 836, y: 760, w: 1000 },
    { t: A(141.5), x: 832, y: 560, w: 1200 },
    { t: A(146.5), x: 790, y: 380, w: 860 },
    { t: A(149.8), x: SPOT.figure.x, y: SPOT.figure.y, w: 640 },
  ]);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.8, grade: 0.75 }} />
      <Vignette strength={0.55} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the worked example */

const docTimes = [153.26, 153.64, 154.06, 154.44, 154.82, 155.32, 155.78, 156.2, 156.6, 156.96].map(A);
const l1 = [164.16, 164.54].map(A);
const l2 = [165.16, 165.54, 165.8, 166.32, 166.62, 167.1, 167.56, 168.02, 168.38, 168.72].map(A);
const l3 = [169.4, 170.14, 170.38, 170.68, 170.84, 171.16, 171.44, 171.9, 172.38, 172.68, 172.86].map(A);

const DOC_LINE = timed("אין לאפשר לאנשי צוות להיכנס למתחם ההכלה ללא אישור מתאים.", docTimes, {
  0: "same",
  4: "same",
  5: "same",
  6: "same",
  7: "same",
  8: "same",
});
const SCRIPT: Run[][] = [
  timed("שימו לב,", l1, { 0: "changed", 1: "pause" }),
  timed("בשום פנים ואופן אין להיכנס למתחם ההכלה ללא אישור מפורש.", l2, {
    0: "emph",
    1: "emph",
    2: "emph",
    3: "same",
    4: "same",
    5: "same",
    6: "same",
    7: "same",
    8: "same",
    9: "changed",
  }),
  timed("ההנחיה הזאת חלה על כלל אנשי הצוות, ללא יוצא מן הכלל.", l3, Object.fromEntries(l3.map((_, i) => [i, "changed"]))),
];

export const Example: React.FC = () => {
  const T = useT();
  const up = ramp(T, A(158.6), A(160.2));
  const docY = 290 - 200 * up;
  const docScale = 1 - 0.22 * up;
  const scriptIn = ramp(T, A(160.5), A(161.4), EASE_OUT);
  const same = ramp(T, A(173.6), A(174.2));
  const changed = ramp(T, A(175.5), A(176.1));
  return (
    <AbsoluteFill>
      <StageBg />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transform: `translate(0px, ${docY - 290}px) scale(${docScale})`,
          transformOrigin: "960px 290px",
          opacity: ramp(T, A(149.9), A(150.5)),
        }}
      >
        <Paper
          T={T}
          x={260}
          y={290}
          w={1400}
          h={330}
          kind="doc"
          fontSize={46}
          lines={[DOC_LINE]}
          sameGlow={same}
          head={
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
              <ScpMark size={56} color={C.paperInk} />
              <div style={{ height: 2, flex: 1, background: "rgba(0,0,0,0.25)" }} />
            </div>
          }
        />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${(1 - scriptIn) * 700}px)` }}>
        <Paper
          T={T}
          x={260}
          y={440}
          w={1400}
          h={560}
          kind="script"
          fontSize={44}
          lines={SCRIPT}
          marks={ramp(T, A(164.8), A(166.0))}
          sameGlow={same}
          changedGlow={changed}
          head={
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
              <Icon name="podium" size={58} color={C.paperInk} stroke={5} />
              <div style={{ height: 2, flex: 1, background: "rgba(0,0,0,0.2)" }} />
            </div>
          }
        />
      </div>
    </AbsoluteFill>
  );
};

/* "Suddenly there's a person talking to us." The lamp on the lectern comes on. */

export const Presence: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(177.9), x: 790, y: 505, w: 1040 },
    { t: A(185.3), x: 780, y: 500, w: 860 },
  ]);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.5, grade: 0.75, lamp: ramp(T, A(178.0), A(178.5)) }} />
      <Vignette strength={0.55} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/* Interviews and incident logs: from a transcript to something you hear. */

const TURNS: [number, number, number][] = [
  [0, 0.0, 1.6],
  [1, 1.9, 4.4],
  [0, 4.7, 5.6],
  [1, 5.9, 8.8],
  [0, 9.1, 10.0],
  [1, 10.3, 13.0],
];

export const Interview: React.FC = () => {
  const T = useT();
  const scroll = 1820 + ramp(T, A(195.6), A(196.6)) * (1700 - 1820);
  const view = camAt(T, [
    { t: A(185.3), x: 960, y: 540, w: 1920 },
    { t: A(189.0), x: 1000, y: 470, w: 1500 },
  ]);
  const panel = ramp(T, A(193.5), A(194.3), EASE_OUT);
  const third = ramp(T, A(195.8), A(196.4));
  const t0 = A(193.6);
  const span = 13;
  const W = 1320;
  const lane = (who: number, color: string, top: number, seed: number) => (
    <div style={{ position: "absolute", left: 110, top, width: W, height: 70 }}>
      <Wave
        width={W}
        height={70}
        t0={0}
        t1={span}
        sample={(a, b) => {
          const on = TURNS.some(([w, s, e]) => w === who && a >= s && a <= e);
          return on ? speechLike(seed, { level: 0.85, gap: 0.2 })(a, b) : 0;
        }}
        color={color}
        upTo={Math.max(0, T - t0) * 2.2}
      />
    </div>
  );
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Browser src={SCP_096.src} pageW={SCP_096.w} pageH={SCP_096.h} x={260} y={60} w={1400} h={960} scroll={scroll}>
          <Spot r={{ x: 1100, y: 2232, w: 1190, h: 640 }} o={ramp(T, A(189.0), A(189.6)) * (1 - ramp(T, A(195.4), A(195.8)))} />
          <Spot r={R096.incidentLink} o={ramp(T, A(195.9), A(196.4))} />
        </Browser>
      </Cam>
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 1080 - 420 * panel,
          width: 1440,
          height: 380,
          background: "rgba(17,19,23,0.96)",
          borderRadius: 14,
          boxShadow: "0 -20px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
        }}
      >
        <div style={{ position: "absolute", left: 34, top: 28 }}>
          <Icon name="mic" size={46} color={C.voice} />
        </div>
        <div style={{ position: "absolute", left: 34, top: 128 }}>
          <Icon name="mic" size={46} color={C.amber} />
        </div>
        <div style={{ position: "absolute", left: 34, top: 238, opacity: third }}>
          <Icon name="radio" size={46} color={C.redGlow} />
        </div>
        {lane(0, C.voice, 18, 21)}
        {lane(1, C.amber, 118, 37)}
        <div style={{ position: "absolute", left: 110, top: 228, width: W, height: 70, opacity: third }}>
          <Wave
            width={W}
            height={70}
            t0={0}
            t1={6}
            sample={(a, b) => 0.12 + 0.75 * speechLike(53, { level: 0.9, gap: 0.3, jitter: 0.5 })(a, b)}
            color={C.redGlow}
            upTo={Math.max(0, T - A(196.6)) * 2.2}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* The document's spirit, turned into something to sit in. */

export const Experience: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(199.4), x: 836, y: 500, w: 1672 },
    { t: A(207.4), x: 830, y: 450, w: 1420 },
  ]);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.8, grade: 0.75, lamp: 1 }} />
      <Vignette strength={0.5} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

export { SPOT };
