import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Anatomy,
  Captions,
  Console,
  Enter,
  Exercise,
  He,
  Headline,
  Mono,
  Person,
  SectionCard,
  Tile,
} from "../kit";
import { HE, MONO, R } from "../theme";
import { SEQ_1_10, SEQ_1_20_BY_5 } from "../data/output";
import { lin, mix, pop, ramp, rise, Shot, useT, win } from "../time";

/* ------------------------------------------------------------------ */
/* Number line                                                         */
/* ------------------------------------------------------------------ */

type LineSpec = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly min: number;
  readonly max: number;
};

const at = (spec: LineSpec, v: number): number =>
  spec.x + ((v - spec.min) / (spec.max - spec.min)) * spec.width;

/** The axis every sequence in this section is drawn on. */
const NumberLine: React.FC<{
  readonly spec: LineSpec;
  readonly appear: number;
  /** Values that carry a numeral. */
  readonly labels: readonly number[];
  /** Values lit as members of the sequence, with the second each lands. */
  readonly members?: readonly { readonly v: number; readonly at: number }[];
  readonly fontSize?: number;
}> = ({ spec, appear, labels, members = [], fontSize = 34 }) => {
  const t = useT();
  const k = rise(t, appear, 0.7);
  const ticks: number[] = [];
  for (let v = spec.min; v <= spec.max; v++) {
    ticks.push(v);
  }
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: spec.x - 40,
          top: spec.y - 2,
          width: (spec.width + 80) * k,
          height: 4,
          borderRadius: 2,
          backgroundColor: R.lineHi,
        }}
      />
      {ticks.map((v) => {
        const member = members.find((m) => m.v === v);
        const lit = member ? pop(t, member.at, 0.45) : 0;
        const show = rise(
          t,
          appear + 0.2 + ((v - spec.min) / (spec.max - spec.min)) * 0.5,
          0.3,
        );
        const labelled = labels.includes(v);
        return (
          <React.Fragment key={v}>
            <div
              style={{
                position: "absolute",
                left: at(spec, v) - 2,
                top: spec.y - 12,
                width: 4,
                height: 24,
                borderRadius: 2,
                backgroundColor: R.faint,
                opacity: show,
              }}
            />
            {member ? (
              <div
                style={{
                  position: "absolute",
                  left: at(spec, v) - 17,
                  top: spec.y - 17,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: R.mint,
                  boxShadow: `0 0 26px ${R.mint}88`,
                  opacity: lin(t, member.at, member.at + 0.15),
                  transform: `scale(${lit})`,
                }}
              />
            ) : null}
            {labelled ? (
              <div
                style={{
                  position: "absolute",
                  left: at(spec, v) - 50,
                  top: spec.y + 30,
                  width: 100,
                  textAlign: "center",
                  fontFamily: MONO,
                  fontSize,
                  fontWeight: 700,
                  color: member && lit > 0.5 ? R.mint : R.muted,
                  opacity: show,
                }}
              >
                {v}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** One jump along the axis, drawn as it is taken. */
const Hop: React.FC<{
  readonly spec: LineSpec;
  readonly from: number;
  readonly to: number;
  readonly start: number;
  readonly end: number;
  readonly color?: string;
  readonly dashed?: boolean;
  readonly height?: number;
  readonly until?: number;
}> = ({
  spec,
  from,
  to,
  start,
  end,
  color = R.amber,
  dashed = false,
  height,
  until,
}) => {
  const t = useT();
  const k = ramp(t, start, end);
  if (k <= 0) {
    return null;
  }
  const x0 = at(spec, from);
  const x1 = at(spec, to);
  const h = height ?? Math.min(120, (x1 - x0) * 0.55);
  const out = until === undefined ? 1 : 1 - lin(t, until - 0.3, until);
  return (
    <svg
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        opacity: out,
      }}
      width={1920}
      height={1080}
    >
      <path
        d={`M${x0} ${spec.y - 22} Q ${(x0 + x1) / 2} ${spec.y - 22 - h * 2} ${x1} ${spec.y - 22}`}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={dashed ? "0.04 0.04" : 1}
        strokeDashoffset={dashed ? 0 : 1 - k}
        opacity={dashed ? k : 1}
      />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Shots                                                               */
/* ------------------------------------------------------------------ */

const Simple: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Headline
        at={67.9}
        kicker="נתחיל מאחת הפעולות הפשוטות והשימושיות ביותר בתכנות"
        text="יצירת רצף של מספרים"
        size={96}
        top={220}
      />
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 22,
          direction: "ltr",
        }}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const k = pop(t, 71.9 + i * 0.12, 0.45);
          return (
            <div
              key={i}
              style={{
                opacity: lin(t, 71.9 + i * 0.12, 72.0 + i * 0.12),
                transform: `scale(${k})`,
              }}
            >
              <Tile value={String(i + 1)} size={124} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Participants: React.FC = () => {
  const t = useT();
  const N = 8;
  const idAt = (i: number): number =>
    i === 0 ? 79.9 : i === 1 ? 81.9 : 82.5 + (i - 2) * 0.13;
  const rowOut = 1 - lin(t, 83.4, 83.8);

  // A thousand participants, as a thousand dots.
  const COLS = 50;
  const ROWS = 20;
  const filled = Math.round(ramp(t, 84.0, 85.6) * COLS * ROWS);
  const gridIn = lin(t, 83.7, 84.1);

  const manual = "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, …";
  const typed = Math.floor(lin(t, 86.0, 88.2) * manual.length);
  const strike = ramp(t, 87.4, 87.9);

  return (
    <AbsoluteFill>
      <Headline at={73.8} text="מספר מזהה לכל נבדק במחקר" top={150} />

      {/* Eight participants, numbered as the narrator numbers them */}
      <div
        style={{
          position: "absolute",
          top: 380,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 46,
          direction: "ltr",
          opacity: rowOut,
        }}
      >
        {Array.from({ length: N }, (_, i) => {
          const show = rise(t, 74.6 + i * 0.1, 0.4);
          const k = pop(t, idAt(i), 0.45);
          const hot = i < 2 ? win(t, idAt(i), idAt(i) + 1.6, 0.25) : 0;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 26,
                opacity: show,
                transform: `translateY(${(1 - show) * 24}px)`,
              }}
            >
              <div
                style={{
                  padding: 10,
                  borderRadius: 30,
                  backgroundColor: `rgba(255,198,109,${0.16 * hot})`,
                  boxShadow: `0 0 0 3px rgba(255,198,109,${hot})`,
                }}
              >
                <Person
                  size={132}
                  color={i < 2 && hot > 0.1 ? R.text : R.muted}
                />
              </div>
              <div
                style={{
                  opacity: lin(t, idAt(i), idAt(i) + 0.15),
                  transform: `scale(${k})`,
                }}
              >
                <Tile
                  value={String(i + 1)}
                  size={96}
                  color={R.mint}
                  filled={hot > 0.5}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* A thousand of them */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 330,
          opacity: gridIn,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, 20px)`,
          gap: 4,
          direction: "ltr",
        }}
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <div
            key={i}
            style={{
              width: 20,
              height: 20,
              borderRadius: 6,
              backgroundColor: i < filled ? R.mint : `${R.muted}22`,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 1420,
          top: 400,
          width: 380,
          opacity: gridIn,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 118,
            fontWeight: 800,
            color: R.mint,
            lineHeight: 1,
          }}
        >
          {filled.toLocaleString("en-US")}
        </div>
        <He
          size={50}
          weight={600}
          color={R.muted}
          align="center"
          style={{ marginTop: 14 }}
        >
          נבדקים
        </He>
      </div>

      {/* Typing them by hand */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 840,
          opacity: lin(t, 85.9, 86.2),
          fontFamily: MONO,
          fontSize: 46,
          fontWeight: 500,
          color: R.muted,
          direction: "ltr",
          whiteSpace: "pre",
        }}
      >
        <span style={{ position: "relative" }}>
          {manual.slice(0, typed)}
          <span
            style={{
              position: "absolute",
              left: -10,
              top: "52%",
              height: 5,
              borderRadius: 3,
              width: `calc(${strike * 100}% + 20px)`,
              backgroundColor: R.rose,
              opacity: strike > 0 ? 1 : 0,
            }}
          />
        </span>
      </div>

      <Captions
        cues={[
          { at: 75.2, text: "לכל נבדק במחקר — *מספר מזהה*", until: 77.8 },
          { at: 78.0, text: "לנבדק הראשון: המספר *1*" },
          { at: 80.8, text: "לנבדק השני: המספר *2* — וכן הלאה", until: 83.6 },
          { at: 85.3, text: "לא נרצה לכתוב את כל המספרים האלה *באופן ידני*" },
        ]}
        bottom={90}
      />
    </AbsoluteFill>
  );
};

const SEQ_LINE: LineSpec = { x: 310, y: 900, width: 1300, min: 1, max: 10 };

const Arguments: React.FC = () => {
  const t = useT();
  const fromOn = win(t, 99.3, 111.5, 0.3);
  const toOn = win(t, 103.5, 111.5, 0.3);
  return (
    <AbsoluteFill>
      {/* The name, and what it is short for */}
      <div
        style={{ position: "absolute", top: 150, left: 110, direction: "ltr" }}
      >
        <Enter at={90.8} dy={20}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 130,
              fontWeight: 800,
              color: R.blue,
              lineHeight: 1,
            }}
          >
            seq
            <span style={{ color: R.faint }}>()</span>
          </span>
        </Enter>
      </div>
      <div style={{ position: "absolute", top: 150, right: 110, width: 1000 }}>
        <Enter at={88.8}>
          <He size={44} weight={500} color={R.muted}>
            בדיוק בשביל זה קיימת הפונקציה
          </He>
        </Enter>
        <Enter at={92.0} style={{ marginTop: 12 }}>
          <He size={60} weight={800}>
            קיצור של <Mono color={R.blue}>sequence</Mono> — רצף
          </He>
        </Enter>
      </div>

      <Anatomy
        x={110}
        y={340}
        width={1700}
        fn="seq"
        at={95.0}
        end={110.9}
        rowHeight={112}
        args={[
          { name: "from", gloss: "מאיזה מספר *מתחילים*", at: 99.2 },
          { name: "to", gloss: "*הגבול* שאליו רוצים להגיע", at: 103.4 },
          { name: "by", gloss: "גודל *הקפיצה* בין המספרים", at: 107.7 },
        ]}
      />

      {/* The same three ideas, on a line */}
      <NumberLine spec={SEQ_LINE} appear={96.2} labels={[]} />
      <div
        style={{
          position: "absolute",
          left: at(SEQ_LINE, 1) - 22,
          top: SEQ_LINE.y - 22,
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: R.amber,
          opacity: fromOn,
          transform: `scale(${pop(t, 99.3, 0.5)})`,
          boxShadow: `0 0 30px ${R.amber}99`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: at(SEQ_LINE, 1) - 100,
          top: SEQ_LINE.y + 34,
          width: 200,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: fromOn,
        }}
      >
        from
      </div>
      <div
        style={{
          position: "absolute",
          left: at(SEQ_LINE, 10) - 3,
          top: SEQ_LINE.y - 70 * rise(t, 103.5, 0.5),
          width: 6,
          height: 110 * rise(t, 103.5, 0.5),
          borderRadius: 3,
          backgroundColor: R.amber,
          opacity: toOn,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: at(SEQ_LINE, 10) - 100,
          top: SEQ_LINE.y + 34,
          width: 200,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: toOn,
        }}
      >
        to
      </div>
      {[1, 4, 7].map((v, i) => (
        <Hop
          key={v}
          spec={SEQ_LINE}
          from={v}
          to={v + 3}
          start={107.9 + i * 0.5}
          end={108.5 + i * 0.5}
          height={60}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: at(SEQ_LINE, 5.5) - 100,
          top: SEQ_LINE.y - 150,
          width: 200,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: rise(t, 108.9, 0.4),
        }}
      >
        by
      </div>
    </AbsoluteFill>
  );
};

const EX1_LINE: LineSpec = { x: 310, y: 830, width: 1300, min: 1, max: 10 };

const ExampleOne: React.FC = () => (
  <AbsoluteFill>
    <Console
      x={260}
      y={250}
      width={1400}
      fontSize={52}
      at={111.0}
      lines={[
        {
          kind: "in",
          code: "seq(from = 1, to = 10, by = 1)",
          at: 111.4,
          dur: 2.0,
        },
        { kind: "out", text: SEQ_1_10, at: 118.7 },
      ]}
      marks={[
        {
          line: 0,
          text: "from = 1",
          from: 114.5,
          to: 115.8,
          label: "מתחיל ב‑1",
          side: "bottom",
        },
        {
          line: 0,
          text: "to = 10",
          from: 115.8,
          to: 117.0,
          label: "מסתיים ב‑10",
          side: "bottom",
        },
        {
          line: 0,
          text: "by = 1",
          from: 117.0,
          to: 118.6,
          label: "קפיצות של 1",
          side: "bottom",
        },
      ]}
    />
    <NumberLine
      spec={EX1_LINE}
      appear={118.4}
      labels={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
      members={Array.from({ length: 10 }, (_, i) => ({
        v: i + 1,
        at: 119.3 + i * 0.3,
      }))}
      fontSize={40}
    />
    {Array.from({ length: 9 }, (_, i) => (
      <Hop
        key={i}
        spec={EX1_LINE}
        from={i + 1}
        to={i + 2}
        start={119.35 + i * 0.3}
        end={119.6 + i * 0.3}
        height={38}
      />
    ))}
    <Captions
      cues={[
        { at: 111.2, text: "הדוגמה שעל המסך", until: 114.3 },
        { at: 118.8, text: "התוצאה: *וקטור* עם כל המספרים מ‑1 ועד 10" },
      ]}
      bottom={36}
      size={40}
    />
  </AbsoluteFill>
);

const EX2_LINE: LineSpec = { x: 250, y: 800, width: 1420, min: 1, max: 21 };

const ExampleTwo: React.FC = () => {
  const t = useT();
  const limit = rise(t, 126.8, 0.5);
  const miss = win(t, 132.9, 143.4, 0.3);
  const over = pop(t, 140.3, 0.5);
  return (
    <AbsoluteFill>
      <Console
        x={260}
        y={200}
        width={1400}
        fontSize={52}
        at={123.0}
        lines={[
          {
            kind: "in",
            code: "seq(from = 1, to = 20, by = 5)",
            at: 123.4,
            dur: 1.7,
          },
          { kind: "out", text: SEQ_1_20_BY_5, at: 128.5 },
        ]}
        marks={[
          {
            line: 0,
            text: "by = 5",
            from: 125.2,
            to: 126.7,
            label: "קפיצות של 5",
            side: "bottom",
          },
          {
            line: 0,
            text: "to = 20",
            from: 126.7,
            to: 128.4,
            label: "גבול עליון: 20",
            side: "bottom",
          },
          {
            line: 1,
            text: " 1",
            nth: 0,
            from: 129.6,
            to: 130.3,
            color: R.mint,
          },
          { line: 1, text: " 6", from: 130.3, to: 130.8, color: R.mint },
          { line: 1, text: "11", from: 130.8, to: 131.6, color: R.mint },
          { line: 1, text: "16", from: 131.6, to: 132.6, color: R.mint },
        ]}
      />

      <NumberLine
        spec={EX2_LINE}
        appear={126.0}
        labels={[1, 6, 11, 16, 20]}
        members={[
          { v: 1, at: 129.6 },
          { v: 6, at: 130.3 },
          { v: 11, at: 130.8 },
          { v: 16, at: 131.6 },
        ]}
        fontSize={40}
      />
      <Hop
        spec={EX2_LINE}
        from={1}
        to={6}
        start={129.8}
        end={130.3}
        height={70}
      />
      <Hop
        spec={EX2_LINE}
        from={6}
        to={11}
        start={130.4}
        end={130.8}
        height={70}
      />
      <Hop
        spec={EX2_LINE}
        from={11}
        to={16}
        start={131.0}
        end={131.6}
        height={70}
      />

      {/* The limit */}
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 20) - 3,
          top: EX2_LINE.y - 150 * limit,
          width: 6,
          height: 190 * limit,
          borderRadius: 3,
          background: `repeating-linear-gradient(180deg, ${R.amber} 0 14px, transparent 14px 24px)`,
          opacity: limit,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 20) - 130,
          top: EX2_LINE.y - 206,
          width: 260,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: limit,
        }}
      >
        to = 20
      </div>

      {/* 20 is not a member */}
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 20) - 26,
          top: EX2_LINE.y - 26,
          width: 52,
          height: 52,
          borderRadius: 26,
          border: `4px dashed ${R.rose}`,
          boxSizing: "border-box",
          opacity: miss,
          transform: `scale(${mix(1.6, 1, pop(t, 132.9, 0.5))})`,
        }}
      />

      {/* The jump that would have come next */}
      <Hop
        spec={EX2_LINE}
        from={16}
        to={21}
        start={137.0}
        end={139.4}
        color={R.rose}
        dashed
        height={70}
      />
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 21) - 20,
          top: EX2_LINE.y - 20,
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: R.rose,
          opacity: lin(t, 139.3, 139.5),
          transform: `scale(${pop(t, 139.3, 0.45)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 21) - 60,
          top: EX2_LINE.y + 30,
          width: 120,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 700,
          color: R.rose,
          opacity: lin(t, 139.3, 139.6),
        }}
      >
        21
      </div>
      <div
        style={{
          position: "absolute",
          left: at(EX2_LINE, 21) + 50,
          top: EX2_LINE.y - 34,
          opacity: lin(t, 140.3, 140.5),
          transform: `scale(${over})`,
          transformOrigin: "0 50%",
          fontFamily: HE,
          fontSize: 60,
          fontWeight: 800,
          color: R.rose,
          lineHeight: 1,
        }}
      >
        ✕
      </div>

      <Captions
        cues={[
          {
            at: 123.1,
            text: "ומה יקרה אם נשנה את גודל הקפיצה ואת הגבול העליון?",
            until: 128.3,
          },
          {
            at: 128.5,
            text: "מקבלים את המספרים *1, 6, 11* ו‑*16*",
            until: 132.7,
          },
          { at: 132.9, text: "שימו לב: המספר *20* לא מופיע ברצף" },
          {
            at: 136.2,
            text: "הקפיצה הבאה אחרי 16 מביאה ל‑*21* — מעבר לגבול שהגדרנו",
          },
        ]}
        bottom={30}
        size={40}
      />
    </AbsoluteFill>
  );
};

export const Seq: React.FC = () => (
  <>
    <Shot from={63.5} to={67.7} name="part-one">
      <SectionCard
        at={63.6}
        kicker="חלק ראשון"
        title="יצירת נתונים ועיבוד נתונים"
        sub="בשפת `R`"
        subAt={66.9}
      />
    </Shot>
    <Shot from={67.7} to={73.55} name="seq-simple">
      <Simple />
    </Shot>
    <Shot from={73.55} to={88.65} name="seq-participants">
      <Participants />
    </Shot>
    <Shot from={88.65} to={110.9} name="seq-arguments">
      <Arguments />
    </Shot>
    <Shot from={110.9} to={122.9} name="seq-example-1">
      <ExampleOne />
    </Shot>
    <Shot from={122.9} to={142.95} name="seq-example-2">
      <ExampleTwo />
    </Shot>
    <Shot from={142.95} to={156.5} name="seq-exercise">
      <Exercise
        at={143.1}
        steps={[
          {
            at: 145.2,
            text: "צרו משתנה בשם `x`, שמכיל את כל המספרים מ‑1 ועד 100, בקפיצות של 1",
          },
          { at: 151.1, text: "הדפיסו את המשתנה, ובדקו את התוצאה" },
        ]}
      />
    </Shot>
  </>
);
