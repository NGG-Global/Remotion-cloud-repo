import React from "react";
import { MONO } from "../fonts";
import { Notebook } from "../kit/Notebook";
import { At, Heading, Note, Term } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, glide, pop, ramp, useT } from "../time";

/** 8. Strings in R (10:50 - 11:21) */
export const Ch08: React.FC = () => (
  <>
    <Characters />
    <StringInR />
  </>
);

const KINDS = [
  { ch: "a", he: "אות", at: 656.7, color: W2.r },
  { ch: "7", he: "ספרה", at: 657.4, color: W2.teal },
  { ch: "!", he: "סימן פיסוק", at: 658.3, color: W2.pink },
  { ch: "␣", he: "רווח", at: 659.3, color: W2.violet },
];

const WORD = "hello world".split("");

const Characters: React.FC = () => {
  const t = useT();
  const gap = glide(t, 661.0, 661.7, 14, 0);
  const joined = fade(t, 661.0, 0.7);
  return (
    <Beat from={653.6} to={663.5}>
      <Heading at={653.8} color={W2.r}>
        מתו בודד למחרוזת
      </Heading>
      <At x={0} w={1920} y={215} center>
        <Term he="תו" en="Character" at={655.0} size={44} color={W2.r} />
      </At>

      <At x={0} w={1920} y={330} center style={{ gap: 60, direction: "rtl" }}>
        {KINDS.map((k) => (
          <Appear key={k.ch} at={k.at} scale>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: 30,
                  border: `3px solid ${k.color}`,
                  background: `${k.color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: MONO,
                  fontSize: 84,
                  fontWeight: 700,
                }}
              >
                {k.ch}
              </div>
              <span style={{ fontSize: 36, fontWeight: 600 }}>{k.he}</span>
            </div>
          </Appear>
        ))}
      </At>

      <At x={0} w={1920} y={610} center>
        <Appear at={659.8}>
          <span style={{ fontSize: 36, color: W2.muted, fontWeight: 500 }}>
            רצף של תווים
          </span>
        </Appear>
      </At>
      <At x={0} w={1920} y={680} center>
        <div
          style={{
            display: "flex",
            direction: "ltr",
            gap,
            padding: 10,
            borderRadius: 26,
            border: `3px solid rgba(249,171,0,${joined})`,
            background: `rgba(249,171,0,${joined * 0.1})`,
          }}
        >
          {WORD.map((ch, i) => {
            const a = 659.9 + i * 0.09;
            const space = ch === " ";
            const color = space ? W2.violet : W2.r;
            return (
              <div
                key={i}
                style={{
                  width: 84,
                  height: 96,
                  borderRadius: 18 - joined * 8,
                  border: `3px solid ${color}`,
                  background: `${color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: MONO,
                  fontSize: 54,
                  fontWeight: 700,
                  opacity: ramp(t, a, a + 0.2),
                  transform: `scale(${0.6 + 0.4 * pop(t, a, 0.4)})`,
                }}
              >
                {space ? "␣" : ch}
              </div>
            );
          })}
        </div>
      </At>
      <At x={0} w={1920} y={850} center>
        <Term he="מחרוזת" en="String" at={662.3} size={44} />
      </At>
    </Beat>
  );
};

const QUOTED = '"hello world"'.split("");

const StringInR: React.FC = () => {
  const t = useT();
  const quote = Math.max(
    Math.min(fade(t, 666.1, 0.3), 1 - fade(t, 667.2, 0.4)),
    fade(t, 671.2, 0.4),
  );
  return (
    <Beat from={663.5} to={681.4}>
      <At x={70} y={230}>
        <Notebook
          lang="r"
          name="week2_R.ipynb"
          width={1100}
          size={42}
          cells={[
            {
              lines: [
                { code: 'x = "hello world"', at: 664.2, dur: 2.5, hl: [[675.6, 677.8]] },
                { code: "print(x)", at: 667.1, dur: 0.8, hl: [[677.9, 679.6]] },
                { code: "class(x)", at: 668.3, dur: 0.7, hl: [[679.7, 681.3]] },
              ],
              run: 669.2,
              count: 1,
              out: [
                { at: 669.6, text: '[1] "hello world"' },
                { at: 670.5, text: "'character'" },
              ],
            },
          ]}
        />
      </At>

      <At
        x={1230}
        y={236}
        w={630}
        style={{ display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}
      >
        <Term he="מחרוזת" en="String" at={663.6} size={42} />
        <div style={{ display: "flex", direction: "ltr", gap: 5 }}>
          {QUOTED.map((ch, i) => {
            const isQuote = ch === '"';
            const a = 665.2 + i * 0.06;
            const color = isQuote ? W2.accent : ch === " " ? W2.violet : W2.r;
            return (
              <div
                key={i}
                style={{
                  width: 42,
                  height: 58,
                  borderRadius: 10,
                  border: `2.5px solid ${color}`,
                  background: `${color}${isQuote ? "44" : "22"}`,
                  boxShadow: isQuote ? `0 0 ${quote * 26}px ${W2.accent}` : undefined,
                  transform: `scale(${(0.6 + 0.4 * pop(t, a, 0.4)) * (isQuote ? 1 + quote * 0.18 : 1)})`,
                  opacity: ramp(t, a, a + 0.2),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: MONO,
                  fontSize: 32,
                  fontWeight: 700,
                }}
              >
                {ch === " " ? "␣" : ch}
              </div>
            );
          })}
        </div>
        <Appear at={664.2} scale style={{ marginTop: 22 }}>
          <div style={{ position: "relative", direction: "ltr" }}>
            <span
              style={{
                position: "absolute",
                top: -26,
                left: 22,
                background: W2.r,
                color: W2.ink,
                fontFamily: MONO,
                fontWeight: 800,
                fontSize: 34,
                borderRadius: 10,
                padding: "2px 18px",
              }}
            >
              x
            </span>
            <div
              style={{
                width: 430,
                height: 112,
                borderRadius: 18,
                border: `3px solid ${W2.r}`,
                borderTopStyle: "dashed",
                background: `linear-gradient(180deg, ${W2.r}14, ${W2.r}30)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 40,
                fontWeight: 700,
                paddingTop: 8,
                boxSizing: "border-box",
              }}
            >
              <span
                style={{
                  opacity: ramp(t, 666.8, 667.1),
                  transform: `translateY(${(1 - pop(t, 666.8, 0.45)) * 24}px)`,
                }}
              >
                "hello world"
              </span>
            </div>
            <div
              style={{
                marginTop: 12,
                textAlign: "center",
                fontFamily: MONO,
                fontSize: 32,
                fontWeight: 600,
                color: W2.r,
                opacity: fade(t, 670.5, 0.4),
              }}
            >
              character
            </div>
          </div>
        </Appear>
        <Note at={671.2} size={32} icon="quote" width={620}>
          המירכאות מסמנות למפרש: זה <b>טקסט</b>, ולא הוראה
        </Note>
      </At>
    </Beat>
  );
};
