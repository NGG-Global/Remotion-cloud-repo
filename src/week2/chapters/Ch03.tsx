import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard, CodeLine } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import { Arrow, At, Badge, Chip, Heading, Note, Rows, Term } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, glide, pulse, useT } from "../time";

/** 3. Comments, headings and readable code (4:14 - 6:20) */
export const Ch03: React.FC = () => (
  <>
    <ForPeople />
    <ThreeKinds />
    <DenseVsTidy />
    <FullExample />
  </>
);

/* ------------------------------------------------------------------ B1 */

/** Three lines of code with the interpreter stepping over the comment. */
const StepCard: React.FC = () => {
  const t = useT();
  const size = 40;
  const row = 70;
  const lines = ["# this is a text comment", "x = 2 + 2", "print(x)"];
  const stepping = t >= 270.1;
  const y =
    glide(t, 271.9, 272.3, 0, row) + glide(t, 272.9, 273.3, 0, row);
  const skip = fade(t, 270.7, 0.3);
  const ran = (i: number) => (i === 1 ? fade(t, 272.3, 0.3) : i === 2 ? fade(t, 273.3, 0.3) : 0);
  return (
    <div
      style={{
        width: 860,
        background: "#141b2e",
        border: `1.5px solid ${W2.line}`,
        borderRadius: 22,
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
        padding: "26px 30px 26px 0",
        direction: "ltr",
        position: "relative",
        boxSizing: "border-box",
      }}
    >
      {lines.map((code, i) => (
        <div
          key={i}
          style={{
            height: row,
            display: "flex",
            alignItems: "center",
            paddingLeft: 100,
            fontFamily: MONO,
            fontSize: size,
            opacity: i === 0 ? 1 - skip * 0.55 : 1,
            background: ran(i) > 0 ? `rgba(74,222,128,${0.16 * ran(i)})` : undefined,
          }}
        >
          <span style={{ flex: 1 }}>
            <CodeLine code={code} dark />
          </span>
          {i === 0 && skip > 0 ? (
            <span style={{ opacity: skip }}>
              <Chip color={W2.muted} size={28}>מדלג</Chip>
            </span>
          ) : null}
          {i > 0 && ran(i) > 0 ? (
            <span style={{ opacity: ran(i) }}>
              <Chip color={W2.good} size={28}>
                <Icon name="check" size={28} color={W2.good} stroke={2.6} /> מבצע
              </Chip>
            </span>
          ) : null}
        </div>
      ))}
      {stepping ? (
        <div
          style={{
            position: "absolute",
            left: 26,
            top: 26 + y + (row - 52) / 2,
            width: 52,
            height: 52,
            borderRadius: 16,
            background: W2.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: fade(t, 270.1, 0.3),
            boxShadow: `0 0 24px ${W2.accent}88`,
          }}
        >
          <Icon name="play" size={30} color={W2.ink} fill={W2.ink} stroke={1} />
        </div>
      ) : null}
    </div>
  );
};

const ForPeople: React.FC = () => (
  <Beat from={258.9} to={277.5}>
    <Heading at={259.0}>קוד נכתב גם בשביל בני אדם</Heading>

    <At x={80} y={250}>
      <Appear at={259.1}>
        <StepCard />
      </Appear>
      <Appear at={270.1} style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: W2.accent, direction: "rtl", justifyContent: "flex-end" }}>
          <span>המפרש עובר על הקוד שורה אחר שורה</span>
          <Icon name="play" size={30} color={W2.accent} />
        </div>
      </Appear>
    </At>

    <At x={80} y={640} w={860}>
      <Appear at={276.0}>
        <CodeCard size={40} width={860} lines={[{ code: 'print("#1")' }]} />
        <div style={{ marginTop: 16, fontSize: 32, lineHeight: 1.4 }}>
          כאן הסולמית <b>בתוך מחרוזת</b>, ולכן אינה הערה
        </div>
      </Appear>
    </At>

    <At x={1020} y={240} w={820} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <Badge icon="cpu" label="המחשב" sub="מריץ את הקוד" at={259.7} size={146} color={W2.muted} />
      <Badge icon="users" label="חוקרים" sub="שעובדים איתנו" at={262.6} size={146} color={W2.r} />
      <Badge icon="clock" label="אנחנו עצמנו" sub="בעוד כמה חודשים" at={265.4} size={146} color={W2.accent} />
    </At>

    <At x={1020} y={560} w={820} style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
      <Term he="הערות" en="Comments" at={267.5} size={46} />
      <Note at={270.1} size={34} icon="note" width={820}>
        טקסט שהמפרש <b>אינו מבצע</b> כהוראה
      </Note>
      <Appear at={272.8} style={{ width: 820 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 34 }}>
          <span
            dir="ltr"
            style={{
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 84,
              color: W2.good,
              lineHeight: 1,
            }}
          >
            #
          </span>
          <span style={{ flex: 1 }}>בשתי השפות כותבים הערה עם סולמית</span>
          <Chip color={W2.r} mono size={30}>R</Chip>
          <Chip color={W2.py} mono size={30}>Python</Chip>
        </div>
      </Appear>
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ B2 */

const KindCard: React.FC<{
  n: number;
  at: number;
  title: string;
  sub: string;
  color: string;
  children?: React.ReactNode;
}> = ({ n, at, title, sub, color, children }) => (
  <Appear at={at} dx={40} dy={0}>
    <div
      style={{
        display: "flex",
        gap: 22,
        alignItems: "flex-start",
        background: W2.surface,
        borderRadius: 22,
        border: `2px solid ${color}66`,
        padding: "20px 26px",
        boxShadow: "0 14px 40px rgba(0,0,0,0.3)",
      }}
    >
      <span
        style={{
          width: 58,
          height: 58,
          borderRadius: 18,
          background: color,
          color: W2.ink,
          fontSize: 36,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {n}
      </span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.25 }}>{title}</div>
        <div style={{ fontSize: 30, color: W2.muted, lineHeight: 1.35, marginTop: 4 }}>{sub}</div>
        {children}
      </div>
    </div>
  </Appear>
);

const ThreeKinds: React.FC = () => (
  <Beat from={277.5} to={306.9}>
    <Heading at={277.6} out={288.6}>מתי כותבים הערות?</Heading>
    <Heading at={288.9}>שלושה סוגי הערות בקורס</Heading>

    {/* Before the three kinds: what comments are for. */}
    <At x={260} y={330} w={1400} style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      <Note at={277.8} out={288.4} tone="good" size={42} icon="eye">
        קוד טוב צריך להיות מובן <b>גם בלי הערה על כל שורה</b>
      </Note>
      <Note at={281.4} out={288.4} tone="tip" size={42} icon="note">
        הערות נועדו בעיקר <b>לתעד מידע שאינו מופיע בקוד</b>, ולחלק את הקוד{" "}
        <b>לחלקים בעלי משמעות</b>
      </Note>
    </At>

    <At x={80} y={290}>
      <Appear at={289.0}>
        <CodeCard
          width={900}
          size={38}
          numbers
          lines={[
            { code: "# Programming course", at: 292.6, dur: 0.7, hl: [[290.6, 295.2]] },
            { code: "# Week 2", at: 293.8, dur: 0.5, hl: [[290.6, 295.2]] },
            { code: "# Author: Moran Levi", at: 294.5, dur: 0.6, hl: [[290.6, 295.2]] },
            { code: "" },
            { code: "#### CREATE VARIABLES ####", at: 296.2, dur: 1.2, hl: [[295.4, 299.4]] },
            { code: "# 1. Assign values", at: 300.6, dur: 1.0, hl: [[299.6, 306.7]] },
            { code: "a = (100 + 3) - 2", at: 303.0, dur: 0.8 },
          ]}
        />
      </Appear>
    </At>

    <At x={1040} y={290} w={800} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <KindCard
        n={1}
        at={290.4}
        title="תיעוד בראש המסמך"
        sub="שם הקורס, השבוע ושם הכותב"
        color={W2.teal}
      />
      <KindCard
        n={2}
        at={295.3}
        title="כותרת ראשית"
        sub="אותיות גדולות, ארבע סולמיות מכל צד"
        color={W2.accent}
      />
      <KindCard
        n={3}
        at={299.6}
        title="כותרת משנה"
        sub="סולמית אחת, מספר ומילת פעולה"
        color={W2.violet}
      >
        <div dir="ltr" style={{ display: "flex", gap: 14, marginTop: 14, justifyContent: "flex-end" }}>
          <Appear at={304.2} scale>
            <Chip color={W2.violet} mono size={30}>Create</Chip>
          </Appear>
          <Appear at={305.0} scale>
            <Chip color={W2.violet} mono size={30}>Examine</Chip>
          </Appear>
          <Appear at={306.0} scale>
            <Chip color={W2.violet} mono size={30}>Save</Chip>
          </Appear>
        </div>
      </KindCard>
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ B3 */

const NameBox: React.FC<{
  at: number;
  caption: string;
  children: React.ReactNode;
}> = ({ at, caption, children }) => (
  <Appear at={at} style={{ width: 410 }}>
    <div
      style={{
        height: 210,
        boxSizing: "border-box",
        background: W2.surface,
        border: `2px solid ${W2.line}`,
        borderRadius: 22,
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 14px 40px rgba(0,0,0,0.3)",
      }}
    >
      <span style={{ fontSize: 30, color: W2.muted, textAlign: "center", lineHeight: 1.3 }}>
        {caption}
      </span>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: MONO,
          fontSize: 40,
          fontWeight: 700,
          height: 90,
        }}
      >
        {children}
      </div>
    </div>
  </Appear>
);

const Swap: React.FC<{ from: string; to: string; at: number }> = ({ from, to, at }) => {
  const t = useT();
  const k = fade(t, at, 0.4);
  return (
    <>
      <span
        style={{
          color: k > 0 ? W2.bad : W2.text,
          textDecoration: k > 0.5 ? "line-through" : undefined,
          opacity: 1 - k * 0.4,
        }}
      >
        {from}
      </span>
      <span style={{ color: W2.muted, opacity: k }}>→</span>
      <span style={{ color: W2.good, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>{to}</span>
    </>
  );
};

const CardLabel: React.FC<{ color: string; children: React.ReactNode }> = ({
  color,
  children,
}) => (
  <div style={{ fontSize: 36, fontWeight: 700, color, marginBottom: 12 }}>
    {children}
  </div>
);

const DenseVsTidy: React.FC = () => {
  const t = useT();
  return (
    <Beat from={306.9} to={335.2}>
      <Heading at={307.0}>קוד צפוף מול קוד מסודר</Heading>

      <At x={1100} y={226}>
        <Appear at={307.6}>
          <CardLabel color={W2.bad}>צפוף</CardLabel>
          <CodeCard
            width={740}
            size={36}
            lines={[
              { code: "a=(100+3)-2" },
              { code: "b=10" },
              { code: "c=a+b" },
              { code: "print(c)" },
            ]}
          />
        </Appear>
      </At>
      <Arrow from={[1080, 420]} to={[1000, 420]} at={308.7} color={W2.good} width={7} />
      <At x={220} y={226}>
        <Appear at={308.8}>
          <CardLabel color={W2.good}>מסודר</CardLabel>
          <CodeCard
            width={760}
            size={36}
            lines={[
              { code: "a = (100 + 3) - 2", hl: [[309.9, 312.8]] },
              { code: "b = 10", hl: [[309.9, 312.8]] },
              { code: "", hl: [[312.9, 316.6]] },
              { code: "c = a + b", hl: [[309.9, 312.8]] },
              { code: "", hl: [[312.9, 316.6]] },
              { code: "print(c)" },
            ]}
          />
        </Appear>
      </At>

      <At x={1100} y={582} w={740} style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <Appear at={309.9} scale>
          <Chip color={W2.good} size={30}>רווחים סביב סימן ההשמה ופעולות החשבון</Chip>
        </Appear>
        <Appear at={312.9} scale>
          <Chip color={W2.good} size={30}>שורות ריקות בין קבוצות פקודות</Chip>
        </Appear>
      </At>

      <At x={80} y={736} w={1760}>
        <Appear at={317.0}>
          <div style={{ fontSize: 36, fontWeight: 700, color: W2.accent, marginBottom: 14 }}>
            גם שמות המשתנים חשובים
          </div>
        </Appear>
        <div style={{ display: "flex", gap: 40, justifyContent: "flex-start" }}>
          <NameBox at={319.0} caption="שם מלא במקום אות">
            <Swap from="g" to="gender" at={320.4} />
          </NameBox>
          <NameBox at={321.3} caption="שם מלא במקום קיצור">
            <Swap from="ed" to="education" at={323.0} />
          </NameBox>
          <NameBox at={324.4} caption="אותיות קטנות וקו תחתון בין מילים">
            <span style={{ color: W2.good, opacity: fade(t, 328.3, 0.4) }}>
              reaction<span style={{ color: W2.accent }}>_</span>time
            </span>
          </NameBox>
          <NameBox at={331.1} caption="קיצור מקובל בקורס">
            <span style={{ color: W2.good, opacity: fade(t, 332.7, 0.3) }}>df</span>
            <span style={{ color: W2.muted, opacity: fade(t, 333.7, 0.3) }}>=</span>
            <span style={{ fontSize: 32, opacity: fade(t, 334.3, 0.4) }}>Data Frame</span>
          </NameBox>
        </div>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ B4 */

const FullExample: React.FC = () => {
  const t = useT();
  const tidy = fade(t, 374.7, 0.5);
  const flash = pulse(t, 378.4, 1.2);
  return (
    <Beat from={335.2} to={380.3}>
      <At x={70} y={126}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={1060}
          size={32}
          cells={[
            {
              lines: [
                { code: "# this is a text comment", at: 338.8, dur: 1.6, hl: [[338.8, 341.3]] },
                { code: "# Programming course", at: 341.4, dur: 1.4, hl: [[341.4, 343.7]] },
                { code: "# Week 2", at: 343.8, dur: 1.2, hl: [[343.8, 345.9]] },
                { code: "# Author: Moran Levi", at: 346.0, dur: 1.6, hl: [[346.0, 348.7]] },
                { code: "#### CREATE VARIABLES ####", at: 348.9, dur: 1.6, hl: [[348.9, 353.6]] },
                { code: "# 1. Assign values", at: 353.8, dur: 1.4, hl: [[353.8, 356.2]] },
                { code: "a = (100 + 3) - 2", at: 356.4, dur: 1.6, hl: [[356.4, 361.4]] },
                { code: "b = 10", at: 361.6, dur: 0.8, hl: [[361.6, 363.0]] },
                { code: "c = a + b", at: 363.2, dur: 1.2, hl: [[363.2, 366.5]] },
                { code: "# 2. Examine", at: 366.7, dur: 1.0, hl: [[366.7, 368.6]] },
                { code: "print(c)", at: 368.8, dur: 0.6, hl: [[368.8, 369.9]] },
              ],
              run: 369.9,
              count: 1,
              out: [{ at: 370.4, text: "111" }],
            },
          ]}
        />
        {/* Ring around the output while the narrator names it. */}
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 728,
            width: 104,
            height: 58,
            borderRadius: 14,
            border: `4px solid ${W2.good}`,
            opacity: fade(t, 376.9, 0.4),
            boxShadow: `0 0 ${flash * 30}px ${W2.good}`,
          }}
        />
      </At>

      <At x={1190} y={130} w={670}>
        <Appear at={335.4}>
          <div style={{ fontSize: 48, fontWeight: 700 }}>הדוגמה המלאה</div>
        </Appear>
        <Appear at={336.9} style={{ marginTop: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, color: W2.muted }}>
            <span>אותו קוד בשתי השפות</span>
            <Chip color={W2.r} mono size={28}>R</Chip>
            <Chip color={W2.py} mono size={28}>Python</Chip>
          </div>
        </Appear>
      </At>

      <At x={1190} y={330} w={670}>
        <Rows
          size={34}
          gap={24}
          out={369.6}
          items={[
            { at: 341.4, icon: "book", color: W2.teal, text: "תיעוד בראש המסמך" },
            { at: 348.9, icon: "hash", color: W2.accent, text: "כותרת ראשית" },
            { at: 353.8, icon: "list", color: W2.violet, text: "כותרות משנה ממוספרות" },
            { at: 356.4, icon: "code", color: W2.good, text: "רווחים סביב ההשמה והפעולות" },
          ]}
        />
      </At>

      <At x={1190} y={330} w={670}>
        <Appear at={370.2}>
          <div
            dir="ltr"
            style={{
              background: "#141b2e",
              border: `1.5px solid ${W2.line}`,
              borderRadius: 22,
              padding: "24px 30px",
              fontFamily: MONO,
              fontSize: 40,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ opacity: 1 - tidy * 0.55 }}>
              <CodeLine code="a=(100+3)-2" dark />
            </div>
            <div style={{ opacity: tidy, color: W2.good, fontSize: 34 }}>↓</div>
            <div style={{ opacity: tidy }}>
              <CodeLine code="a = (100 + 3) - 2" dark />
            </div>
          </div>
        </Appear>
        <Appear at={370.6} style={{ marginTop: 14 }}>
          <div style={{ fontSize: 30, color: W2.muted }}>
            קודם הגרסה הצפופה, ואז <span style={{ color: W2.good, fontWeight: 600 }}>הגרסה המרווחת</span>
          </div>
        </Appear>
        <Note at={376.7} tone="good" size={34} icon="check" style={{ marginTop: 30 }}>
          הפלט של הדוגמה המלאה: <C>111</C>
          <div dir="ltr" style={{ display: "flex", gap: 12, marginTop: 12, justifyContent: "flex-end" }}>
            <Chip mono color={W2.muted} size={28}>a = 101</Chip>
            <Chip mono color={W2.muted} size={28}>b = 10</Chip>
            <Chip mono color={W2.good} size={28}>c = 111</Chip>
          </div>
        </Note>
      </At>
    </Beat>
  );
};
