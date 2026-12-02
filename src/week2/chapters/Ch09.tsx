import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import { Arrow, At, Cells, Chip, Heading, Note, Term, VarBox } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, ramp, useT } from "../time";

/** 9. Vectors in R (11:21 - 12:33) */
export const Ch09: React.FC = () => (
  <>
    <WhyVectors />
    <BuildVector />
    <ReadOut />
  </>
);

/** A single value tile, coloured by its type. */
const Tile: React.FC<{ v: string; color: string; at: number; size?: number }> = ({
  v,
  color,
  at,
  size = 90,
}) => {
  const t = useT();
  return (
    <div
      style={{
        minWidth: size * 1.05,
        height: size,
        boxSizing: "border-box",
        padding: `0 ${size * 0.18}px`,
        borderRadius: size * 0.2,
        border: `3px solid ${color}`,
        background: `${color}22`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: MONO,
        fontSize: size * 0.42,
        fontWeight: 700,
        opacity: ramp(t, at, at + 0.2),
        transform: `scale(${0.6 + 0.4 * pop(t, at, 0.4)})`,
      }}
    >
      {v}
    </div>
  );
};

const WhyVectors: React.FC = () => (
  <Beat from={684.4} to={702.5}>
    <Heading at={684.6} color={W2.r}>
      איך שומרים זמני תגובה של כמה נבדקים?
    </Heading>

    {/* One variable per participant */}
    <At x={1090} y={300} style={{ display: "flex", direction: "ltr", gap: 36 }}>
      <VarBox name="rt_1" values={[{ v: "512", at: 687.0 }]} at={686.7} color={W2.muted} size={66} />
      <VarBox name="rt_2" values={[{ v: "480", at: 687.6 }]} at={687.3} color={W2.muted} size={66} />
      <VarBox name="rt_3" values={[{ v: "530", at: 688.2 }]} at={687.9} color={W2.muted} size={66} />
    </At>
    <At x={1090} y={456} w={741} center>
      <Appear at={689.2}>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 32,
            color: W2.muted,
          }}
        >
          <Icon name="cross" size={34} color={W2.bad} />
          משתנה נפרד לכל נבדק
        </span>
      </Appear>
    </At>

    <Arrow from={[1060, 362]} to={[950, 362]} at={691.1} color={W2.r} width={7} />

    {/* One vector */}
    <At x={140} y={206} w={780} center>
      <Term he="וקטור" en="Vector" at={691.8} size={42} color={W2.r} />
    </At>
    <At x={140} y={296} w={780} center>
      <Cells
        items={["512", "480", "530"]}
        at={691.3}
        size={104}
        color={W2.r}
        label="rt"
      />
    </At>
    <At x={140} y={440} w={780} center>
      <Appear at={693.4}>
        <span style={{ fontSize: 34, fontWeight: 600 }}>סדרה של ערכים</span>
      </Appear>
    </At>

    {/* One type per vector */}
    <At x={1010} y={600} w={830} style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <Note at={694.6} tone="info" icon="list" size={34}>
        וקטור אטומי ב-R מכיל ערכים <b>מאותו סוג</b>
      </Note>
      <Note at={700.2} size={34} icon="repeat">
        משלבים מספרים וטקסט? R עשויה <b>להמיר</b> אותם לסוג משותף
      </Note>
    </At>

    <At x={120} y={590} style={{ fontSize: 38 }}>
      <Appear at={698.3}>
        <C>{'c(1, "a", 2)'}</C>
      </Appear>
    </At>
    <At x={120} y={690} style={{ display: "flex", direction: "ltr", gap: 12, fontSize: 40 }}>
      <Tile v="1" color={W2.teal} at={698.5} />
      <Tile v={'"a"'} color={W2.pink} at={698.8} />
      <Tile v="2" color={W2.teal} at={699.1} />
    </At>
    <Arrow from={[452, 735]} to={[556, 735]} at={700.3} color={W2.accent} width={6} />
    <At x={590} y={690} style={{ display: "flex", direction: "ltr", gap: 12 }}>
      <Tile v={'"1"'} color={W2.pink} at={700.9} />
      <Tile v={'"a"'} color={W2.pink} at={701.1} />
      <Tile v={'"2"'} color={W2.pink} at={701.3} />
    </At>
    <At x={120} y={800} w={308} center>
      <Appear at={699.0}>
        <span style={{ fontSize: 30, color: W2.muted }}>מספרים וטקסט</span>
      </Appear>
    </At>
    <At x={590} y={800} w={308} center>
      <Appear at={701.5} scale>
        <Chip color={W2.pink} mono size={30}>
          character
        </Chip>
      </Appear>
    </At>
  </Beat>
);

/* Geometry of the big vector rows, so the arrows meet the cells. */
const X0 = 360;
const CW = 130;
const GAP = 24;
const cx = (i: number) => X0 + i * (CW + GAP) + CW / 2;

const VRow: React.FC<{
  y: number;
  items: string[];
  itemAt: number[];
  color: string;
  label: string;
  labelAt: number;
  out?: number;
  lit?: [number, number];
}> = ({ y, items, itemAt, color, label, labelAt, out, lit }) => {
  const t = useT();
  if (t < labelAt - 0.05 || (out !== undefined && t > out + 0.35)) return null;
  const leave = out === undefined ? 1 : 1 - fade(t, out, 0.3);
  const glow = lit ? Math.min(fade(t, lit[0], 0.3), 1 - fade(t, lit[1], 0.3)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: y, opacity: leave }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          width: X0 - 60 - 26,
          height: 110,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          direction: "ltr",
          fontFamily: MONO,
          fontSize: 44,
          fontWeight: 700,
          color,
          opacity: fade(t, labelAt, 0.4),
          whiteSpace: "pre",
        }}
      >
        {label}
      </div>
      {items.map((v, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: X0 + i * (CW + GAP),
            width: CW,
            height: 110,
            boxSizing: "border-box",
            borderRadius: 22,
            border: `3px solid ${color}`,
            background: `${color}${glow > 0 ? "40" : "20"}`,
            boxShadow: glow > 0 ? `0 0 ${glow * 30}px ${color}` : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontSize: 50,
            fontWeight: 700,
            opacity: ramp(t, itemAt[i], itemAt[i] + 0.2),
            transform: `scale(${0.6 + 0.4 * pop(t, itemAt[i], 0.4)})`,
          }}
        >
          {v}
        </div>
      ))}
    </div>
  );
};

const OpArrows: React.FC<{ at: number; out?: number; label: string; color: string }> = ({
  at,
  out,
  label,
  color,
}) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <React.Fragment key={i}>
        <Arrow
          from={[cx(i), 524]}
          to={[cx(i), 596]}
          at={at + i * 0.12}
          out={out}
          dur={0.35}
          color={color}
          width={5}
        />
        <At x={cx(i) + 14} y={534}>
          <Appear at={at + i * 0.12} out={out} dy={0}>
            <span
              dir="ltr"
              style={{ fontFamily: MONO, fontSize: 30, fontWeight: 700, color }}
            >
              {label}
            </span>
          </Appear>
        </At>
      </React.Fragment>
    ))}
  </>
);

const BuildVector: React.FC = () => (
  <Beat from={702.5} to={738.4}>
    <Heading at={702.6} color={W2.r}>
      יוצרים וקטור, ופועלים על כולו
    </Heading>

    <At x={80} y={230}>
      <Appear at={703.2}>
        <CodeCard
          size={44}
          lines={[{ code: "x = c(8, 9, 4, 3)", at: 707.4, dur: 4.0 }]}
        />
      </Appear>
    </At>
    <At x={650} y={258}>
      <Appear at={705.4} scale>
        <Chip color={W2.r} size={32}>
          <span dir="ltr" style={{ fontFamily: MONO }}>
            c
          </span>
          = Combine
        </Chip>
      </Appear>
    </At>

    <VRow
      y={404}
      items={["8", "9", "4", "3"]}
      itemAt={[708.9, 709.6, 710.3, 711.0]}
      color={W2.r}
      label="x"
      labelAt={708.6}
      lit={[726.9, 729.2]}
    />

    {/* x * 2 */}
    <OpArrows at={714.6} out={719.5} label="×2" color={W2.good} />
    <VRow
      y={606}
      items={["16", "18", "8", "6"]}
      itemAt={[716.5, 717.3, 718.1, 718.8]}
      color={W2.good}
      label="x * 2"
      labelAt={713.4}
      out={719.5}
    />

    {/* x ^ 2 */}
    <OpArrows at={721.9} label="^2" color={W2.teal} />
    <VRow
      y={606}
      items={["64", "81", "16", "9"]}
      itemAt={[722.3, 722.6, 722.9, 723.2]}
      color={W2.teal}
      label="x ^ 2"
      labelAt={720.5}
    />

    {/* y */}
    <At x={80} y={800}>
      <Appear at={730.3}>
        <CodeCard
          size={36}
          lines={[{ code: 'y = c("a", "b", "c")', at: 730.6, dur: 2.6 }]}
        />
      </Appear>
    </At>
    <At x={620} y={806} style={{ display: "flex", direction: "ltr", gap: 16 }}>
      <Tile v={'"a"'} color={W2.pink} at={732.5} size={100} />
      <Tile v={'"b"'} color={W2.pink} at={732.8} size={100} />
      <Tile v={'"c"'} color={W2.pink} at={733.1} size={100} />
    </At>

    <At x={1110} y={236} w={750} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <Note at={711.5} tone="info" size={32} icon="code">
        הערכים בתוך הסוגריים, עם <b>פסיקים</b> ביניהם
      </Note>
      <Note at={713.4} tone="good" size={32} icon="bolt">
        פעולה אחת חלה על <b>כל הערכים בבת אחת</b>
      </Note>
      <Note at={724.0} size={32} icon="warning">
        בלי <b>השמה</b>, הווקטור המקורי לא משתנה
      </Note>
      <Note at={730.3} tone="violet" size={32} icon="quote">
        באותו אופן: וקטור של <b>מחרוזות</b>
      </Note>
      <Note at={733.9} tone="info" size={32} icon="table">
        וקטורים הם הבסיס ל<b>מטריצות</b> ול<b>טבלאות נתונים</b>
      </Note>
    </At>
  </Beat>
);

const LabelRow: React.FC<{
  label: string;
  at?: number;
  color?: string;
  children: React.ReactNode;
}> = ({ label, at = 739.2, color = W2.r, children }) => (
  <div style={{ display: "flex", alignItems: "center", direction: "ltr", height: 76 }}>
    <div style={{ width: 150 }}>
      <Appear at={at} dy={0}>
        <span style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color, whiteSpace: "pre" }}>
          {label}
        </span>
      </Appear>
    </div>
    {children}
  </div>
);

const ReadOut: React.FC = () => (
  <Beat from={738.4} to={753.7}>
    <At x={70} y={125}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        width={1100}
        size={32}
        cells={[
          {
            lines: [
              { code: "x = c(8, 9, 4, 3)", hl: [[738.7, 742.1]] },
              { code: "print(x)", hl: [[742.2, 743.7]] },
            ],
            run: 742.4,
            count: 1,
            out: [{ at: 742.8, text: "[1] 8 9 4 3" }],
          },
          {
            lines: [{ code: "print(x * 2)", hl: [[743.8, 745.6]] }],
            run: 744.1,
            count: 2,
            out: [{ at: 744.5, text: "[1] 16 18  8  6" }],
          },
          {
            lines: [{ code: "print(x ^ 2)", hl: [[745.7, 747.9]] }],
            run: 746.1,
            count: 3,
            out: [{ at: 746.5, text: "[1] 64 81 16  9" }],
          },
          {
            lines: [
              { code: 'y = c("a", "b", "c")', hl: [[748.3, 751.4]] },
              { code: "print(y)", hl: [[751.5, 753.3]] },
            ],
            run: 751.7,
            count: 4,
            out: [{ at: 752.1, text: '[1] "a" "b" "c"' }],
          },
        ]}
      />
    </At>

    <At x={1230} y={150} w={630} style={{ display: "flex", flexDirection: "column", gap: 34, alignItems: "flex-start", direction: "ltr" }}>
      <div style={{ direction: "rtl", alignSelf: "flex-end" }}>
        <Appear at={738.6}>
          <span style={{ fontSize: 40, fontWeight: 700 }}>להדגמה: וקטורים ב-R</span>
        </Appear>
      </div>
      <LabelRow label="x">
        <Cells items={["8", "9", "4", "3"]} at={739.4} stagger={0.5} size={76} color={W2.r} />
      </LabelRow>
      <LabelRow label="x * 2" at={744.5} color={W2.good}>
        <Cells items={["16", "18", "8", "6"]} at={744.5} stagger={0.08} size={76} color={W2.good} />
      </LabelRow>
      <LabelRow label="x ^ 2" at={746.5} color={W2.teal}>
        <Cells items={["64", "81", "16", "9"]} at={746.5} stagger={0.08} size={76} color={W2.teal} />
      </LabelRow>
      <LabelRow label="y" at={749.6} color={W2.pink}>
        <Cells items={['"a"', '"b"', '"c"']} at={749.6} stagger={0.5} size={76} color={W2.pink} />
      </LabelRow>
    </At>
  </Beat>
);
