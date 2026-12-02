import React from "react";
import { MONO } from "../fonts";
import { Notebook } from "../kit/Notebook";
import { At, Heading, Note, VarBox } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, useT, window01 } from "../time";

/**
 * 7. Arithmetic in R. (10:05 - 10:50)
 *
 * One stage for the whole chapter: the cell is written line by line while the
 * box beside it follows the value of x, then the narrator reads the code back
 * and the box replays the same five values.
 */

/** The five assignments: when each is spoken, first pass and read-back. */
const STEPS = [
  { v: "1", short: "1", op: null, first: 611.0, again: 635.9 },
  { v: "6", short: "6", op: "+ 5", first: 613.3, again: 638.4 },
  { v: "4", short: "4", op: "− 2", first: 615.6, again: 641.0 },
  { v: "8", short: "8", op: "× 2", first: 618.7, again: 643.7 },
  { v: "2.666667", short: "2.67", op: "÷ 3", first: 622.4, again: 646.1 },
];

/** The operation being applied, shown while its sentence is spoken. */
const OPS = [
  { from: 611.9, to: 614.0, sign: "+ 5", he: "מוסיפים 5", key: "+" },
  { from: 614.1, to: 616.3, sign: "− 2", he: "מחסירים 2", key: "-" },
  { from: 616.4, to: 619.3, sign: "× 2", he: "מכפילים ב-2, בכוכבית", key: "*" },
  { from: 619.4, to: 623.7, sign: "÷ 3", he: "מחלקים ב-3, בלוכסן", key: "/" },
];

const Operation: React.FC = () => {
  const t = useT();
  const op = OPS.find((o) => t >= o.from - 0.05 && t < o.to + 0.3);
  if (!op) return null;
  const o = window01(t, op.from, op.to + 0.2, 0.25);
  return (
    <div
      style={{
        opacity: o,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        direction: "rtl",
      }}
    >
      <span
        dir="ltr"
        style={{
          fontFamily: MONO,
          fontSize: 62,
          fontWeight: 800,
          color: W2.accent,
          transform: `scale(${0.8 + 0.2 * pop(t, op.from, 0.4)})`,
          display: "inline-block",
        }}
      >
        {op.sign}
      </span>
      <span style={{ fontSize: 34, fontWeight: 600 }}>{op.he}</span>
      <span
        dir="ltr"
        style={{
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 800,
          color: W2.ink,
          background: W2.accentSoft,
          borderRadius: 12,
          width: 60,
          height: 60,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {op.key}
      </span>
    </div>
  );
};

/** 1 -> 6 -> 4 -> 8 -> 2.67, built on the first pass and retraced on the second. */
const Trail: React.FC = () => {
  const t = useT();
  let now = -1;
  STEPS.forEach((s, i) => {
    if (t >= s.again) now = i;
  });
  const reading = t >= 635.0;
  return (
    <div
      dir="ltr"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        fontFamily: MONO,
      }}
    >
      {STEPS.map((s, i) => {
        const on = fade(t, s.first, 0.35);
        const lit = reading && i === now;
        const dim = reading && now >= 0 && i !== now ? 0.45 : 1;
        return (
          <React.Fragment key={i}>
            {i > 0 ? (
              <div
                style={{
                  opacity: on * dim,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: 66,
                }}
              >
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: W2.accentSoft,
                  }}
                >
                  {s.op}
                </span>
                <span
                  style={{ fontSize: 34, color: W2.muted, lineHeight: 0.9 }}
                >
                  →
                </span>
              </div>
            ) : null}
            <span
              style={{
                opacity: on * dim,
                transform: `scale(${0.7 + 0.3 * pop(t, s.first, 0.4)})`,
                minWidth: 64,
                height: 72,
                boxSizing: "border-box",
                padding: "0 14px",
                borderRadius: 16,
                border: `3px solid ${lit ? W2.good : W2.r}`,
                background: lit ? `${W2.good}44` : `${W2.r}1f`,
                boxShadow: lit ? `0 0 26px ${W2.good}88` : undefined,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                fontWeight: 700,
              }}
            >
              {s.short}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Ch07: React.FC = () => (
  <Beat from={608.8} to={650.8}>
    <At x={70} y={190}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        style={{ fontVariantLigatures: "none" }}
        width={1040}
        size={38}
        cells={[
          {
            lines: [
              {
                code: "x = 1",
                at: 609.9,
                dur: 0.9,
                hl: [
                  [609.9, 611.8],
                  [635.2, 636.9],
                ],
              },
              {
                code: "x = x + 5",
                at: 612.0,
                dur: 1.0,
                hl: [
                  [612.0, 614.0],
                  [637.1, 639.4],
                ],
              },
              {
                code: "x = x - 2",
                at: 614.2,
                dur: 1.0,
                hl: [
                  [614.2, 616.3],
                  [639.6, 641.9],
                ],
              },
              {
                code: "x = 2 * x",
                at: 616.5,
                dur: 1.2,
                hl: [
                  [616.5, 619.3],
                  [642.1, 644.5],
                ],
              },
              {
                code: "x = x / 3",
                at: 619.5,
                dur: 1.2,
                hl: [
                  [619.5, 623.7],
                  [644.7, 647.0],
                ],
              },
              {
                code: "print(x)",
                at: 625.0,
                dur: 0.9,
                hl: [
                  [625.0, 626.2],
                  [647.3, 648.7],
                ],
              },
              {
                code: "class(x)",
                at: 627.2,
                dur: 0.8,
                hl: [
                  [627.2, 628.5],
                  [648.9, 650.4],
                ],
              },
            ],
            run: 628.6,
            count: 1,
            out: [
              { at: 629.0, text: "[1] 2.666667" },
              { at: 629.6, text: "'numeric'" },
            ],
          },
        ]}
      />
    </At>

    <At x={1170} y={200} w={680}>
      <Heading at={608.9} y={0} size={44} color={W2.r}>
        מה יש ב-x אחרי כל שורה?
      </Heading>
    </At>

    <At x={1260} y={385}>
      <VarBox
        name="x"
        values={[
          ...STEPS.map((s) => ({ v: s.v, at: s.first })),
          ...STEPS.map((s) => ({ v: s.v, at: s.again })),
        ]}
        at={609.9}
        size={84}
        width={500}
        color={W2.r}
      />
    </At>

    <At x={1170} y={575} w={680} h={90} center>
      <Operation />
    </At>

    <At x={1170} y={690} w={680}>
      <Trail />
    </At>

    <At x={1170} y={830} w={680}>
      <Appear at={629.6} out={634.9}>
        <div style={{ textAlign: "center", fontSize: 32, fontWeight: 600 }}>
          הסוג של x:{" "}
          <span
            dir="ltr"
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              color: W2.r,
              unicodeBidi: "isolate",
            }}
          >
            numeric
          </span>
        </div>
      </Appear>
    </At>

    <At x={1170} y={900} w={680}>
      <Note at={630.6} tone="info" icon="repeat" size={32}>
        בכל שורה משתמשים בערך <b>המעודכן</b>, לא במקורי
      </Note>
    </At>
  </Beat>
);
