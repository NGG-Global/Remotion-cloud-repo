import React from "react";
import { AbsoluteFill } from "remotion";
import { CONVERGENCE, DRAWS, DRAWS_EQUAL, SAMPLE_ERROR } from "../data/output";
import {
  Anatomy,
  Captions,
  CodeStrip,
  Console,
  Enter,
  Exercise,
  He,
  Headline,
  Person,
  Rich,
  SectionCard,
  Tile,
} from "../kit";
import { HE, MONO, R } from "../theme";
import { hash, lin, mix, pop, ramp, rise, Shot, useT, win } from "../time";

/** The two values in the lesson's vector keep one colour each throughout. */
const TEN = R.amber;
const HUNDRED = R.blue;
const colourOf = (v: number): string => (v === 10 ? TEN : HUNDRED);

/* ------------------------------------------------------------------ */
/* Why randomness                                                      */
/* ------------------------------------------------------------------ */

const SHUFFLE = [4, 1, 7, 2, 0, 6, 3, 5];
const POOL_PICKS = [3, 17, 26, 9, 32];

const WhyRandom: React.FC = () => {
  const t = useT();
  const SIZE = 118;
  const GAP = 22;
  const x0 = (1920 - (8 * SIZE + 7 * GAP)) / 2;
  const move = ramp(t, 164.6, 166.2);
  const rowOut = 1 - lin(t, 166.9, 167.3);

  return (
    <AbsoluteFill>
      <Headline
        at={159.4}
        until={162.6}
        kicker="עד עכשיו"
        text="יצרנו מספרים לפי *סדר קבוע מראש*"
        top={150}
      />
      <Headline
        at={162.7}
        until={167.2}
        kicker="אבל במחקרים בפסיכולוגיה"
        text="מתעניינים לא פעם דווקא *באקראיות*"
        top={150}
      />

      {/* An ordered row, then the same row out of order */}
      {SHUFFLE.map((slot, i) => {
        const from = x0 + i * (SIZE + GAP);
        const to = x0 + slot * (SIZE + GAP);
        const lift = Math.sin(move * Math.PI) * (i % 2 === 0 ? -90 : 90);
        const show = pop(t, 159.6 + i * 0.07, 0.4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: mix(from, to, move),
              top: 500 + lift,
              opacity: lin(t, 159.6 + i * 0.07, 159.75 + i * 0.07) * rowOut,
              transform: `scale(${show})`,
            }}
          >
            <Tile
              value={String(i + 1)}
              size={SIZE}
              color={move > 0.5 ? R.blue : R.mint}
            />
          </div>
        );
      })}

      {/* Two things a psychologist simulates */}
      <Headline at={167.4} text="נרצה, למשל, לדמות:" top={150} size={60} />

      <div
        style={{
          position: "absolute",
          left: 1000,
          top: 290,
          width: 810,
          height: 560,
          opacity: rise(t, 167.9, 0.5),
          backgroundColor: R.panel,
          border: `1px solid ${R.line}`,
          borderRadius: 28,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 70,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 46,
            direction: "ltr",
          }}
        >
          {["A", "B"].map((option, i) => {
            // The choice flips at random until the narrator moves on.
            const tick = Math.floor((t - 168.8) / 0.42);
            const chosen = t > 168.8 && (hash(tick + 5) > 0.5 ? 0 : 1) === i;
            return (
              <div
                key={option}
                style={{
                  transform: `scale(${chosen ? 1.08 : 1})`,
                  boxShadow: chosen ? `0 0 50px ${R.violet}77` : "none",
                  borderRadius: 36,
                }}
              >
                <Tile
                  value={option}
                  size={170}
                  color={R.violet}
                  filled={chosen}
                  fontScale={0.5}
                />
              </div>
            );
          })}
          <div style={{ marginLeft: 30 }}>
            <Person size={190} color={R.muted} />
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 54, left: 30, right: 30 }}>
          <He size={44} weight={700} align="center" style={{ lineHeight: 1.3 }}>
            בחירות של נבדקים
            <br />
            <span style={{ color: R.violet }}>בין שתי אפשרויות</span>
          </He>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 290,
          width: 810,
          height: 560,
          opacity: rise(t, 171.4, 0.5),
          backgroundColor: R.panel,
          border: `1px solid ${R.line}`,
          borderRadius: 28,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 54,
            left: 75,
            display: "grid",
            gridTemplateColumns: "repeat(10, 56px)",
            gap: 11,
            direction: "ltr",
          }}
        >
          {Array.from({ length: 40 }, (_, i) => {
            const order = POOL_PICKS.indexOf(i);
            const k = order >= 0 ? pop(t, 173.0 + order * 0.5, 0.45) : 0;
            return (
              <div
                key={i}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: i % 3 === 0 ? 28 : 12,
                  backgroundColor: k > 0.3 ? R.mint : `${R.muted}2e`,
                  transform: `scale(${1 + k * 0.18})`,
                  boxShadow: k > 0.3 ? `0 0 30px ${R.mint}88` : "none",
                }}
              />
            );
          })}
        </div>
        <div style={{ position: "absolute", bottom: 54, left: 30, right: 30 }}>
          <He size={44} weight={700} align="center" style={{ lineHeight: 1.3 }}>
            בחירה אקראית של גירויים
            <br />
            <span style={{ color: R.mint }}>מתוך מאגר גדול</span>
          </He>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The function and its arguments                                      */
/* ------------------------------------------------------------------ */

const VECTOR = [3, 8, 1, 6, 4, 9, 2];
const PICKED = [1, 4, 6];

const SampleArguments: React.FC = () => {
  const t = useT();
  const SIZE = 120;
  const GAP = 22;
  const x0 = (1920 - (7 * SIZE + 6 * GAP)) / 2;
  const demoOut = 1 - lin(t, 183.3, 183.7);
  return (
    <AbsoluteFill>
      <div
        style={{ position: "absolute", top: 150, left: 110, direction: "ltr" }}
      >
        <Enter at={178.8} dy={20}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 124,
              fontWeight: 800,
              color: R.blue,
              lineHeight: 1,
            }}
          >
            sample
            <span style={{ color: R.faint }}>()</span>
          </span>
        </Enter>
      </div>
      <div style={{ position: "absolute", top: 150, right: 110, width: 900 }}>
        <Enter at={176.9}>
          <He size={44} weight={500} color={R.muted}>
            לשם כך נוכל להשתמש בפונקציה
          </He>
        </Enter>
        <Enter at={180.6} style={{ marginTop: 12 }}>
          <He size={58} weight={800}>
            דוגמת ערכים מתוך <span style={{ color: R.amber }}>וקטור קיים</span>
          </He>
        </Enter>
      </div>

      {/* A vector, and three values taken out of it */}
      {VECTOR.map((v, i) => {
        const order = PICKED.indexOf(i);
        const drop =
          order >= 0 ? ramp(t, 181.5 + order * 0.45, 182.1 + order * 0.45) : 0;
        const show = pop(t, 180.2 + i * 0.07, 0.4);
        const x = x0 + i * (SIZE + GAP);
        const targetX =
          1920 / 2 - 1.5 * (SIZE + GAP) + order * (SIZE + GAP) + GAP / 2;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: 420,
                opacity:
                  lin(t, 180.2 + i * 0.07, 180.35 + i * 0.07) * demoOut * 0.35,
                transform: `scale(${show})`,
              }}
            >
              <Tile value={String(v)} size={SIZE} color={R.muted} />
            </div>
            <div
              style={{
                position: "absolute",
                left: order >= 0 ? mix(x, targetX, drop) : x,
                top: order >= 0 ? mix(420, 660, drop) : 420,
                opacity: lin(t, 180.2 + i * 0.07, 180.35 + i * 0.07) * demoOut,
                transform: `scale(${show})`,
              }}
            >
              <Tile
                value={String(v)}
                size={SIZE}
                color={order >= 0 && drop > 0.05 ? R.blue : R.mint}
                filled={drop > 0.9}
              />
            </div>
          </React.Fragment>
        );
      })}

      <Anatomy
        x={110}
        y={330}
        width={1700}
        fn="sample"
        at={183.6}
        end={194.5}
        rowHeight={126}
        args={[
          { name: "x", gloss: "הווקטור שממנו רוצים *לדגום*", at: 184.2 },
          { name: "size", gloss: "מספר *הדגימות*", at: 187.0 },
          { name: "replace", gloss: "עם *החזרה* — או בלי החזרה", at: 188.3 },
          {
            name: "prob",
            gloss: "*ההסתברות* לבחור בכל אחד מהערכים",
            at: 191.8,
          },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Probability bar                                                     */
/* ------------------------------------------------------------------ */

const ProbBar: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height?: number;
  /** Share given to 10. The rest goes to 100. */
  readonly p: number;
  readonly appear: number;
  /** Seconds at which each side's label is read out. */
  readonly labelAt?: readonly [number, number];
}> = ({ x, y, width, height = 96, p, appear, labelAt }) => {
  const t = useT();
  const k = rise(t, appear, 0.7);
  if (k <= 0.001) {
    return null;
  }
  const split = width * p;
  const sides = [
    { v: 10, left: 0, w: split, share: p, at: labelAt?.[0] ?? appear },
    {
      v: 100,
      left: split,
      w: width - split,
      share: 1 - p,
      at: labelAt?.[1] ?? appear,
    },
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity: k,
      }}
    >
      {sides.map((side) => {
        const lit = rise(t, side.at, 0.4);
        const c = colourOf(side.v);
        return (
          <div
            key={side.v}
            style={{
              position: "absolute",
              left: side.left + 3,
              top: 0,
              width: Math.max(0, side.w * k - 6),
              height,
              borderRadius: 18,
              backgroundColor: c,
              opacity: mix(0.35, 1, lit),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              overflow: "hidden",
              direction: "ltr",
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: height * 0.46,
                fontWeight: 800,
                color: R.bg,
                opacity: lit,
              }}
            >
              {Math.round(side.share * 100)}%
            </span>
          </div>
        );
      })}
      {sides.map((side) => (
        <div
          key={`l${side.v}`}
          style={{
            position: "absolute",
            left: side.left + side.w / 2 - 80,
            top: height + 16,
            width: 160,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 38,
            fontWeight: 700,
            color: colourOf(side.v),
            opacity: rise(t, side.at, 0.4),
          }}
        >
          {side.v}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* The example call                                                    */
/* ------------------------------------------------------------------ */

const CALL =
  "sample(x = c(10, 100),\n       size = 10,\n       replace = TRUE,\n       prob = c(0.2, 0.8))";
const CALL_ONE_LINE =
  "sample(x = c(10, 100), size = 10, replace = TRUE, prob = c(0.2, 0.8))";

const SampleExample: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Console
        x={110}
        y={160}
        width={1080}
        fontSize={46}
        at={194.6}
        lines={[
          {
            kind: "in",
            code: CALL,
            at: 196.6,
            stops: [
              [196.6, 0],
              [199.6, 22],
              [201.7, 22],
              [203.0, 40],
              [203.1, 40],
              [203.9, 63],
              [204.6, 63],
              [206.4, 90],
            ],
          },
        ]}
        marks={[
          {
            line: 0,
            text: "c(10, 100)",
            from: 197.6,
            to: 200.0,
            side: "bottom",
          },
          { line: 0, text: "size = 10", from: 201.9, to: 203.2 },
          { line: 0, text: "0.2", from: 208.9, to: 210.9, color: TEN },
          { line: 0, text: "0.8", from: 211.4, to: 214.3, color: HUNDRED },
        ]}
      />

      {/* The vector, and the ten draws it will be asked for */}
      <div style={{ position: "absolute", left: 1270, top: 160, width: 540 }}>
        <Enter at={197.3}>
          <He size={36} weight={600} color={R.muted}>
            וקטור עם שני מספרים
          </He>
        </Enter>
        <div
          style={{
            display: "flex",
            gap: 20,
            marginTop: 16,
            direction: "ltr",
            justifyContent: "flex-end",
          }}
        >
          {[10, 100].map((v, i) => {
            const at = i === 0 ? 198.8 : 199.5;
            return (
              <div
                key={v}
                style={{
                  opacity: lin(t, at, at + 0.15),
                  transform: `scale(${pop(t, at, 0.45)})`,
                }}
              >
                <Tile
                  value={String(v)}
                  size={124}
                  color={colourOf(v)}
                  fontScale={0.36}
                />
              </div>
            );
          })}
        </div>

        <Enter at={201.9} style={{ marginTop: 30 }}>
          <He size={36} weight={600} color={R.muted}>
            עשר דגימות
          </He>
        </Enter>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 68px)",
            gap: 12,
            marginTop: 16,
            direction: "ltr",
            justifyContent: "end",
          }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 68,
                height: 68,
                borderRadius: 16,
                border: `2.5px dashed ${R.faint}`,
                boxSizing: "border-box",
                opacity: rise(t, 202.0 + i * 0.07, 0.3),
              }}
            />
          ))}
        </div>
      </div>

      {/* prob, as shares of one bar */}
      <div style={{ position: "absolute", left: 110, top: 650, width: 1700 }}>
        <Enter at={204.9}>
          <He size={44} weight={700}>
            <Rich
              text="הארגומנט `prob` — קיצור של `probability`: ההסתברות לקבל כל ערך"
              code={R.amber}
            />
          </He>
        </Enter>
      </div>
      <ProbBar
        x={110}
        y={750}
        width={1700}
        p={0.2}
        appear={206.6}
        labelAt={[209.2, 212.9]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* A probability is not a count                                        */
/* ------------------------------------------------------------------ */

const NotACount: React.FC = () => {
  const t = useT();
  const SIZE = 112;
  const GAP = 14;
  const x0 = (1920 - (10 * SIZE + 9 * GAP)) / 2;
  const expected = [10, 10, 100, 100, 100, 100, 100, 100, 100, 100];
  const guessOut = 1 - lin(t, 221.9, 222.3);
  const no = pop(t, 221.0, 0.4);

  // Ten independent draws against the bar, in the order R returned them.
  const BAR = { x: 260, y: 330, w: 1400, h: 96 };
  const drawAt = (i: number): number => 222.9 + i * 0.6;

  return (
    <AbsoluteFill>
      <CodeStrip code={CALL_ONE_LINE} at={214.4} top={136} fontSize={32} />

      {/* The tempting reading */}
      <div
        style={{
          position: "absolute",
          top: 290,
          left: 0,
          right: 0,
          opacity: guessOut,
        }}
      >
        <Enter at={214.5}>
          <He size={58} weight={800} align="center">
            האם זה אומר שבהכרח נקבל…
          </He>
        </Enter>
      </div>
      {expected.map((v, i) => {
        const at = i < 2 ? 217.5 + i * 0.25 : 219.2 + (i - 2) * 0.12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + i * (SIZE + GAP),
              top: 480,
              opacity:
                lin(t, at, at + 0.15) *
                guessOut *
                mix(1, 0.3, lin(t, 221.0, 221.3)),
              transform: `scale(${pop(t, at, 0.4)})`,
            }}
          >
            <Tile
              value={String(v)}
              size={SIZE}
              color={colourOf(v)}
              filled
              fontScale={0.34}
            />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 0,
          right: 0,
          opacity: guessOut,
        }}
      >
        <Enter at={217.6}>
          <He size={46} weight={600} color={R.muted} align="center">
            פעמיים <span style={{ color: TEN }}>10</span> — ושמונה פעמים{" "}
            <span style={{ color: HUNDRED }}>100</span>?
          </He>
        </Enter>
      </div>
      <div
        style={{
          position: "absolute",
          top: 410,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: lin(t, 221.0, 221.15) * guessOut,
          transform: `scale(${mix(2.2, 1, no)}) rotate(-7deg)`,
          direction: "rtl",
          fontFamily: HE,
          fontSize: 250,
          fontWeight: 900,
          color: R.rose,
          lineHeight: 1,
          textShadow: "0 20px 60px rgba(0,0,0,0.6)",
        }}
      >
        לא.
      </div>

      {/* Each draw is a fresh throw at the same bar */}
      <ProbBar
        x={BAR.x}
        y={BAR.y}
        width={BAR.w}
        height={BAR.h}
        p={0.2}
        appear={222.3}
      />
      {DRAWS.typical.map((v, i) => {
        const at = drawAt(i);
        if (t < at) {
          return null;
        }
        // Where on the bar this throw landed: inside the share that won.
        const u =
          v === 10 ? 0.02 + hash(i + 40) * 0.16 : 0.22 + hash(i + 40) * 0.76;
        const px = BAR.x + u * BAR.w;
        const fall = rise(t, at, 0.3);
        const live = win(t, at, at + 0.62, 0.1);
        const slotX = x0 + i * (SIZE + GAP);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: px - 4,
                top: BAR.y - 60 + fall * 48,
                width: 8,
                height: BAR.h + 28,
                borderRadius: 4,
                backgroundColor: R.text,
                opacity: live,
                boxShadow: "0 0 20px rgba(255,255,255,0.7)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: slotX,
                top: 620,
                opacity: lin(t, at + 0.2, at + 0.35),
                transform: `scale(${pop(t, at + 0.2, 0.4)})`,
              }}
            >
              <Tile
                value={String(v)}
                size={SIZE}
                color={colourOf(v)}
                filled
                fontScale={0.34}
              />
            </div>
          </React.Fragment>
        );
      })}
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={`s${i}`}
          style={{
            position: "absolute",
            left: x0 + i * (SIZE + GAP),
            top: 620,
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE * 0.22,
            border: `2.5px dashed ${R.faint}`,
            boxSizing: "border-box",
            opacity: rise(t, 222.5, 0.4) * (t < drawAt(i) + 0.2 ? 1 : 0),
          }}
        />
      ))}

      <Captions
        cues={[
          {
            at: 221.8,
            text: "ההסתברות קובעת את *הסיכוי* לכל תוצאה — *בכל דגימה* מחדש",
          },
          { at: 225.9, text: "היא לא מבטיחה *כמה פעמים* התוצאה תופיע בפועל" },
        ]}
        bottom={70}
      />
    </AbsoluteFill>
  );
};

const RUNS = [
  { draws: DRAWS.once, at: 229.5, noteAt: 230.6, note: "`10` הופיע *פעם אחת*" },
  {
    draws: DRAWS.four,
    at: 232.2,
    noteAt: 233.3,
    note: "`10` הופיע *ארבע פעמים*",
  },
  { draws: DRAWS.none, at: 234.6, noteAt: 236.0, note: "*עשר פעמים* `100`" },
] as const;

const ThreeRuns: React.FC = () => {
  const t = useT();
  const SIZE = 100;
  const GAP = 12;
  return (
    <AbsoluteFill>
      <Headline
        at={229.1}
        text="אותה קריאה בדיוק — שלוש הרצות"
        top={140}
        size={58}
      />
      {RUNS.map((run, r) => {
        const y = 290 + r * 190;
        return (
          <React.Fragment key={r}>
            <div
              style={{
                position: "absolute",
                left: 110,
                top: y,
                display: "flex",
                gap: GAP,
                direction: "ltr",
              }}
            >
              {run.draws.map((v, i) => {
                const at = run.at + i * 0.05;
                return (
                  <div
                    key={i}
                    style={{
                      opacity: lin(t, at, at + 0.12),
                      transform: `scale(${pop(t, at, 0.4)})`,
                    }}
                  >
                    <Tile
                      value={String(v)}
                      size={SIZE}
                      color={colourOf(v)}
                      filled={v === 10}
                      fontScale={0.34}
                    />
                  </div>
                );
              })}
            </div>
            <div
              style={{
                position: "absolute",
                right: 110,
                top: y + 18,
                width: 560,
              }}
            >
              <Enter at={run.noteAt} dx={30} dy={0}>
                <He size={48} weight={700}>
                  <Rich text={run.note} code={r === 2 ? HUNDRED : TEN} />
                </He>
              </Enter>
            </div>
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 290 + 2 * 190 + 84,
          width: 560,
        }}
      >
        <Enter at={237.6}>
          <He size={36} weight={500} color={R.muted}>
            אפשרי — אך פחות סביר: סיכוי של כ‑11%
          </He>
        </Enter>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* More draws, closer to the probability                               */
/* ------------------------------------------------------------------ */

const Convergence: React.FC = () => {
  const t = useT();
  const X = 250;
  const Y = 330;
  const W = 1480;
  const H = 480;
  const MAX_N = 10000;
  const LO = 0.5;
  const HI = 1.0;
  const px = (n: number): number => X + (Math.log10(n) / Math.log10(MAX_N)) * W;
  const py = (p: number): number => Y + H - ((p - LO) / (HI - LO)) * H;

  const drawn = ramp(t, 240.7, 245.6);
  const upTo = Math.max(1, Math.round(10 ** (drawn * 4)));
  const pts = CONVERGENCE.filter(([n]) => n <= upTo);
  const last = pts[pts.length - 1];
  const d = pts
    .map(
      ([n, p], i) =>
        `${i === 0 ? "M" : "L"}${px(n).toFixed(1)} ${py(p).toFixed(1)}`,
    )
    .join(" ");

  return (
    <AbsoluteFill>
      <Headline
        at={240.0}
        text="ככל שנבצע *יותר דגימות* עצמאיות…"
        top={140}
        size={56}
      />
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map((p) => (
          <g key={p} opacity={rise(t, 240.1, 0.5)}>
            <line
              x1={X}
              x2={X + W}
              y1={py(p)}
              y2={py(p)}
              stroke={R.line}
              strokeWidth={1.5}
            />
            <text
              x={X - 22}
              y={py(p) + 11}
              textAnchor="end"
              fontFamily={MONO}
              fontSize={30}
              fontWeight={600}
              fill={p === 0.8 ? R.amber : R.faint}
            >
              {p.toFixed(1)}
            </text>
          </g>
        ))}
        {[1, 10, 100, 1000, 10000].map((n) => (
          <g key={n} opacity={rise(t, 240.1, 0.5)}>
            <line
              x1={px(n)}
              x2={px(n)}
              y1={Y + H}
              y2={Y + H + 14}
              stroke={R.faint}
              strokeWidth={3}
            />
            <text
              x={px(n)}
              y={Y + H + 54}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={30}
              fontWeight={600}
              fill={R.muted}
            >
              {n.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        <line
          x1={X}
          x2={X + W}
          y1={py(0.8)}
          y2={py(0.8)}
          stroke={R.amber}
          strokeWidth={4}
          strokeDasharray="14 12"
          opacity={rise(t, 240.3, 0.5)}
        />
        <path
          d={d}
          fill="none"
          stroke={HUNDRED}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {last && drawn > 0 ? (
          <circle cx={px(last[0])} cy={py(last[1])} r={13} fill={R.text} />
        ) : null}
      </svg>

      <div
        style={{
          position: "absolute",
          left: X + W - 260,
          top: py(0.8) + 18,
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 700,
          color: R.amber,
          opacity: rise(t, 240.4, 0.5),
        }}
      >
        prob = 0.8
      </div>

      <div style={{ position: "absolute", left: X, top: Y + H + 80, width: W }}>
        <He size={34} weight={500} color={R.muted} align="center">
          מספר הדגימות
        </He>
      </div>

      <div
        style={{
          position: "absolute",
          left: X + W - 520,
          top: Y + H - 110,
          opacity: rise(t, 240.7, 0.4),
          direction: "ltr",
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 700,
          color: R.text,
          backgroundColor: `${R.panel}ee`,
          border: `1px solid ${R.line}`,
          borderRadius: 16,
          padding: "12px 24px",
        }}
      >
        <span style={{ color: R.muted }}>n = </span>
        {(last ? last[0] : 1).toLocaleString("en-US").padStart(6, " ")}
        <span style={{ color: R.muted }}>{"   "}</span>
        <span style={{ color: HUNDRED }}>
          {(last ? last[1] : 1).toFixed(3)}
        </span>
      </div>

      <Captions
        cues={[
          {
            at: 242.2,
            text: "השכיחות היחסית של כל תוצאה *מתקרבת להסתברות* שהגדרנו",
          },
        ]}
        bottom={10}
        size={40}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* With and without replacement                                        */
/* ------------------------------------------------------------------ */

const BAG = { cx: 520, top: 500, w: 420, h: 400 };
const HOME = {
  10: { x: BAG.cx - 96, y: BAG.top + 262 },
  100: { x: BAG.cx + 96, y: BAG.top + 262 },
} as const;
const ABOVE = { x: BAG.cx, y: 370 };
const BALL = 76;

const Ball: React.FC<{
  readonly v: 10 | 100;
  readonly x: number;
  readonly y: number;
  readonly opacity?: number;
}> = ({ v, x, y, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - BALL,
      top: y - BALL,
      width: BALL * 2,
      height: BALL * 2,
      borderRadius: BALL,
      background: `radial-gradient(circle at 34% 30%, #ffffff66 0%, transparent 42%), ${colourOf(v)}`,
      boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: MONO,
      fontSize: v === 10 ? 58 : 50,
      fontWeight: 800,
      color: R.bg,
      opacity,
    }}
  >
    {v}
  </div>
);

const Replacement: React.FC = () => {
  const t = useT();
  const withReplacement = t < 266.0;

  // With replacement: 100 comes out, is recorded, goes back, comes out again.
  const out1 = ramp(t, 259.2, 260.1) - ramp(t, 262.0, 263.0);
  const out2 = ramp(t, 263.4, 264.1) - ramp(t, 264.7, 265.3);
  const lift = Math.max(out1, out2);

  // Without replacement: each ball leaves for the shelf and stays there.
  const leave100 = ramp(t, 270.6, 271.5);
  const leave10 = ramp(t, 271.8, 272.7);
  const SHELF = { 100: { x: 1050, y: 730 }, 10: { x: 1230, y: 730 } };

  const pos = (v: 10 | 100): { x: number; y: number } => {
    if (withReplacement) {
      const k = v === 100 ? lift : 0;
      return { x: mix(HOME[v].x, ABOVE.x, k), y: mix(HOME[v].y, ABOVE.y, k) };
    }
    const k = v === 100 ? leave100 : leave10;
    const arc = Math.sin(k * Math.PI) * 330;
    return {
      x: mix(HOME[v].x, SHELF[v].x, k),
      y: mix(HOME[v].y, SHELF[v].y, k) - arc,
    };
  };

  const bagIn = rise(t, 255.9, 0.6);
  const mode = withReplacement ? "TRUE" : "FALSE";
  const modeSwap = win(t, 252.6, 266.0, 0.25) + rise(t, 266.4, 0.3);

  const steps = [
    { at: 259.2, text: "מוציאים כדור" },
    { at: 260.4, text: "רושמים את התוצאה" },
    { at: 262.0, text: "מחזירים אותו לשקית" },
    { at: 263.1, text: "ורק אז — הדגימה הבאה" },
  ];
  const stepsOut = 1 - lin(t, 265.3, 265.8);

  const recorded = withReplacement
    ? [
        { v: 100 as const, at: 260.6 },
        { v: 100 as const, at: 264.2 },
      ]
    : [
        { v: 100 as const, at: 271.3 },
        { v: 10 as const, at: 272.5 },
      ];
  const recordOut = withReplacement ? 1 - lin(t, 265.3, 265.8) : 1;

  return (
    <AbsoluteFill>
      {/* The argument, and its two settings */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 110,
          direction: "ltr",
          fontFamily: MONO,
          fontSize: 96,
          fontWeight: 800,
          lineHeight: 1,
          whiteSpace: "pre",
        }}
      >
        <span
          style={{
            color: R.amber,
            opacity: lin(t, 249.8, 250.1),
            display: "inline-block",
            transform: `translateY(${(1 - rise(t, 249.8, 0.5)) * 20}px)`,
          }}
        >
          replace
        </span>
        <span style={{ opacity: Math.min(1, modeSwap) }}>
          <span style={{ color: R.muted }}> = </span>
          <span style={{ color: withReplacement ? R.mint : R.rose }}>
            {mode}
          </span>
        </span>
      </div>

      <div style={{ position: "absolute", top: 150, right: 110, width: 800 }}>
        <Enter at={246.9} until={253.8}>
          <He size={52} weight={700} color={R.muted}>
            ארגומנט נוסף — וחשוב מאוד
          </He>
        </Enter>
        <div style={{ position: "absolute", top: 0, right: 0, width: 800 }}>
          <Enter at={254.3} until={266.0}>
            <He size={80} weight={800}>
              דגימה <span style={{ color: R.mint }}>עם החזרה</span>
            </He>
          </Enter>
        </div>
        <div style={{ position: "absolute", top: 0, right: 0, width: 800 }}>
          <Enter at={268.9}>
            <He size={80} weight={800}>
              דגימה <span style={{ color: R.rose }}>ללא החזרה</span>
            </He>
          </Enter>
        </div>
      </div>

      {/* The bag */}
      <div
        style={{
          position: "absolute",
          left: BAG.cx - BAG.w / 2,
          top: BAG.top,
          width: BAG.w,
          height: BAG.h,
          opacity: bagIn,
          borderRadius: "40px 40px 150px 150px",
          border: `4px solid ${R.lineHi}`,
          borderTop: `4px dashed ${R.faint}`,
          backgroundColor: "rgba(255,255,255,0.035)",
          boxSizing: "border-box",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: BAG.cx - 200,
          top: BAG.top + BAG.h + 16,
          width: 400,
          opacity: bagIn * (1 - lin(t, 270.4, 270.8)),
        }}
      >
        <He size={34} weight={500} color={R.muted} align="center">
          שקית עם שני כדורים
        </He>
      </div>
      {([10, 100] as const).map((v) => {
        const p = pos(v);
        return <Ball key={v} v={v} x={p.x} y={p.y} opacity={bagIn} />;
      })}

      {/* With replacement: the loop, step by step */}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 320,
          width: 760,
          opacity: stepsOut,
        }}
      >
        {steps.map((step, i) => {
          const end = steps[i + 1]?.at ?? 265.2;
          const live = win(t, step.at, end + 0.2, 0.2);
          const seen = rise(t, step.at, 0.4);
          return (
            <div
              key={i}
              style={{
                direction: "rtl",
                display: "flex",
                alignItems: "center",
                gap: 22,
                marginBottom: 18,
                opacity: seen,
                transform: `translateX(${(1 - seen) * 30}px)`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  flexShrink: 0,
                  fontFamily: HE,
                  fontSize: 30,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: live > 0.5 ? R.bg : R.mint,
                  backgroundColor: live > 0.5 ? R.mint : `${R.mint}1c`,
                  border: `2px solid ${R.mint}`,
                }}
              >
                {i + 1}
              </div>
              <He
                size={46}
                weight={live > 0.5 ? 800 : 500}
                color={live > 0.5 ? R.text : R.muted}
              >
                {step.text}
              </He>
            </div>
          );
        })}
      </div>

      {/* What was written down */}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: withReplacement ? 720 : 360,
          width: 760,
          opacity: recordOut * rise(t, withReplacement ? 260.3 : 270.2, 0.4),
        }}
      >
        <He size={34} weight={600} color={R.muted}>
          התוצאות שנרשמו
        </He>
        <div
          style={{ display: "flex", gap: 14, marginTop: 14, direction: "rtl" }}
        >
          {recorded.map((rec, i) => (
            <div
              key={i}
              style={{
                opacity: lin(t, rec.at, rec.at + 0.15),
                transform: `scale(${pop(t, rec.at, 0.4)})`,
              }}
            >
              <Tile
                value={String(rec.v)}
                size={104}
                color={colourOf(rec.v)}
                filled
                fontScale={0.34}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Without replacement: where the balls end up */}
      <div
        style={{
          position: "absolute",
          left: 940,
          top: 826,
          width: 400,
          height: 5,
          borderRadius: 3,
          backgroundColor: R.lineHi,
          opacity: rise(t, 270.3, 0.4),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 940,
          top: 846,
          width: 400,
          opacity: rise(t, 270.6, 0.4),
        }}
      >
        <He size={34} weight={600} color={R.rose} align="center">
          נשארים בחוץ
        </He>
      </div>
      <div
        style={{
          position: "absolute",
          left: BAG.cx - 200,
          top: BAG.top + 170,
          width: 400,
          opacity: rise(t, 272.6, 0.4),
        }}
      >
        <He size={46} weight={700} color={R.faint} align="center">
          השקית ריקה
        </He>
      </div>

      <Captions
        cues={[
          { at: 255.9, text: "דמיינו שקית שמכילה *שני כדורים*", until: 258.2 },
          { at: 270.5, text: "כל כדור שהוצאנו מהשקית — *נשאר בחוץ*" },
        ]}
        bottom={10}
        size={40}
      />
    </AbsoluteFill>
  );
};

const TooFew: React.FC = () => {
  const t = useT();
  const SIZE = 104;
  const GAP = 14;
  const x0 = (1920 - (10 * SIZE + 9 * GAP)) / 2;
  return (
    <AbsoluteFill>
      <Console
        x={110}
        y={150}
        width={1700}
        fontSize={38}
        at={273.2}
        lines={[
          {
            kind: "in",
            code: "sample(x = c(10, 100), size = 10, replace = FALSE)",
            at: 273.6,
            dur: 4.6,
          },
          { kind: "err", text: SAMPLE_ERROR, at: 279.0 },
        ]}
        marks={[
          {
            line: 0,
            text: "size = 10",
            from: 274.6,
            to: 276.0,
            side: "bottom",
            label: "עשר דגימות",
          },
          {
            line: 0,
            text: "replace = FALSE",
            from: 276.0,
            to: 277.4,
            side: "bottom",
            label: "ללא החזרה",
          },
          {
            line: 0,
            text: "c(10, 100)",
            from: 277.4,
            to: 278.9,
            side: "bottom",
            label: "שני איברים בלבד",
          },
        ]}
      />

      {/* Ten draws asked for, two elements to give */}
      {Array.from({ length: 10 }, (_, i) => {
        const have = i < 2;
        const at = have ? 279.3 + i * 0.2 : 279.9 + (i - 2) * 0.08;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + i * (SIZE + GAP),
              top: 560,
              opacity: lin(t, at, at + 0.15),
              transform: `scale(${pop(t, at, 0.4)})`,
            }}
          >
            {have ? (
              <Tile
                value={i === 0 ? "100" : "10"}
                size={SIZE}
                color={colourOf(i === 0 ? 100 : 10)}
                filled
                fontScale={0.34}
              />
            ) : (
              <div
                style={{
                  width: SIZE,
                  height: SIZE,
                  borderRadius: SIZE * 0.22,
                  border: `2.5px dashed ${R.rose}`,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: HE,
                  fontSize: 46,
                  fontWeight: 800,
                  color: R.rose,
                }}
              >
                ✕
              </div>
            )}
          </div>
        );
      })}

      <Captions
        cues={[
          {
            at: 273.3,
            text: "עשר דגימות *ללא החזרה*, מתוך וקטור שמכיל שני איברים בלבד",
            until: 278.9,
          },
          { at: 279.0, text: "מקבלים *הודעת שגיאה*" },
          { at: 280.6, text: "אין מספיק איברים כדי לבצע את הפעולה" },
        ]}
        bottom={110}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The default                                                         */
/* ------------------------------------------------------------------ */

const EqualByDefault: React.FC = () => {
  const t = useT();
  const p = mix(0.2, 0.5, ramp(t, 286.6, 288.4));
  return (
    <AbsoluteFill>
      <Console
        x={210}
        y={160}
        width={1500}
        fontSize={42}
        at={282.8}
        rows={2}
        lines={[
          {
            kind: "in",
            code: "sample(x = c(10, 100), size = 10, replace = TRUE)",
            at: 283.1,
            dur: 1.8,
          },
          { kind: "out", text: DRAWS_EQUAL, at: 288.9 },
        ]}
      />
      <div style={{ position: "absolute", top: 440, right: 210, width: 1500 }}>
        <Enter at={283.2}>
          <He size={48} weight={700}>
            <Rich
              text="ואם לא נגדיר הסתברויות באמצעות `prob`?"
              code={R.amber}
            />
          </He>
        </Enter>
      </div>
      <ProbBar x={210} y={560} width={1500} p={p} appear={284.4} />
      <Captions
        cues={[
          {
            at: 286.3,
            text: "ברירת המחדל: *הסתברות שווה* לכל אחד מהאיברים",
          },
        ]}
        bottom={70}
      />
    </AbsoluteFill>
  );
};

export const Sample: React.FC = () => (
  <>
    <Shot from={156.5} to={159.2} name="sample-card">
      <SectionCard
        at={156.7}
        kicker="הנושא הבא"
        title="דגימה אקראית"
        titleAt={157.4}
      />
    </Shot>
    <Shot from={159.2} to={176.5} name="sample-why">
      <WhyRandom />
    </Shot>
    <Shot from={176.5} to={194.5} name="sample-arguments">
      <SampleArguments />
    </Shot>
    <Shot from={194.5} to={214.3} name="sample-example">
      <SampleExample />
    </Shot>
    <Shot from={214.3} to={229.0} name="sample-not-a-count">
      <NotACount />
    </Shot>
    <Shot from={229.0} to={239.85} name="sample-three-runs">
      <ThreeRuns />
    </Shot>
    <Shot from={239.85} to={246.6} name="sample-convergence">
      <Convergence />
    </Shot>
    <Shot from={246.6} to={273.15} name="sample-replace">
      <Replacement />
    </Shot>
    <Shot from={273.15} to={282.7} name="sample-too-few">
      <TooFew />
    </Shot>
    <Shot from={282.7} to={290.5} name="sample-default">
      <EqualByDefault />
    </Shot>
    <Shot from={290.5} to={300.3} name="sample-exercise">
      <Exercise
        at={290.6}
        steps={[
          {
            at: 292.3,
            text: "דגמו *שני מספרים* מתוך וקטור שמכיל את המספרים מ‑1 ועד 10",
          },
          { at: 296.9, text: "בצעו את הדגימה *ללא החזרה*" },
        ]}
      />
    </Shot>
  </>
);
