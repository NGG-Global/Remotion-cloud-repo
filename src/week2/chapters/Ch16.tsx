import React from "react";
import { MONO } from "../fonts";
import { C, CodeLine } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { At, Cells, Heading, Note, Term } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, ramp, useT } from "../time";

/** 16. Indexes and slicing lists (19:33 - 20:33) */
export const Ch16: React.FC = () => (
  <>
    <Positions />
    <ReadOut />
  </>
);

const LIST = ["8", "9", "4", "3", "1"];

/** An expression, the value it gives, and a word on what it selects. */
const Expr: React.FC<{
  code: string;
  result: string;
  sub: string;
  at: number;
  dur?: number;
  resAt: number;
  lit: [number, number];
}> = ({ code, result, sub, at, dur = 0.6, resAt, lit }) => {
  const t = useT();
  const on = Math.min(fade(t, lit[0], 0.25), 1 - fade(t, lit[1], 0.25));
  const typed = t >= at + dur ? Infinity : Math.floor(ramp(t, at, at + dur) * code.length);
  const r = fade(t, resAt, 0.3);
  return (
    <Appear at={at - 0.3} style={{ width: 530 }}>
      <div
        style={{
          direction: "ltr",
          background: W2.surface,
          border: `2.5px solid ${W2.line}`,
          outline: on > 0 ? `3px solid rgba(255,212,59,${on})` : undefined,
          boxShadow: `0 0 ${on * 34}px rgba(255,212,59,${on * 0.5}), 0 14px 40px rgba(0,0,0,0.3)`,
          borderRadius: 22,
          padding: "16px 28px 14px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontFamily: MONO,
            fontSize: 44,
            fontWeight: 700,
            height: 62,
          }}
        >
          <CodeLine code={code} visible={typed} dark />
          <span style={{ color: W2.muted, opacity: r }}>→</span>
          <span
            style={{
              color: W2.good,
              opacity: r,
              transform: `scale(${0.8 + 0.2 * pop(t, resAt, 0.4)})`,
              whiteSpace: "pre",
            }}
          >
            {result}
          </span>
        </div>
        <div
          style={{
            direction: "rtl",
            textAlign: "left",
            fontSize: 30,
            color: W2.muted,
            marginTop: 2,
            opacity: r,
          }}
        >
          {sub}
        </div>
      </div>
    </Appear>
  );
};

const Positions: React.FC = () => {
  const t = useT();
  const typedY =
    t >= 1209.5 ? Infinity : Math.floor(ramp(t, 1208.5, 1209.5) * "y = x[1:4]".length);
  return (
    <Beat from={1177.1} to={1212.5}>
      <Heading at={1177.3} color={W2.py}>
        לכל ערך ברשימה יש מיקום
      </Heading>

      <At x={200} y={215}>
        <Cells
          items={LIST}
          at={1177.5}
          size={112}
          color={W2.py}
          label="x ="
          indexFrom={0}
          indexAt={1179.3}
          marks={[
            { from: 1181.6, to: 1183.1, idx: [0], color: W2.accent },
            { from: 1185.6, to: 1188.0, idx: [0] },
            { from: 1198.1, to: 1199.6, idx: [1], color: W2.teal },
            { from: 1194.3, to: 1201.7, idx: [1, 2, 3] },
            { from: 1199.7, to: 1201.7, idx: [4], color: W2.bad },
            { from: 1202.7, to: 1205.0, idx: [0, 1, 2] },
            { from: 1205.9, to: 1207.6, idx: [2, 3, 4] },
            { from: 1208.9, to: 1210.2, idx: [1, 2, 3], color: W2.teal },
          ]}
        />
      </At>

      <At x={60} y={440}>
        <Expr
          code="x[0]"
          result="8"
          sub="הערך הראשון"
          at={1185.3}
          dur={1.9}
          resAt={1187.5}
          lit={[1185.3, 1188.0]}
        />
      </At>
      <At x={620} y={440}>
        <Expr
          code="x[1:4]"
          result="[9, 4, 3]"
          sub="אינדקסים 1, 2 ו-3"
          at={1191.5}
          dur={2.4}
          resAt={1194.5}
          lit={[1191.5, 1201.7]}
        />
      </At>
      <At x={60} y={600}>
        <Expr
          code="x[:3]"
          result="[8, 9, 4]"
          sub="מראש הרשימה"
          at={1202.2}
          resAt={1203.6}
          lit={[1202.2, 1205.0]}
        />
      </At>
      <At x={620} y={600}>
        <Expr
          code="x[2:]"
          result="[4, 3, 1]"
          sub="עד סוף הרשימה"
          at={1205.5}
          resAt={1206.8}
          lit={[1205.5, 1207.6]}
        />
      </At>

      <At x={60} y={800} style={{ display: "flex", alignItems: "center", gap: 26, direction: "ltr" }}>
        <Appear at={1208.3}>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 44,
              fontWeight: 700,
              background: "#141b2e",
              border: `1.5px solid ${W2.line}`,
              borderRadius: 18,
              padding: "14px 28px",
            }}
          >
            <CodeLine code="y = x[1:4]" visible={typedY} dark />
          </div>
        </Appear>
        <Appear at={1209.5} dy={0}>
          <span style={{ fontFamily: MONO, fontSize: 48, color: W2.muted }}>→</span>
        </Appear>
        <Cells items={["9", "4", "3"]} at={1209.6} size={92} color={W2.teal} label="y =" />
      </At>

      <At
        x={1230}
        y={225}
        w={630}
        style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}
      >
        <Term he="מיקום" en="Index" at={1179.4} size={38} color={W2.py} />
        <Note at={1181.0} tone="tip" size={32} width={600}>
          בפייתון הספירה מתחילה ב-<C>0</C>
        </Note>
        <Term he="חיתוך" en="Slicing" at={1190.0} size={38} color={W2.py} />
        <Note at={1198.2} tone="good" icon="check" size={32} width={600}>
          אינדקס ההתחלה <b>נכלל</b>
        </Note>
        <Note at={1199.8} tone="warn" icon="cross" size={32} width={600}>
          אינדקס הסיום <b>אינו נכלל</b>
        </Note>
        <Note at={1210.4} tone="info" size={32} width={600}>
          הרשימה המקורית <b>לא משתנה</b>
        </Note>
      </At>
    </Beat>
  );
};

const STEPS: { from: number; to: number; code: string; result: string }[] = [
  { from: 1217.3, to: 1219.5, code: "x[0]", result: "8" },
  { from: 1219.6, to: 1222.2, code: "x[1:4]", result: "[9, 4, 3]" },
  { from: 1222.3, to: 1225.0, code: "x[:3]", result: "[8, 9, 4]" },
  { from: 1225.1, to: 1228.0, code: "x[2:]", result: "[4, 3, 1]" },
];

/** The slice being read right now, large, next to the notebook. */
const Now: React.FC = () => {
  const t = useT();
  return (
    <div style={{ position: "relative", width: 600, height: 150, direction: "ltr" }}>
      {STEPS.map((s) => {
        const o = Math.min(fade(t, s.from, 0.25), 1 - fade(t, s.to - 0.1, 0.2));
        if (o <= 0) return null;
        return (
          <div
            key={s.code}
            style={{
              position: "absolute",
              inset: 0,
              opacity: o,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              fontFamily: MONO,
              fontSize: 46,
              fontWeight: 700,
              background: W2.surface,
              border: `2.5px solid ${W2.py}`,
              borderRadius: 24,
              whiteSpace: "pre",
            }}
          >
            <CodeLine code={s.code} dark />
            <span style={{ color: W2.muted }}>→</span>
            <span
              style={{
                color: W2.good,
                opacity: fade(t, s.from + 0.9, 0.3),
              }}
            >
              {s.result}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const ReadOut: React.FC = () => (
  <Beat from={1212.5} to={1232.8}>
    <At x={70} y={125}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1120}
        size={32}
        cells={[
          {
            lines: [
              { code: "x = [8, 9, 4, 3, 1]", hl: [[1212.8, 1217.2]] },
              { code: "print(x[0])", hl: [[1217.3, 1219.5]] },
              { code: "print(x[1:4])", hl: [[1219.6, 1222.2]] },
              { code: "print(x[:3])", hl: [[1222.3, 1225.0]] },
              { code: "print(x[2:])", hl: [[1225.1, 1228.0]] },
              { code: "y = x[1:4]", hl: [[1228.1, 1230.9]] },
              { code: "print(y)", hl: [[1231.0, 1232.8]] },
            ],
            run: 1211.0,
            pointer: false,
            count: 1,
            out: [
              { at: 1218.7, text: "8" },
              { at: 1221.6, text: "[9, 4, 3]" },
              { at: 1224.2, text: "[8, 9, 4]" },
              { at: 1227.1, text: "[4, 3, 1]" },
              { at: 1231.6, text: "[9, 4, 3]" },
            ],
          },
        ]}
      />
    </At>

    <Heading at={1212.7} color={W2.py} size={44}>
      אינדקסים וחיתוך
    </Heading>
    <At x={1250} y={250}>
      <Cells
        items={LIST}
        at={1213.0}
        itemAt={[1213.4, 1214.2, 1215.2, 1215.8, 1216.5]}
        size={84}
        color={W2.py}
        label="x ="
        indexFrom={0}
        indexAt={1213.0}
        marks={[
          { from: 1217.3, to: 1219.5, idx: [0] },
          { from: 1219.6, to: 1222.2, idx: [1, 2, 3] },
          { from: 1222.3, to: 1225.0, idx: [0, 1, 2] },
          { from: 1225.1, to: 1228.0, idx: [2, 3, 4] },
          { from: 1228.1, to: 1232.8, idx: [1, 2, 3], color: W2.teal },
        ]}
      />
    </At>
    <At x={1250} y={470}>
      <Now />
    </At>
    <At x={1250} y={690}>
      <Cells
        items={["9", "4", "3"]}
        at={1229.6}
        size={84}
        color={W2.teal}
        label="y ="
      />
    </At>
  </Beat>
);
