import React from "react";
import { AbsoluteFill } from "remotion";
import { UNIFORM_OUTPUT, UNIFORM_SAMPLE } from "../data/output";
import {
  Anatomy,
  Captions,
  Console,
  Enter,
  Exercise,
  He,
  Headline,
  SectionCard,
} from "../kit";
import { MONO, R } from "../theme";
import { lin, mix, pop, ramp, rise, Shot, useT, win } from "../time";
import { Axis, densityPath, normalPdf, type Plot, plotX, plotY } from "./dist";

/* ------------------------------------------------------------------ */
/* From the bell to the rectangle                                      */
/* ------------------------------------------------------------------ */

const U: Plot = { x: 260, y: 800, w: 1400, h: 440, min: -4, max: 4 };
/** Half-width of the uniform the bell turns into; its density follows. */
const HALF = 2.5;
const FLAT = 1 / (2 * HALF);

const std = (v: number): number => normalPdf(v, 0, 1);
const flat = (v: number): number => (Math.abs(v) <= HALF + 1e-6 ? FLAT : 0);
const between = (v: number, k: number): number => mix(std(v), flat(v), k);

/** The curve partway from bell to rectangle. Sampled on both sides of each
 *  edge, so the rectangle's walls end up vertical and not slightly leaning. */
const shapePath = (k: number, closed: boolean): string => {
  const vs: number[] = [];
  for (let i = -80; i <= 80; i++) {
    vs.push(i / 20);
  }
  vs.push(-HALF - 1e-4, HALF + 1e-4);
  vs.sort((a, b) => a - b);
  let d = vs
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"}${plotX(U, v).toFixed(1)} ${plotY(U, between(v, k)).toFixed(1)}`,
    )
    .join(" ");
  if (closed) {
    d += ` L${plotX(U, U.max)} ${U.y} L${plotX(U, U.min)} ${U.y} Z`;
  }
  return d;
};

const STEMS = [-2, -1, 0, 1, 2];

const Shape: React.FC = () => {
  const t = useT();
  const drawn = ramp(t, 452.4, 453.9);
  const k = ramp(t, 457.5, 459.5);
  const centre = win(t, 455.9, 457.5, 0.3);
  const level = win(t, 459.3, 462.0, 0.3);
  const range = rise(t, 459.9, 0.5);
  const box = ramp(t, 465.4, 466.9);
  const named = rise(t, 469.6, 0.5);

  const left = plotX(U, -HALF);
  const right = plotX(U, HALF);
  const top = plotY(U, FLAT);

  return (
    <AbsoluteFill>
      <Headline
        at={452.4}
        until={457.3}
        kicker="בהתפלגות הנורמלית"
        text="הצפיפות *גבוהה יותר* באזור הממוצע"
      />
      <Headline
        at={457.5}
        kicker="בהתפלגות האחידה"
        text="הצפיפות *זהה* לאורך כל הטווח"
      />

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <Axis plot={U} ticks={[]} opacity={rise(t, 452.3, 0.5)} />

        <path
          d={shapePath(k, true)}
          fill={R.blue}
          opacity={mix(0.12, 0.22, box)}
        />
        <path
          d={densityPath(U, std, -1, 1, true)}
          fill={R.blue}
          opacity={0.5 * centre}
        />

        {/* One height per place on the axis: unequal under the bell, equal
            once it has flattened. */}
        {STEMS.map((v, i) => {
          const on = rise(t, 454.5 + i * 0.1, 0.4) * (1 - lin(t, 461.7, 462.1));
          const y = plotY(U, between(v, k));
          return (
            <g key={v} opacity={on}>
              <line
                x1={plotX(U, v)}
                x2={plotX(U, v)}
                y1={U.y}
                y2={y}
                stroke={R.amber}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <circle cx={plotX(U, v)} cy={y} r={13} fill={R.amber} />
            </g>
          );
        })}
        <line
          x1={left - 60}
          x2={right + 60}
          y1={top}
          y2={top}
          stroke={R.amber}
          strokeWidth={3}
          strokeDasharray="12 12"
          opacity={level}
        />

        <path
          d={shapePath(k, false)}
          fill="none"
          stroke={R.blue}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - drawn}
        />

        {/* The rectangle, traced when the narrator names it */}
        <rect
          x={left}
          y={top}
          width={right - left}
          height={U.y - top}
          fill="none"
          stroke={R.amber}
          strokeWidth={7}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - box}
          opacity={lin(t, 465.4, 465.6)}
        />

        {/* The range the values come from */}
        <g opacity={range * (1 - lin(t, 465.2, 465.6))}>
          <line
            x1={left}
            x2={right}
            y1={U.y + 46}
            y2={U.y + 46}
            stroke={R.mint}
            strokeWidth={4}
          />
          {[left, right].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1={U.y + 30}
              y2={U.y + 62}
              stroke={R.mint}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: plotX(U, 0) - 120,
          top: U.y + 22,
          width: 240,
          opacity: centre,
        }}
      >
        <He size={38} weight={700} color={R.blue} align="center">
          הממוצע
        </He>
      </div>
      <div
        style={{
          position: "absolute",
          left: plotX(U, 0) - 150,
          top: U.y + 58,
          width: 300,
          opacity: range * (1 - lin(t, 465.2, 465.6)),
        }}
      >
        <div
          style={{
            margin: "0 auto",
            width: 170,
            backgroundColor: R.bg,
            borderRadius: 10,
            transform: "translateY(-36px)",
          }}
        >
          <He size={38} weight={700} color={R.mint} align="center">
            הטווח
          </He>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: right - left,
          height: U.y - top,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: named,
          transform: `scale(${mix(0.94, 1, named)})`,
        }}
      >
        <He size={72} weight={800} color={R.amber} align="center">
          התפלגות מלבנית
        </He>
      </div>

      <Captions
        cues={[
          {
            at: 461.9,
            text: "אם נציג את פונקציית הצפיפות באופן גרפי, נקבל *מלבן*",
          },
          { at: 467.5, text: "ולכן היא נקראת לפעמים גם *התפלגות מלבנית*" },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* runif and its arguments                                             */
/* ------------------------------------------------------------------ */

const MINI = { left: 1310, right: 1730, base: 720, top: 560 };

const RunifArguments: React.FC = () => {
  const t = useT();
  const nOn = win(t, 479.0, 484.7, 0.3);
  const minOn = win(t, 480.5, 484.7, 0.3);
  const maxOn = win(t, 482.5, 484.7, 0.3);
  const edge = (on: number): { stroke: string; strokeWidth: number } => ({
    stroke: on > 0.5 ? R.amber : R.blue,
    strokeWidth: mix(6, 9, on),
  });

  return (
    <AbsoluteFill>
      <div
        style={{ position: "absolute", top: 150, left: 110, direction: "ltr" }}
      >
        <Enter at={475.2} dy={20}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 124,
              fontWeight: 800,
              color: R.blue,
              lineHeight: 1,
            }}
          >
            runif
            <span style={{ color: R.faint }}>()</span>
          </span>
        </Enter>
      </div>
      <div style={{ position: "absolute", top: 150, right: 110, width: 900 }}>
        <Enter at={471.7}>
          <He size={44} weight={500} color={R.muted}>
            בשפת R, הפונקציה שמאפשרת
          </He>
        </Enter>
        <Enter at={472.5} style={{ marginTop: 12 }}>
          <He size={56} weight={800}>
            לדגום מתוך <span style={{ color: R.blue }}>התפלגות אחידה</span>
          </He>
        </Enter>
      </div>

      <Anatomy
        x={110}
        y={350}
        width={1070}
        fn="runif"
        at={476.4}
        end={484.4}
        rowHeight={150}
        args={[
          { name: "n", gloss: "*מספר הדגימות*", at: 479.0 },
          { name: "min", gloss: "*הערך המינימלי* של ההתפלגות", at: 480.5 },
          { name: "max", gloss: "*הערך המקסימלי* שלה", at: 482.5 },
        ]}
      />

      {/* What each argument is, on the rectangle itself */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <g opacity={rise(t, 477.0, 0.6)}>
          <line
            x1={MINI.left - 70}
            x2={MINI.right + 70}
            y1={MINI.base}
            y2={MINI.base}
            stroke={R.lineHi}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <rect
            x={MINI.left}
            y={MINI.top}
            width={MINI.right - MINI.left}
            height={MINI.base - MINI.top}
            fill={R.blue}
            opacity={0.14}
          />
          <line
            x1={MINI.left}
            x2={MINI.right}
            y1={MINI.top}
            y2={MINI.top}
            stroke={R.blue}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={MINI.left}
            x2={MINI.left}
            y1={MINI.top}
            y2={MINI.base}
            strokeLinecap="round"
            {...edge(minOn)}
          />
          <line
            x1={MINI.right}
            x2={MINI.right}
            y1={MINI.top}
            y2={MINI.base}
            strokeLinecap="round"
            {...edge(maxOn)}
          />
        </g>
        {UNIFORM_SAMPLE.map((v, i) => (
          <circle
            key={i}
            cx={mix(MINI.left, MINI.right, (v - 1) / 99)}
            cy={MINI.base - 22}
            r={11}
            fill={R.mint}
            opacity={rise(t, 479.1 + i * 0.07, 0.3) * nOn}
          />
        ))}
      </svg>
      {[
        { label: "min", x: MINI.left, on: minOn },
        { label: "max", x: MINI.right, on: maxOn },
      ].map((tag) => (
        <div
          key={tag.label}
          style={{
            position: "absolute",
            left: tag.x - 80,
            top: MINI.base + 20,
            width: 160,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 38,
            fontWeight: 700,
            color: R.amber,
            opacity: tag.on,
          }}
        >
          {tag.label}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Ten numbers between 1 and 100                                       */
/* ------------------------------------------------------------------ */

const LINE: Plot = { x: 200, y: 810, w: 1520, h: 0, min: 1, max: 100 };
const BAND_HEIGHT = 120;
/** Two stretches of the range with the same length. */
const BANDS = [
  [10, 30],
  [65, 85],
] as const;

/** Values that would land on top of an earlier one are lifted a row. */
const PLACED = UNIFORM_SAMPLE.map((v, i) => ({
  v,
  level: UNIFORM_SAMPLE.slice(0, i).filter((w) => Math.abs(w - v) < 1).length,
}));

const READ_ALOUD = [
  { v: 12.41405, at: 498.6 },
  { v: 53.19785, at: 500.3 },
];

const Example: React.FC = () => {
  const t = useT();
  const bands = rise(t, 505.9, 0.6);

  return (
    <AbsoluteFill>
      <Headline
        at={484.6}
        kicker="דוגמה"
        text="עשרה מספרים אקראיים, מהתפלגות אחידה *בין 1 ל‑100*"
        size={56}
      />

      <Console
        x={150}
        y={300}
        width={1620}
        fontSize={34}
        at={484.8}
        rows={3}
        lines={[
          {
            kind: "in",
            code: "runif(n = 10, min = 1, max = 100)",
            at: 485.0,
            // One argument at a time, as the narrator names them.
            stops: [
              [485.0, 0],
              [485.8, 6],
              [487.1, 6],
              [487.9, 12],
              [490.4, 12],
              [491.1, 21],
              [491.3, 21],
              [491.9, 33],
            ],
          },
          { kind: "out", text: UNIFORM_OUTPUT, at: 492.4 },
        ]}
        marks={[
          { line: 1, text: "12.41405", from: 498.6, to: 502.3 },
          { line: 1, text: "53.19785", from: 500.3, to: 502.3 },
        ]}
      />

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        {/* The density over the range, and two equal stretches of it */}
        <g opacity={bands}>
          <rect
            x={plotX(LINE, 1)}
            y={LINE.y - BAND_HEIGHT}
            width={plotX(LINE, 100) - plotX(LINE, 1)}
            height={BAND_HEIGHT}
            fill={R.blue}
            opacity={0.12}
          />
          <path
            d={`M${plotX(LINE, 1)} ${LINE.y} V${LINE.y - BAND_HEIGHT} H${plotX(LINE, 100)} V${LINE.y}`}
            fill="none"
            stroke={R.blue}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </g>
        {BANDS.map(([from, to], i) => (
          <rect
            key={from}
            x={plotX(LINE, from)}
            y={LINE.y - BAND_HEIGHT}
            width={plotX(LINE, to) - plotX(LINE, from)}
            height={BAND_HEIGHT}
            fill={R.amber}
            opacity={0.42 * rise(t, 506.9 + i * 0.7, 0.5)}
          />
        ))}

        <Axis
          plot={LINE}
          ticks={[1, 25, 50, 75, 100]}
          opacity={rise(t, 491.9, 0.5)}
        />

        {/* The draws step back once the density is the subject: a sample of
            ten does not fill two equal stretches equally, and the claim on
            screen is about probability, not about these ten. */}
        {PLACED.map((dot, i) => {
          const read = READ_ALOUD.find((r) => r.v === dot.v);
          const hot = read ? win(t, read.at, 502.3, 0.25) : 0;
          return (
            <circle
              key={i}
              cx={plotX(LINE, dot.v)}
              cy={LINE.y - 18 - dot.level * 30}
              r={mix(13, 18, hot)}
              fill={hot > 0.5 ? R.amber : R.mint}
              opacity={pop(t, 492.7 + i * 0.12, 0.4) * mix(1, 0.22, bands)}
            />
          );
        })}
      </svg>

      {/* The two values the narrator reads, named on the axis */}
      {READ_ALOUD.map((read) => (
        <div
          key={read.v}
          style={{
            position: "absolute",
            left: plotX(LINE, read.v) - 130,
            top: LINE.y - 118,
            width: 260,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 44,
            fontWeight: 700,
            color: R.amber,
            opacity: win(t, read.at, 502.3, 0.25),
            transform: `translateY(${(1 - rise(t, read.at, 0.4)) * 12}px)`,
          }}
        >
          {read.v.toFixed(5)}
        </div>
      ))}

      {BANDS.map(([from, to], i) => (
        <div
          key={from}
          style={{
            position: "absolute",
            left: plotX(LINE, (from + to) / 2) - 200,
            top: LINE.y - BAND_HEIGHT - 66,
            width: 400,
            opacity: rise(t, 506.9 + i * 0.7, 0.5),
          }}
        >
          <He size={38} weight={700} color={R.amber} align="center">
            טווח באורך {to - from}
          </He>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: plotX(LINE, 47.5) - 60,
          top: LINE.y - BAND_HEIGHT - 84,
          width: 120,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 64,
          fontWeight: 700,
          color: R.text,
          opacity: rise(t, 510.2, 0.4),
        }}
      >
        =
      </div>

      <Captions
        cues={[
          { at: 492.5, text: "המספרים שנקבל *אינם בהכרח מספרים שלמים*" },
          { at: 502.6, text: "כי אנחנו דוגמים מתוך *התפלגות רציפה*" },
          {
            at: 506.0,
            text: "לכל שני טווחים *באורך זהה* יש *אותה הסתברות* להיבחר",
          },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const Uniform: React.FC = () => (
  <>
    <Shot from={446.7} to={452.2} name="Uniform card">
      <SectionCard
        at={446.9}
        kicker="התפלגות נוספת"
        title="ההתפלגות *האחידה*"
        titleAt={448.4}
        sub="Uniform Distribution"
        subAt={450.7}
      />
    </Shot>
    <Shot from={452.2} to={471.4} name="Bell to rectangle">
      <Shape />
    </Shot>
    <Shot from={471.4} to={484.4} name="runif arguments">
      <RunifArguments />
    </Shot>
    <Shot from={484.4} to={512.0} name="runif example">
      <Example />
    </Shot>
    <Shot from={512.0} to={520.6} name="Exercise: runif">
      <Exercise
        at={512.1}
        lead="נסו בעצמכם"
        steps={[
          { at: 512.6, text: "דגמו מספר ערכים מתוך *התפלגות אחידה*" },
          { at: 515.8, text: "בטווח שבין `-10` ל‑`+10`" },
        ]}
      />
    </Shot>
  </>
);
