import React from "react";
import { MONO } from "../fonts";
import { Line } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { At, Heading, Note, Rows, VarBox } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, useT } from "../time";

/** 6. Comments and object types in R. (9:10 - 10:05) */
export const Ch06: React.FC = () => (
  <>
    <CommentAndAssignment />
    <FourTypes />
    <ReadOut />
  </>
);

const NB_X = 70;
const NB_Y = 200;
const NB_W = 1100;

const CommentAndAssignment: React.FC = () => (
  <Beat from={555.0} to={569.5}>
    <At x={NB_X} y={NB_Y}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        style={{ fontVariantLigatures: "none" }}
        width={NB_W}
        size={44}
        cells={[
          {
            focus: [[555.4, 569.4]],
            lines: [
              { code: "#### CREATE VAR ####", at: 556.6, dur: 0.8 },
              {
                code: "# 1. Assign value",
                at: 557.5,
                dur: 1.0,
                hl: [[565.2, 566.2]],
              },
              { code: "x = 2 + 2", at: 559.9, dur: 1.9, hl: [[563.4, 565.1]] },
              { code: "# 2. Examine", at: 566.6, dur: 0.8 },
              { code: "print(x)", at: 567.7, dur: 0.8 },
            ],
          },
        ]}
      />
    </At>
    <At x={1230} y={210} w={620}>
      <Heading at={555.2} y={0} size={44} color={W2.r}>
        הערות ב-R
      </Heading>
    </At>
    <At x={1380} y={390}>
      <VarBox
        name="x"
        values={[{ v: "4", at: 564.4 }]}
        at={560.4}
        size={84}
        width={300}
        color={W2.r}
      />
    </At>
    <At
      x={1230}
      y={620}
      w={620}
      style={{ display: "flex", flexDirection: "column", gap: 26 }}
    >
      <Note at={563.0} tone="info" icon="hash" size={32}>
        המפרש מבצע את <b>ההשמה</b>, ולא את ההערה
      </Note>
      <Note at={566.3} icon="eye" size={32}>
        כותרות ורווחים, כפי שלמדנו
      </Note>
    </At>
  </Beat>
);

type TypeCard = {
  at: number;
  en: string;
  alt?: { text: string; at: number };
  he: string;
  heAt: number;
  color: string;
  main: boolean;
  body: React.ReactNode;
};

const Sample: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
}> = ({ children, size = 40, color = W2.text }) => (
  <span
    dir="ltr"
    style={{
      fontFamily: MONO,
      fontSize: size,
      fontWeight: 700,
      color,
      background: "rgba(255,255,255,0.07)",
      borderRadius: 12,
      padding: "6px 16px",
      whiteSpace: "pre",
    }}
  >
    {children}
  </span>
);

const CARDS: TypeCard[] = [
  {
    at: 570.9,
    en: "Numeric",
    he: "ערכים מספריים",
    heAt: 572.3,
    color: W2.teal,
    main: true,
    body: (
      <>
        <Appear at={573.6}>
          <span style={{ fontSize: 30, color: W2.muted }}>למשל זמן תגובה</span>
        </Appear>
        <Appear at={573.9} scale>
          <Sample size={54}>512.3</Sample>
        </Appear>
      </>
    ),
  },
  {
    at: 574.7,
    en: "Character",
    alt: { text: "String", at: 576.1 },
    he: "טקסט",
    heAt: 576.9,
    color: W2.pink,
    main: true,
    body: (
      <Appear at={577.0} scale>
        <Sample size={44}>{'"congruent"'}</Sample>
      </Appear>
    ),
  },
  {
    at: 577.6,
    en: "Logical",
    he: "ערכי אמת ושקר",
    heAt: 578.8,
    color: W2.violet,
    main: false,
    body: (
      <div style={{ display: "flex", gap: 16, direction: "ltr" }}>
        <Appear at={579.3} scale>
          <Sample size={46}>TRUE</Sample>
        </Appear>
        <Appear at={579.8} scale>
          <Sample size={46}>FALSE</Sample>
        </Appear>
      </div>
    ),
  },
  {
    at: 580.5,
    en: "Date",
    he: "תאריכים",
    heAt: 581.4,
    color: W2.accent,
    main: false,
    body: (
      <>
        <Appear at={582.3}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              alignItems: "center",
            }}
          >
            <Sample size={34}>2025-03-01</Sample>
            <Sample size={34}>2025-03-15</Sample>
          </div>
        </Appear>
        <Appear at={584.0}>
          <span style={{ fontSize: 30, color: W2.accentSoft, fontWeight: 600 }}>
            הזמן שעבר: 14 ימים
          </span>
        </Appear>
      </>
    ),
  },
];

const FourTypes: React.FC = () => {
  const t = useT();
  const focus = fade(t, 586.6, 0.5);
  return (
    <Beat from={569.5} to={590.0}>
      <Heading at={569.6} color={W2.r}>
        ארבעה סוגי אובייקטים
      </Heading>
      <At x={95} y={250} w={1730} style={{ display: "flex", gap: 30 }}>
        {CARDS.map((card) => {
          const on = fade(t, card.at, 0.45);
          if (on <= 0) return <div key={card.en} style={{ width: 410 }} />;
          return (
            <div
              key={card.en}
              style={{
                width: 410,
                height: 520,
                boxSizing: "border-box",
                opacity: on * (card.main ? 1 : 1 - 0.6 * focus),
                transform: `translateY(${(1 - on) * 24 - (card.main ? focus * 10 : 0)}px)`,
                background: W2.surface,
                border: `3px solid ${card.color}`,
                borderRadius: 28,
                boxShadow: card.main
                  ? `0 0 ${focus * 44}px ${card.color}99, 0 18px 50px rgba(0,0,0,0.32)`
                  : "0 18px 50px rgba(0,0,0,0.32)",
                padding: "30px 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 22,
              }}
            >
              <span
                dir="ltr"
                style={{
                  fontFamily: MONO,
                  fontSize: 48,
                  fontWeight: 800,
                  color: card.color,
                }}
              >
                {card.en}
              </span>
              <div style={{ height: 44 }}>
                {card.alt ? (
                  <Appear at={card.alt.at} dy={8}>
                    <span style={{ fontSize: 30, color: W2.muted }}>
                      או{" "}
                      <span
                        dir="ltr"
                        style={{
                          fontFamily: MONO,
                          fontWeight: 700,
                          color: card.color,
                        }}
                      >
                        {card.alt.text}
                      </span>
                    </span>
                  </Appear>
                ) : null}
              </div>
              <Appear at={card.heAt} dy={10}>
                <span style={{ fontSize: 40, fontWeight: 700 }}>{card.he}</span>
              </Appear>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 18,
                }}
              >
                {card.body}
              </div>
            </div>
          );
        })}
      </At>
      <At x={0} w={1920} y={850} center>
        <Note at={586.7} tone="info" icon="check" size={36}>
          השבוע נתמקד בעיקר ב<b>מספרים</b> וב<b>מחרוזות</b>
        </Note>
      </At>
    </Beat>
  );
};

const READ: Line[] = [
  { code: "#### CREATE VAR ####", hl: [[590.7, 594.4]] },
  { code: "# 1. Assign value", hl: [[594.5, 598.7]] },
  { code: "x = 2 + 2", hl: [[598.8, 601.5]] },
  { code: "# 2. Examine", hl: [[601.6, 603.8]] },
  { code: "print(x)", hl: [[603.9, 605.3]] },
];

const ReadOut: React.FC = () => (
  <Beat from={590.0} to={605.5}>
    <At x={NB_X} y={NB_Y}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        style={{ fontVariantLigatures: "none" }}
        width={NB_W}
        size={44}
        cells={[
          {
            lines: READ,
            run: 590.5,
            count: 1,
            out: [{ at: 591.0, text: "[1] 4" }],
          },
        ]}
      />
    </At>
    <At x={1230} y={210} w={620}>
      <Heading at={590.1} y={0} size={44} color={W2.r}>
        שורה אחר שורה
      </Heading>
    </At>
    <At x={1230} y={340} w={620}>
      <Rows
        size={32}
        gap={22}
        items={[
          { at: 590.8, icon: "hash", color: W2.good, text: "כותרת ראשית" },
          {
            at: 594.6,
            icon: "hash",
            color: W2.good,
            text: "כותרת משנה: מספר ומילת פעולה",
          },
          {
            at: 598.9,
            icon: "tag",
            color: W2.r,
            text: "השמה: x מקבל את 2 + 2",
          },
          { at: 601.7, icon: "hash", color: W2.good, text: "כותרת משנה" },
          { at: 604.0, icon: "eye", color: W2.accent, text: "הדפסת הערך של x" },
        ]}
      />
    </At>
    <At x={1390} y={800}>
      <VarBox
        name="x"
        values={[{ v: "4", at: 591.0 }]}
        at={590.2}
        size={70}
        width={280}
        color={W2.r}
      />
    </At>
  </Beat>
);
