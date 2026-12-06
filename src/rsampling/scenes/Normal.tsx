import React from "react";
import { AbsoluteFill } from "remotion";
import {
  NORMAL_SAMPLE,
  NORMAL_SAMPLE_2,
  NORMAL_SAMPLE_MEAN,
  NORMAL_SAMPLE_MEAN_2,
} from "../data/output";
import {
  Anatomy,
  Captions,
  Code,
  Console,
  Enter,
  Exercise,
  He,
  Headline,
  Tile,
} from "../kit";
import { MONO, R } from "../theme";
import { lin, mix, pop, ramp, rise, Shot, useT, win } from "../time";
import {
  Axis,
  densityPath,
  normalPdf,
  type Plot,
  plotX,
  plotY,
  stackDots,
} from "./dist";

const mean = (xs: readonly number[]): number =>
  xs.reduce((a, b) => a + b, 0) / xs.length;

/* ------------------------------------------------------------------ */
/* From a list of values to a continuous variable                      */
/* ------------------------------------------------------------------ */

const Continuous: React.FC = () => {
  const t = useT();
  const melt = ramp(t, 350.0, 351.4);
  const X0 = 260;
  const W = 1400;
  // A marker that never rests on a round value: the point of "continuous".
  const u =
    0.5 + 0.38 * Math.sin((t - 350) * 1.1) + 0.06 * Math.sin((t - 350) * 3.7);
  const value = 70 + u * 60;
  const tiles = ["10", "100", '"A"', '"B"'];
  const examples = [
    { at: 353.0, text: "ציונים במבחן אינטליגנציה" },
    { at: 355.1, text: "מדדים של יכולת קוגניטיבית" },
    { at: 357.0, text: "ציונים בשאלון פסיכולוגי" },
  ];

  return (
    <AbsoluteFill>
      <Headline
        at={346.5}
        until={349.7}
        kicker="עד עכשיו"
        text="דגמנו מתוך רשימה של ערכים שהגדרנו מראש"
        top={150}
      />
      <Headline
        at={349.8}
        kicker="אבל מה אם נרצה לדמות"
        text="משתנה *רציף*?"
        top={150}
        size={84}
      />

      {tiles.map((v, i) => {
        const at = 346.9 + i * 0.12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 1920 / 2 - 2 * 190 + i * 190 + 15,
              top: mix(420, 470, melt),
              opacity: lin(t, at, at + 0.15) * (1 - melt),
              transform: `scale(${pop(t, at, 0.4) * mix(1, 0.6, melt)})`,
            }}
          >
            <Tile
              value={v}
              size={160}
              color={i < 2 ? R.mint : R.violet}
              fontScale={i < 2 ? 0.34 : 0.3}
            />
          </div>
        );
      })}

      {/* The continuum */}
      <div
        style={{
          position: "absolute",
          left: X0,
          top: 536,
          width: W * melt,
          height: 12,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${R.violet}, ${R.blue}, ${R.mint})`,
          opacity: melt,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: X0 + u * W - 22,
          top: 520,
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: R.text,
          boxShadow: "0 0 30px rgba(255,255,255,0.7)",
          opacity: lin(t, 351.2, 351.6),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: X0 + u * W - 120,
          top: 420,
          width: 240,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 54,
          fontWeight: 700,
          color: R.text,
          opacity: lin(t, 351.2, 351.6),
        }}
      >
        {value.toFixed(2)}
      </div>

      <div
        style={{
          position: "absolute",
          top: 680,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 30,
          direction: "rtl",
        }}
      >
        {examples.map((ex) => (
          <Enter key={ex.text} at={ex.at}>
            <div
              style={{
                width: 520,
                height: 170,
                backgroundColor: R.panel,
                border: `1px solid ${R.line}`,
                borderTop: `4px solid ${R.blue}`,
                borderRadius: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 30px",
                boxSizing: "border-box",
              }}
            >
              <He
                size={44}
                weight={700}
                align="center"
                style={{ lineHeight: 1.25 }}
              >
                {ex.text}
              </He>
            </div>
          </Enter>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The bell                                                            */
/* ------------------------------------------------------------------ */

const BELL: Plot = { x: 260, y: 880, w: 1400, h: 430, min: -4, max: 4 };
const std = (v: number): number => normalPdf(v, 0, 1);

/** Small outlines of three distributions, for "a statistical distribution"
 *  before any one of them has been named. Laid out right to left. */
const OUTLINES = [1440, 960, 480].map((cx) => ({
  cx,
  plot: { x: cx - 190, y: 800, w: 380, h: 230, min: -3.2, max: 3.2 } as Plot,
}));

const TheBell: React.FC = () => {
  const t = useT();
  const chosen = rise(t, 363.9, 0.5);
  const outlinesOut = 1 - lin(t, 365.3, 365.8);
  const drawn = ramp(t, 366.2, 368.6);
  const axisIn = rise(t, 365.6, 0.6);
  const symmetric = win(t, 369.2, 371.6, 0.3);
  const centre = rise(t, 372.6, 0.6);
  const tails = rise(t, 375.0, 0.6);

  return (
    <AbsoluteFill>
      <Headline
        at={359.1}
        until={365.9}
        kicker="במקרים מסוימים"
        text="נרצה לדגום מתוך *התפלגות סטטיסטית*"
        top={150}
      />
      <div style={{ position: "absolute", top: 300, right: 110, width: 1700 }}>
        <Enter at={362.5} until={365.9}>
          <He size={44} weight={400} color={R.muted}>
            נתחיל מהתפלגות שאתם בוודאי מכירים מקורסי הסטטיסטיקה
          </He>
        </Enter>
      </div>
      <Headline at={366.0} text="ההתפלגות *הנורמלית*" top={150} size={88} />

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        {OUTLINES.map(({ cx, plot }, i) => {
          const on = rise(t, 360.3 + i * 0.35, 0.5) * outlinesOut;
          const stroke = i === 0 ? R.blue : R.muted;
          const common = {
            fill: "none",
            stroke,
            strokeWidth: 6,
            strokeLinecap: "round",
            strokeLinejoin: "round",
          } as const;
          return (
            <g
              key={cx}
              opacity={
                on * (i === 0 ? mix(0.6, 1, chosen) : mix(0.6, 0.25, chosen))
              }
            >
              <line
                x1={plot.x}
                x2={plot.x + plot.w}
                y1={plot.y}
                y2={plot.y}
                stroke={R.lineHi}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {i === 0 ? <path d={densityPath(plot, std)} {...common} /> : null}
              {i === 1 ? (
                <path
                  d={`M${cx - 130} ${plot.y} V${plot.y - 140} H${cx + 130} V${plot.y}`}
                  {...common}
                />
              ) : null}
              {i === 2 ? (
                <>
                  <path
                    d={`M${cx - 120} ${plot.y} V${plot.y - 110} H${cx - 30} V${plot.y}`}
                    {...common}
                  />
                  <path
                    d={`M${cx + 30} ${plot.y} V${plot.y - 200} H${cx + 120} V${plot.y}`}
                    {...common}
                  />
                </>
              ) : null}
            </g>
          );
        })}
        <Axis plot={BELL} ticks={[-3, -2, -1, 0, 1, 2, 3]} opacity={axisIn} />

        {/* Where the values are dense, and where they are sparse */}
        <path
          d={densityPath(BELL, std, -1, 1, true)}
          fill={R.blue}
          opacity={0.55 * centre}
        />
        <path
          d={densityPath(BELL, std, -4, -1.6, true)}
          fill={R.violet}
          opacity={0.4 * tails}
        />
        <path
          d={densityPath(BELL, std, 1.6, 4, true)}
          fill={R.violet}
          opacity={0.4 * tails}
        />

        {/* The two halves, mirrored */}
        <path
          d={densityPath(BELL, std, -4, 0, true)}
          fill={R.amber}
          opacity={0.16 * symmetric}
        />
        <path
          d={densityPath(BELL, std, 0, 4, true)}
          fill={R.amber}
          opacity={0.3 * symmetric}
        />

        <path
          d={densityPath(BELL, std)}
          fill="none"
          stroke={R.blue}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - drawn}
        />
        <line
          x1={plotX(BELL, 0)}
          x2={plotX(BELL, 0)}
          y1={plotY(BELL, std(0)) - 40}
          y2={BELL.y}
          stroke={R.text}
          strokeWidth={4}
          strokeDasharray="12 12"
          opacity={Math.max(symmetric, centre * 0.6)}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: plotX(BELL, 0) - 300,
          top: 372,
          width: 600,
          opacity: symmetric,
        }}
      >
        <He size={46} weight={700} color={R.amber} align="center">
          סימטרית, בצורת פעמון
        </He>
      </div>
      <div
        style={{
          position: "absolute",
          left: plotX(BELL, 0) - 200,
          top: 680,
          width: 400,
          opacity: centre,
        }}
      >
        <He
          size={40}
          weight={800}
          color={R.text}
          align="center"
          style={{ lineHeight: 1.2 }}
        >
          צפיפות גבוהה
          <br />
          סביב הממוצע
        </He>
      </div>
      {[-2.9, 2.9].map((v) => (
        <div
          key={v}
          style={{
            position: "absolute",
            left: plotX(BELL, v) - 170,
            top: 700,
            width: 340,
            opacity: tails,
          }}
        >
          <He
            size={36}
            weight={600}
            color={R.violet}
            align="center"
            style={{ lineHeight: 1.2 }}
          >
            נמוכה יותר
            <br />
            ככל שמתרחקים
          </He>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* rnorm and its arguments                                             */
/* ------------------------------------------------------------------ */

const MINI: Plot = { x: 1250, y: 720, w: 540, h: 260, min: -3.6, max: 3.6 };

const RnormArguments: React.FC = () => {
  const t = useT();
  const nOn = win(t, 386.8, 397.6, 0.3);
  const meanOn = win(t, 390.8, 397.6, 0.3);
  const sdOn = win(t, 395.3, 397.6, 0.3);
  const dots = stackDots(NORMAL_SAMPLE.slice(0, 40), 0.3);

  return (
    <AbsoluteFill>
      <div
        style={{ position: "absolute", top: 150, left: 110, direction: "ltr" }}
      >
        <Enter at={382.2} dy={20}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 124,
              fontWeight: 800,
              color: R.blue,
              lineHeight: 1,
            }}
          >
            rnorm
            <span style={{ color: R.faint }}>()</span>
          </span>
        </Enter>
      </div>
      <div style={{ position: "absolute", top: 150, right: 110, width: 900 }}>
        <Enter at={377.5}>
          <He size={44} weight={500} color={R.muted}>
            בשפת R, הפונקציה שמאפשרת
          </He>
        </Enter>
        <Enter at={379.6} style={{ marginTop: 12 }}>
          <He size={56} weight={800}>
            לדגום מתוך <span style={{ color: R.blue }}>התפלגות נורמלית</span>
          </He>
        </Enter>
      </div>

      <Anatomy
        x={110}
        y={350}
        width={1070}
        fn="rnorm"
        at={383.3}
        end={397.3}
        rowHeight={150}
        args={[
          { name: "n", gloss: "*כמה ערכים* רוצים לדגום", at: 386.8 },
          { name: "mean", gloss: "*ממוצע* ההתפלגות", at: 390.8 },
          { name: "sd", gloss: "*סטיית התקן*", at: 395.3 },
        ]}
      />

      {/* What each argument is, on the curve itself */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <g opacity={rise(t, 384.0, 0.6)}>
          <Axis plot={MINI} ticks={[]} />
          <path
            d={densityPath(MINI, std)}
            fill="none"
            stroke={R.blue}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
        {dots.map((dot) => {
          const at = 387.0 + dot.index * 0.05;
          return (
            <circle
              key={dot.index}
              cx={plotX(MINI, dot.bin * 0.3)}
              cy={MINI.y + 26 + dot.level * 19}
              r={8}
              fill={R.mint}
              opacity={rise(t, at, 0.3) * nOn}
            />
          );
        })}
        <line
          x1={plotX(MINI, 0)}
          x2={plotX(MINI, 0)}
          y1={plotY(MINI, std(0)) - 30}
          y2={MINI.y}
          stroke={R.amber}
          strokeWidth={5}
          opacity={meanOn}
        />
        <g opacity={sdOn}>
          <line
            x1={plotX(MINI, 0)}
            x2={
              plotX(MINI, 0) +
              (plotX(MINI, 1) - plotX(MINI, 0)) * rise(t, 395.4, 0.6)
            }
            y1={plotY(MINI, std(1))}
            y2={plotY(MINI, std(1))}
            stroke={R.amber}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <line
            x1={plotX(MINI, 1)}
            x2={plotX(MINI, 1)}
            y1={plotY(MINI, std(1)) - 14}
            y2={plotY(MINI, std(1)) + 14}
            stroke={R.amber}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={lin(t, 395.9, 396.1)}
          />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: plotX(MINI, 0) - 80,
          top: plotY(MINI, std(0)) - 84,
          width: 160,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: meanOn,
        }}
      >
        mean
      </div>
      <div
        style={{
          position: "absolute",
          left: plotX(MINI, 1) + 16,
          top: plotY(MINI, std(1)) - 24,
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: sdOn,
        }}
      >
        sd
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Turning the two dials                                               */
/* ------------------------------------------------------------------ */

const LIVE: Plot = { x: 200, y: 790, w: 1520, h: 400, min: -6, max: 8 };

const Dials: React.FC = () => {
  const t = useT();
  const sd = mix(1, 2, ramp(t, 398.6, 402.2));
  const mu = mix(0, 2.5, ramp(t, 405.4, 407.6));
  const live = (v: number): number => normalPdf(v, mu, sd);
  const call = `rnorm(n = 100, mean = ${mu.toFixed(1)}, sd = ${sd.toFixed(1)})`;
  const sdHot = win(t, 398.3, 404.6, 0.3);
  const muHot = win(t, 405.0, 408.6, 0.3);
  const cw = 54 * 0.6;

  return (
    <AbsoluteFill>
      {/* The call, with the two numbers that are being turned */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            direction: "ltr",
            fontFamily: MONO,
            fontSize: 54,
            fontWeight: 600,
            whiteSpace: "pre",
            backgroundColor: R.panel,
            border: `1px solid ${R.line}`,
            borderRadius: 20,
            padding: "22px 40px",
          }}
        >
          <Code code={call} />
          <div
            style={{
              position: "absolute",
              left: 40 + 15 * cw - 8,
              top: 18,
              width: 10 * cw + 16,
              height: 78,
              borderRadius: 12,
              border: `3px solid ${R.amber}`,
              backgroundColor: `${R.amber}1c`,
              opacity: muHot,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 40 + 27 * cw - 8,
              top: 18,
              width: 8 * cw + 16,
              height: 78,
              borderRadius: 12,
              border: `3px solid ${R.amber}`,
              backgroundColor: `${R.amber}1c`,
              opacity: sdHot,
            }}
          />
        </div>
      </div>

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <Axis
          plot={LIVE}
          ticks={[-6, -4, -2, 0, 2, 4, 6, 8]}
          opacity={rise(t, 397.5, 0.5)}
        />
        {/* Where it started */}
        <path
          d={densityPath(LIVE, std)}
          fill="none"
          stroke={R.faint}
          strokeWidth={4}
          strokeDasharray="10 10"
          opacity={lin(t, 398.6, 399.2)}
        />
        <path
          d={densityPath(LIVE, live, LIVE.min, LIVE.max, true)}
          fill={R.blue}
          opacity={0.16}
        />
        <path
          d={densityPath(LIVE, live)}
          fill="none"
          stroke={R.blue}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={rise(t, 397.5, 0.5)}
        />
        {/* The hundred values R drew, stretched and shifted with the curve */}
        {NORMAL_SAMPLE.map((z, i) => (
          <circle
            key={i}
            cx={plotX(LIVE, mu + sd * z)}
            cy={LIVE.y - 16 - (i % 4) * 5}
            r={8}
            fill={R.mint}
            opacity={0.7 * rise(t, 397.7 + i * 0.008, 0.4)}
          />
        ))}
        <line
          x1={plotX(LIVE, mu)}
          x2={plotX(LIVE, mu)}
          y1={plotY(LIVE, live(mu)) - 30}
          y2={LIVE.y}
          stroke={R.amber}
          strokeWidth={5}
          opacity={muHot}
        />
        <g opacity={sdHot}>
          <line
            x1={plotX(LIVE, mu - sd)}
            x2={plotX(LIVE, mu + sd)}
            y1={plotY(LIVE, live(mu + sd))}
            y2={plotY(LIVE, live(mu + sd))}
            stroke={R.amber}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {[-1, 1].map((side) => (
            <line
              key={side}
              x1={plotX(LIVE, mu + side * sd)}
              x2={plotX(LIVE, mu + side * sd)}
              y1={plotY(LIVE, live(mu + sd)) - 16}
              y2={plotY(LIVE, live(mu + sd)) + 16}
              stroke={R.amber}
              strokeWidth={5}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>

      <Captions
        cues={[
          {
            at: 397.6,
            text: "ככל שנגדיל את *סטיית התקן* — הערכים יהיו מפוזרים יותר סביב הממוצע",
          },
          { at: 405.0, text: "אם נשנה את *הממוצע* — נזיז את מרכז ההתפלגות" },
        ]}
        bottom={30}
        size={40}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The distribution, and the sample                                    */
/* ------------------------------------------------------------------ */

const THEORY: Plot = { x: 1060, y: 830, w: 700, h: 330, min: -3.4, max: 3.4 };
const GOT: Plot = { x: 160, y: 830, w: 700, h: 330, min: -3.4, max: 3.4 };
const BIN = 0.4;

const TwoThings: React.FC = () => {
  const t = useT();
  const dots = stackDots(NORMAL_SAMPLE, BIN);
  const sampleMean = mean(NORMAL_SAMPLE);
  const theoryIn = rise(t, 411.0, 0.6);
  const gotIn = rise(t, 415.0, 0.6);
  const differ = rise(t, 419.0, 0.5);

  return (
    <AbsoluteFill>
      <Headline
        at={408.6}
        text="חשוב מאוד להבחין בין שני דברים"
        top={136}
        size={60}
      />

      {[
        { x: 1010, title: "ההתפלגות שממנה דוגמים", k: theoryIn, c: R.blue },
        { x: 110, title: "המדגם שקיבלנו בפועל", k: gotIn, c: R.mint },
      ].map((panel) => (
        <div
          key={panel.title}
          style={{
            position: "absolute",
            left: panel.x,
            top: 270,
            width: 800,
            height: 740,
            opacity: panel.k,
            transform: `translateY(${(1 - panel.k) * 24}px)`,
            backgroundColor: R.panel,
            border: `1px solid ${R.line}`,
            borderTop: `4px solid ${panel.c}`,
            borderRadius: 28,
            boxSizing: "border-box",
          }}
        >
          <He size={46} weight={800} align="center" style={{ marginTop: 28 }}>
            {panel.title}
          </He>
        </div>
      ))}

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <g opacity={theoryIn}>
          <Axis plot={THEORY} ticks={[-2, 0, 2]} />
          <path
            d={densityPath(THEORY, std, THEORY.min, THEORY.max, true)}
            fill={R.blue}
            opacity={0.18}
          />
          <path
            d={densityPath(THEORY, std)}
            fill="none"
            stroke={R.blue}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={plotX(THEORY, 0)}
            x2={plotX(THEORY, 0)}
            y1={plotY(THEORY, std(0)) - 24}
            y2={THEORY.y}
            stroke={R.amber}
            strokeWidth={5}
          />
        </g>
        <g opacity={gotIn}>
          <Axis plot={GOT} ticks={[-2, 0, 2]} />
          {dots.map((dot) => {
            const at = 415.4 + dot.index * 0.02;
            const k = rise(t, at, 0.45);
            const y = GOT.y - 14 - dot.level * 20;
            return (
              <circle
                key={dot.index}
                cx={plotX(GOT, dot.bin * BIN)}
                cy={mix(y - 80, y, k)}
                r={9}
                fill={R.mint}
                opacity={0.85 * k}
              />
            );
          })}
          <line
            x1={plotX(GOT, sampleMean)}
            x2={plotX(GOT, sampleMean)}
            y1={GOT.y - 380}
            y2={GOT.y}
            stroke={R.amber}
            strokeWidth={5}
            opacity={differ}
          />
          <line
            x1={plotX(GOT, 0)}
            x2={plotX(GOT, 0)}
            y1={GOT.y - 380}
            y2={GOT.y}
            stroke={R.text}
            strokeWidth={3}
            strokeDasharray="8 10"
            opacity={differ * 0.6}
          />
        </g>
      </svg>

      {/* The numbers, side by side */}
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 912,
          width: 800,
          textAlign: "center",
          opacity: rise(t, 411.6, 0.5),
          direction: "ltr",
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 700,
          color: R.amber,
          whiteSpace: "pre",
        }}
      >
        mean = 0 sd = 1
      </div>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 912,
          width: 800,
          textAlign: "center",
          opacity: differ,
          direction: "ltr",
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 700,
          color: R.amber,
          whiteSpace: "pre",
        }}
      >
        mean = 0.109 sd = 0.898
      </div>
      <div
        style={{
          position: "absolute",
          left: 860,
          top: 590,
          width: 200,
          textAlign: "center",
          opacity: lin(t, 419.3, 419.6),
          transform: `scale(${pop(t, 419.3, 0.5)})`,
          fontFamily: MONO,
          fontSize: 110,
          fontWeight: 800,
          color: R.rose,
        }}
      >
        ≠
      </div>
    </AbsoluteFill>
  );
};

const SMALL: Plot = { x: 1150, y: 760, w: 620, h: 300, min: -3.4, max: 3.4 };

const SampleMean: React.FC = () => {
  const t = useT();
  const second = ramp(t, 431.4, 432.4);
  const first = stackDots(NORMAL_SAMPLE, BIN);
  const again = stackDots(NORMAL_SAMPLE_2, BIN);
  const m = mix(mean(NORMAL_SAMPLE), mean(NORMAL_SAMPLE_2), second);
  const markIn = rise(t, 429.6, 0.5);

  return (
    <AbsoluteFill>
      <Console
        x={110}
        y={170}
        width={980}
        fontSize={36}
        at={421.2}
        rows={6}
        lines={[
          {
            kind: "in",
            code: "x <- rnorm(n = 100, mean = 0, sd = 1)",
            at: 421.5,
            dur: 4.8,
          },
          { kind: "in", code: "mean(x)", at: 427.1, dur: 1.2 },
          { kind: "out", text: NORMAL_SAMPLE_MEAN, at: 429.6 },
          {
            kind: "in",
            code: "x <- rnorm(n = 100, mean = 0, sd = 1)",
            at: 431.3,
            dur: 0.5,
          },
          { kind: "in", code: "mean(x)", at: 431.9, dur: 0.3 },
          { kind: "out", text: NORMAL_SAMPLE_MEAN_2, at: 432.3 },
        ]}
        marks={[
          { line: 0, text: "n = 100", from: 421.8, to: 423.4 },
          { line: 0, text: "mean = 0", from: 424.6, to: 425.8 },
          { line: 0, text: "sd = 1", from: 425.8, to: 427.0 },
          { line: 2, text: "0.1088874", from: 430.4, to: 437.2, color: R.mint },
          {
            line: 5,
            text: "-0.03069816",
            from: 432.4,
            to: 437.2,
            color: R.mint,
          },
        ]}
      />
      <div style={{ position: "absolute", left: 110, top: 640, width: 980 }}>
        <Enter at={430.5}>
          <He size={44} weight={700}>
            פעם מעט <span style={{ color: R.mint }}>גדול</span> מ‑0
          </He>
        </Enter>
        <Enter at={432.0} style={{ marginTop: 8 }}>
          <He size={44} weight={700}>
            ופעם מעט <span style={{ color: R.mint }}>קטן</span> מ‑0
          </He>
        </Enter>
      </div>

      {/* The hundred observations, and where their mean falls */}
      <div style={{ position: "absolute", left: 1150, top: 170, width: 620 }}>
        <Enter at={422.0}>
          <He size={40} weight={700} align="center">
            100 התצפיות שנדגמו
          </He>
        </Enter>
      </div>
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <g opacity={rise(t, 422.0, 0.6)}>
          <Axis plot={SMALL} ticks={[-2, 0, 2]} />
          <path
            d={densityPath(SMALL, std)}
            fill="none"
            stroke={R.blue}
            strokeWidth={4}
            strokeDasharray="10 10"
            opacity={0.7}
          />
        </g>
        {first.map((dot) => {
          const k = rise(t, 426.9 + dot.index * 0.012, 0.4) * (1 - second);
          const y = SMALL.y - 14 - dot.level * 20;
          return (
            <circle
              key={`a${dot.index}`}
              cx={plotX(SMALL, dot.bin * BIN)}
              cy={mix(y - 60, y, Math.min(1, k * 1.2))}
              r={9}
              fill={R.mint}
              opacity={0.85 * k}
            />
          );
        })}
        {again.map((dot) => {
          const y = SMALL.y - 14 - dot.level * 20;
          return (
            <circle
              key={`b${dot.index}`}
              cx={plotX(SMALL, dot.bin * BIN)}
              cy={y}
              r={9}
              fill={R.mint}
              opacity={0.85 * second}
            />
          );
        })}
        <line
          x1={plotX(SMALL, 0)}
          x2={plotX(SMALL, 0)}
          y1={SMALL.y - 420}
          y2={SMALL.y}
          stroke={R.text}
          strokeWidth={3}
          strokeDasharray="8 10"
          opacity={0.55 * markIn}
        />
        <line
          x1={plotX(SMALL, m)}
          x2={plotX(SMALL, m)}
          y1={SMALL.y - 420}
          y2={SMALL.y}
          stroke={R.amber}
          strokeWidth={6}
          opacity={markIn}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: plotX(SMALL, m) - 150,
          top: SMALL.y - 480,
          width: 300,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 36,
          fontWeight: 700,
          color: R.amber,
          opacity: markIn,
        }}
      >
        mean(x)
      </div>

      <Captions
        cues={[
          {
            at: 433.2,
            text: "זה *טבעי לחלוטין* — ונובע מהאקראיות של תהליך הדגימה",
          },
        ]}
        bottom={44}
      />
    </AbsoluteFill>
  );
};

export const Normal: React.FC = () => (
  <>
    <Shot from={346.3} to={358.9} name="normal-continuous">
      <Continuous />
    </Shot>
    <Shot from={358.9} to={377.3} name="normal-bell">
      <TheBell />
    </Shot>
    <Shot from={377.3} to={397.4} name="normal-arguments">
      <RnormArguments />
    </Shot>
    <Shot from={397.4} to={408.4} name="normal-dials">
      <Dials />
    </Shot>
    <Shot from={408.4} to={421.1} name="normal-two-things">
      <TwoThings />
    </Shot>
    <Shot from={421.1} to={437.0} name="normal-sample-mean">
      <SampleMean />
    </Shot>
    <Shot from={437.0} to={446.7} name="normal-exercise">
      <Exercise
        at={437.1}
        lead="נסו כעת"
        steps={[
          {
            at: 437.7,
            text: "צרו *100 דגימות* מהתפלגות נורמלית עם ממוצע 0 וסטיית תקן 1",
          },
          { at: 442.8, text: "הדפיסו את הערכים שקיבלתם" },
        ]}
      />
    </Shot>
  </>
);
