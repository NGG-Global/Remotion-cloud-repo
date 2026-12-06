import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Captions,
  Enter,
  He,
  Headline,
  Person,
  SectionCard,
  Tile,
} from "../kit";
import { MONO, R } from "../theme";
import { lin, mix, pop, rise, Shot, useT, win } from "../time";

/**
 * The two outcomes get two colours with no verdict attached to either. The
 * narrator is explicit that "success" is a label and not a judgement, so the
 * picture must not say otherwise with a green and a red.
 */
const ONE = R.amber;
const ZERO = R.violet;

/* ------------------------------------------------------------------ */
/* Title: two outcomes                                                 */
/* ------------------------------------------------------------------ */

const Title: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <SectionCard
        at={520.8}
        kicker="ההתפלגות הבאה"
        title="התפלגות *ברנולי*"
        titleAt={521.5}
        sub="מצב שבו קיימות *שתי תוצאות אפשריות* בלבד"
        subAt={524.3}
      />
      <div
        style={{
          position: "absolute",
          top: 790,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 34,
        }}
      >
        {[ZERO, ONE].map((color, i) => {
          const at = 526.3 + (1 - i) * 0.5;
          return (
            <React.Fragment key={color}>
              {i === 1 ? (
                <He
                  size={40}
                  weight={600}
                  color={R.muted}
                  style={{ opacity: lin(t, 526.6, 527.0) }}
                >
                  או
                </He>
              ) : null}
              <div
                style={{
                  width: 300,
                  height: 96,
                  borderRadius: 30,
                  border: `2.5px solid ${color}`,
                  backgroundColor: `${color}22`,
                  opacity: lin(t, at, at + 0.2),
                  transform: `scale(${pop(t, at, 0.45)})`,
                }}
              />
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Three examples, then the two numbers                                */
/* ------------------------------------------------------------------ */

const CASES = [
  {
    label: "זיהוי גירוי",
    at: 528.7,
    first: { text: "זיהה את הגירוי", at: 529.3 },
    second: { text: "לא זיהה אותו", at: 531.4 },
  },
  {
    label: "תשובה לשאלה",
    at: 533.7,
    first: { text: "ענה נכון", at: 534.0 },
    second: { text: "ענה לא נכון", at: 535.1 },
  },
  {
    label: "לחיצה על כפתור",
    at: 537.0,
    first: { text: "בחר ללחוץ", at: 537.4 },
    second: { text: "בחר שלא ללחוץ", at: 539.3 },
  },
] as const;

/** The digits are named zero first, then one. */
const ZERO_AT = 544.3;
const ONE_AT = 545.0;

const Outcome: React.FC<{
  readonly text: string;
  readonly at: number;
  readonly color: string;
  readonly digit: string;
  readonly digitAt: number;
}> = ({ text, at, color, digit, digitAt }) => {
  const t = useT();
  const k = pop(t, at, 0.45);
  const badge = pop(t, digitAt, 0.45);
  return (
    <div
      style={{
        position: "relative",
        width: 470,
        height: 116,
        borderRadius: 30,
        border: `2.5px solid ${color}`,
        backgroundColor: `${color}22`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: lin(t, at, at + 0.2),
        transform: `scale(${mix(0.9, 1, k)})`,
        flexShrink: 0,
      }}
    >
      <He size={44} weight={700} align="center">
        {text}
      </He>
      <div
        style={{
          position: "absolute",
          left: -26,
          top: -26,
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: color,
          color: R.bg,
          fontFamily: MONO,
          fontSize: 46,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: lin(t, digitAt, digitAt + 0.15),
          transform: `scale(${badge})`,
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        }}
      >
        {digit}
      </div>
    </div>
  );
};

const Examples: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Headline
        at={528.5}
        kicker="התפלגות ברנולי"
        text="שתי תוצאות אפשריות, *ולא יותר*"
      />

      {CASES.map((c, i) => (
        <div
          key={c.label}
          style={{
            position: "absolute",
            top: 330 + i * 180,
            right: 110,
            width: 1700,
            height: 150,
            direction: "rtl",
            display: "flex",
            alignItems: "center",
            gap: 30,
          }}
        >
          <Enter at={c.at} dx={40} dy={0} style={{ flexShrink: 0 }}>
            <div
              style={{
                width: 500,
                height: 132,
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "0 26px",
                boxSizing: "border-box",
                backgroundColor: R.panel,
                border: `1px solid ${R.line}`,
                borderRadius: 26,
              }}
            >
              <Person size={78} color={R.blue} />
              <div>
                <He size={28} weight={500} color={R.muted}>
                  נבדק
                </He>
                <He size={42} weight={700}>
                  {c.label}
                </He>
              </div>
            </div>
          </Enter>
          <Outcome
            text={c.first.text}
            at={c.first.at}
            color={ONE}
            digit="1"
            digitAt={ONE_AT + i * 0.08}
          />
          <div
            style={{
              width: 70,
              opacity: lin(t, c.second.at - 0.35, c.second.at),
            }}
          >
            <He size={40} weight={600} color={R.muted} align="center">
              או
            </He>
          </div>
          <Outcome
            text={c.second.text}
            at={c.second.at}
            color={ZERO}
            digit="0"
            digitAt={ZERO_AT + i * 0.08}
          />
        </div>
      ))}

      <Captions
        cues={[
          {
            at: 541.4,
            text: "נהוג לייצג את שתי התוצאות באמצעות המספרים *0* ו‑*1*",
          },
        ]}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* What 1 and 0 stand for                                              */
/* ------------------------------------------------------------------ */

const Coding: React.FC = () => {
  const t = useT();
  const term = win(t, 551.4, 558.8, 0.3);
  const rows = [
    {
      digit: "1",
      color: ONE,
      at: 545.7,
      body: (
        <>
          התוצאה שהגדרנו כ
          <span
            style={{
              color: ONE,
              padding: "0 14px",
              marginRight: 6,
              borderRadius: 14,
              backgroundColor: `${ONE}${term > 0.5 ? "30" : "00"}`,
              boxShadow: term > 0.5 ? `0 0 0 3px ${ONE}` : "none",
            }}
          >
            &quot;הצלחה&quot;
          </span>
        </>
      ),
    },
    { digit: "0", color: ZERO, at: 549.0, body: <>התוצאה האחרת</> },
  ];

  return (
    <AbsoluteFill>
      {rows.map((row, i) => (
        <div
          key={row.digit}
          style={{
            position: "absolute",
            top: 200 + i * 240,
            right: 230,
            width: 1460,
            direction: "rtl",
            display: "flex",
            alignItems: "center",
            gap: 44,
          }}
        >
          <div
            style={{
              opacity: lin(t, row.at, row.at + 0.2),
              transform: `scale(${pop(t, row.at, 0.5)})`,
            }}
          >
            <Tile
              value={row.digit}
              size={190}
              color={row.color}
              filled
              fontScale={0.6}
            />
          </div>
          <Enter at={row.at + 0.3} dy={0} dx={30}>
            <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 80,
                  fontWeight: 600,
                  color: R.faint,
                  lineHeight: 1,
                }}
              >
                =
              </span>
              <He size={72} weight={800}>
                {row.body}
              </He>
            </div>
          </Enter>
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          top: 710,
          left: 230,
          right: 230,
          opacity: rise(t, 551.4, 0.5),
          transform: `translateY(${(1 - rise(t, 551.4, 0.5)) * 22}px)`,
          backgroundColor: R.panel,
          border: `1px solid ${R.line}`,
          borderRight: `6px solid ${ONE}`,
          borderRadius: 26,
          padding: "34px 50px 36px",
          boxSizing: "border-box",
        }}
      >
        <He size={52} weight={800}>
          המילה <span style={{ color: ONE }}>&quot;הצלחה&quot;</span> היא כאן{" "}
          מונח סטטיסטי בלבד
        </He>
        <Enter at={555.2} dy={14}>
          <He size={44} weight={500} color={R.muted} style={{ marginTop: 14 }}>
            היא לא בהכרח מתארת תוצאה רצויה או חיובית
          </He>
        </Enter>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* A special case of the binomial                                      */
/* ------------------------------------------------------------------ */

const SpecialCase: React.FC = () => {
  const t = useT();
  const outer = rise(t, 560.9, 0.6);
  const inner = rise(t, 559.0, 0.6);
  const flipped = t >= 565.4;
  const trial = pop(t, 563.6, 0.5);

  return (
    <AbsoluteFill>
      <Headline
        at={558.6}
        text="ברנולי היא *מקרה פרטי* של ההתפלגות הבינומית"
        size={62}
      />

      {/* One set inside the other */}
      <div
        style={{
          position: "absolute",
          left: 360,
          top: 290,
          width: 1200,
          height: 330,
          borderRadius: 60,
          border: `3px solid ${R.blue}`,
          backgroundColor: `${R.blue}12`,
          opacity: outer,
          transform: `scale(${mix(0.96, 1, outer)})`,
        }}
      >
        <div style={{ position: "absolute", top: 26, right: 50 }}>
          <He size={46} weight={700} color={R.blue}>
            התפלגות בינומית
          </He>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 440,
          top: 400,
          width: 520,
          height: 180,
          borderRadius: 44,
          border: `3px solid ${ONE}`,
          backgroundColor: `${ONE}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: inner,
          transform: `scale(${mix(0.94, 1, inner)})`,
        }}
      >
        <He size={56} weight={800} color={ONE} align="center">
          התפלגות ברנולי
        </He>
      </div>

      {/* What Bernoulli describes: a single trial */}
      <div
        style={{
          position: "absolute",
          top: 690,
          right: 230,
          width: 1460,
          height: 190,
          direction: "rtl",
          display: "flex",
          alignItems: "center",
          gap: 50,
        }}
      >
        <Enter at={563.0} dx={30} dy={0}>
          <He size={56} weight={800} style={{ lineHeight: 1.25 }}>
            ברנולי מתארת את התוצאה
            <br />
            של <span style={{ color: ONE }}>ניסיון אחד</span>
          </He>
        </Enter>
        <div
          style={{
            opacity: lin(t, 563.6, 563.8),
            transform: `scale(${trial})`,
          }}
        >
          <Tile
            value={flipped ? "1" : "?"}
            size={170}
            color={flipped ? ONE : R.muted}
            filled={flipped}
            fontScale={0.56}
            style={{
              transform: `scale(${flipped ? mix(1.12, 1, pop(t, 565.4, 0.4)) : 1})`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const Bernoulli: React.FC = () => (
  <>
    <Shot from={520.6} to={528.4} name="Bernoulli card">
      <Title />
    </Shot>
    <Shot from={528.4} to={545.5} name="Two outcomes">
      <Examples />
    </Shot>
    <Shot from={545.5} to={558.4} name="One and zero">
      <Coding />
    </Shot>
    <Shot from={558.4} to={567.95} name="Special case of the binomial">
      <SpecialCase />
    </Shot>
  </>
);
