import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { At, Chip, DataTable, Heading, Note, Rows, Term } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, glide, ramp, useT } from "../time";

/** 10. Building a data frame in R (12:33 - 13:41) */
export const Ch10: React.FC = () => (
  <>
    <WhatIsATable />
    <FromVectors />
    <ReadOut />
  </>
);

type Win = [number, number];
const lit = (t: number, wins: Win[] = []): number =>
  wins.reduce(
    (acc, [a, b]) => Math.max(acc, Math.min(fade(t, a, 0.25), 1 - fade(t, b, 0.25))),
    0,
  );

/**
 * One column of a table, placed in canvas pixels, so columns can stand apart
 * as vectors and then slide together.
 */
const VCol: React.FC<{
  x: number;
  y: number;
  name?: string;
  values: string[];
  color: string;
  at: number;
  headAt?: number;
  w?: number;
  size?: number;
  /** Highlight windows per row index. */
  rows?: Record<number, Win[]>;
  /** Highlight windows for the whole column. */
  whole?: Win[];
  muted?: boolean;
}> = ({ x, y, name, values, color, at, headAt, w = 200, size = 40, rows = {}, whole, muted }) => {
  const t = useT();
  if (t < at - 0.05) return null;
  const h = size * 1.7;
  const k = fade(t, at, 0.6);
  const all = lit(t, whole);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity: ramp(t, at, at + 0.3),
        transform: `translateY(${(1 - k) * 40}px)`,
        borderRadius: size * 0.35,
        overflow: "hidden",
        outline: all > 0 ? `4px solid rgba(249,171,0,${all})` : undefined,
        direction: "ltr",
      }}
    >
      <div
        style={{
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: MONO,
          fontSize: size,
          fontWeight: 800,
          background: muted ? "transparent" : color,
          color: W2.ink,
          opacity: name ? fade(t, headAt ?? at, 0.4) : 0,
        }}
      >
        {name ?? ""}
      </div>
      {values.map((v, r) => {
        const l = lit(t, rows[r]);
        return (
          <div
            key={r}
            style={{
              height: h,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontSize: muted ? size * 0.8 : size,
              fontWeight: 600,
              color: muted ? W2.muted : W2.text,
              borderBottom: `1.5px solid ${W2.line}`,
              background:
                l > 0
                  ? `rgba(249,171,0,${0.32 * l})`
                  : muted
                    ? "transparent"
                    : `${color}18`,
              whiteSpace: "pre",
            }}
          >
            {v}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- B1: what a data frame is ---------- */

const EX = [
  { name: "participant", values: ["1", "2", "3", "4"], color: W2.r, type: "numeric" },
  {
    name: "condition",
    values: ["congruent", "incongruent", "congruent", "incongruent"],
    color: W2.pink,
    type: "character",
  },
  { name: "rt", values: ["512.3", "640.1", "498.7", "655.0"], color: W2.teal, type: "numeric" },
];
const EX_W = [330, 330, 220];
const EX_X0 = 90;
const EX_Y = 330;
const EX_SIZE = 44;

const WhatIsATable: React.FC = () => {
  const t = useT();
  // Columns stand apart while the narrator calls the table a set of vectors.
  const apart = Math.min(fade(t, 769.6, 0.7), 1 - fade(t, 772.4, 0.6));
  const rowWin: Record<number, Win[]> = { 1: [[764.2, 766.4]] };
  let x = EX_X0;
  return (
    <Beat from={757.5} to={778.0}>
      <Heading at={757.7} color={W2.r}>
        אחד האובייקטים החשובים ביותר במחקר
      </Heading>

      {EX.map((col, i) => {
        const left = x + i * 40 * apart;
        x += EX_W[i];
        return (
          <React.Fragment key={col.name}>
            <VCol
              x={left}
              y={EX_Y}
              name={col.name}
              values={col.values}
              color={col.color}
              at={759.2 + i * 0.25}
              w={EX_W[i] - 3}
              size={EX_SIZE}
              rows={rowWin}
              whole={i === 2 ? [[766.9, 768.6]] : undefined}
            />
            <At x={left} y={EX_Y + EX_SIZE * 1.7 * 5 + 28} w={EX_W[i]} center>
              <Appear at={773.4 + i * 0.3} scale>
                <Chip color={col.color} mono size={30}>
                  {col.type}
                </Chip>
              </Appear>
            </At>
          </React.Fragment>
        );
      })}
      <At x={EX_X0} y={EX_Y + EX_SIZE * 1.7 * 5 + 116} w={880} center>
        <Appear at={775.4}>
          <span style={{ fontSize: 32, fontWeight: 600, color: W2.accentSoft }}>
            ארבע שורות בכל עמודה
          </span>
        </Appear>
      </At>

      <At x={1130} y={225} w={730} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Term he="טבלת נתונים" en="Data Frame" at={761.5} size={40} color={W2.r} />
        <Appear at={763.0} scale>
          <Chip color={W2.good} size={30}>
            בדומה ל-Excel
          </Chip>
        </Appear>
      </At>
      <At x={1130} y={370} w={730}>
        <Rows
          size={36}
          gap={26}
          items={[
            { at: 764.3, icon: "list", text: <span>שורה = <b>תצפית</b></span> },
            { at: 766.9, icon: "table", color: W2.teal, text: <span>עמודה = <b>משתנה</b></span> },
            { at: 769.0, icon: "chart", color: W2.r, text: "אוסף וקטורים, זה לצד זה" },
            { at: 773.0, icon: "tag", color: W2.pink, text: "העמודות יכולות להיות מסוגים שונים" },
            { at: 775.3, icon: "check", color: W2.accent, text: "לכל העמודות אותו מספר שורות" },
          ]}
        />
      </At>
    </Beat>
  );
};

/* ---------- B2: two vectors become df ---------- */

const XS = ["1", "2", "3", "4", "5"];
const YS = ["a", "b", "a", "b", "c"];
const IDX = ["1", "2", "3", "4", "5"];

const FromVectors: React.FC = () => {
  const t = useT();
  const TOP = 340;
  const xCol = glide(t, 786.3, 787.8, 180, 440);
  const yCol = glide(t, 786.3, 787.8, 700, 643);
  // First row, then the others in turn.
  const rows: Record<number, Win[]> = { 0: [[792.5, 795.4]] };
  [1, 2, 3, 4].forEach((r) => {
    rows[r] = [[795.5 + (r - 1) * 0.35, 795.5 + r * 0.35 + 0.15]];
  });
  return (
    <Beat from={778.0} to={805.3}>
      <Heading at={778.1} color={W2.r}>
        בונים טבלה משני וקטורים
      </Heading>

      <At x={80} y={256} w={400} center style={{ fontSize: 32 }}>
        <Appear at={778.9} out={786.2}>
          <C>x = c(1, 2, 3, 4, 5)</C>
        </Appear>
      </At>
      <At x={500} y={256} w={600} center style={{ fontSize: 32 }}>
        <Appear at={781.7} out={786.2}>
          <C>{'y = c("a", "b", "a", "b", "c")'}</C>
        </Appear>
      </At>

      <VCol x={364} y={TOP} values={IDX} color={W2.muted} at={788.0} w={72} muted rows={rows} />
      <VCol x={xCol} y={TOP} name="x" values={XS} color={W2.r} at={778.9} rows={rows} />
      <VCol x={yCol} y={TOP} name="y" values={YS} color={W2.pink} at={781.7} rows={rows} />

      <At x={440} y={262} w={403} center>
        <Appear at={789.6} scale>
          <Chip color={W2.accent} solid mono size={34}>
            df
          </Chip>
        </Appear>
      </At>

      <At x={180} y={800}>
        <Appear at={783.9}>
          <CodeCard
            size={40}
            lines={[{ code: "df = data.frame(x, y)", at: 784.4, dur: 3.0 }]}
          />
        </Appear>
      </At>

      <At x={1200} y={240} w={660} style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <Note at={784.4} tone="info" size={32} icon="table">
          <C>data.frame()</C> מקבלת את שני הווקטורים
        </Note>
        <Note at={792.1} size={32} icon="list">
          הערך הראשון מכל וקטור מופיע <b>באותה שורה</b>, וכך גם יתר הערכים
        </Note>
        <Note at={797.4} tone="good" size={32} icon="eye">
          ב-Colab: כותבים <C>df</C> בשורה האחרונה כדי להציג את הטבלה
        </Note>
        <Note at={801.9} tone="violet" size={32} icon="ram">
          כרגע הטבלה <b>בזיכרון</b>, ולא בקובץ
        </Note>
      </At>
    </Beat>
  );
};

/* ---------- B3: read-out ---------- */

const ReadOut: React.FC = () => (
  <Beat from={805.3} to={821.1}>
    <At x={70} y={150}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        width={1100}
        size={36}
        cells={[
          {
            lines: [
              { code: "x = c(1, 2, 3, 4, 5)", hl: [[805.4, 810.2]] },
              { code: 'y = c("a", "b", "a", "b", "c")', hl: [[810.3, 815.0]] },
              { code: "df = data.frame(x, y)", hl: [[815.1, 818.9]] },
              { code: "print(df)", hl: [[819.0, 821.0]] },
            ],
            run: 819.3,
            count: 1,
            out: [
              {
                at: 819.7,
                text: "  x y\n1 1 a\n2 2 b\n3 3 a\n4 4 b\n5 5 c",
              },
            ],
          },
        ]}
      />
    </At>

    <At x={1230} y={170} w={630}>
      <Appear at={805.5}>
        <span style={{ fontSize: 40, fontWeight: 700 }}>להדגמה: יצירת df</span>
      </Appear>
    </At>
    <At x={1230} y={290} w={630} center>
      <DataTable
        at={805.6}
        size={40}
        cellW={190}
        index={IDX}
        indexAt={815.6}
        cols={[
          { name: "x", values: XS, color: W2.r, at: 805.8 },
          { name: "y", values: YS, color: W2.pink, at: 810.6 },
        ]}
        colHl={[
          { from: 805.8, to: 810.2, col: 0 },
          { from: 810.6, to: 815.0, col: 1 },
        ]}
      />
    </At>
    <At x={1230} y={740} w={630} center>
      <Appear at={815.8} scale>
        <Chip color={W2.accent} solid mono size={36}>
          df
        </Chip>
      </Appear>
    </At>
    <At x={1230} y={830} w={630}>
      <Note at={819.7} tone="info" size={32} icon="eye">
        <C>x</C> ו-<C>y</C> הן עכשיו העמודות של <C>df</C>
      </Note>
    </At>
  </Beat>
);
