import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { Arrow, At, Cells, Chip, Heading, Note, Term } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, glide, pop, pulse, ramp, useT, window01 } from "../time";

/** 15. Lists and methods (18:13 - 19:33) */
export const Ch15: React.FC = () => (
  <>
    <MakeAList />
    <PrintAndLen />
    <MixedAndNested />
    <Count />
    <ReadOut />
  </>
);

/* ------------------------------------------------------------------ */
/* Shared local parts                                                   */
/* ------------------------------------------------------------------ */

/** One piece of a big line of code: appears at `at`, flashes at `glow`. */
type Piece = { s: string; at?: number; glow?: number; color?: string };

const BigCode: React.FC<{ pieces: Piece[]; size: number }> = ({ pieces, size }) => {
  const t = useT();
  return (
    <div
      dir="ltr"
      style={{
        fontFamily: MONO,
        fontSize: size,
        fontWeight: 700,
        whiteSpace: "pre",
        display: "flex",
        alignItems: "baseline",
        justifyContent: "center",
      }}
    >
      {pieces.map((p, i) => {
        const shown = p.at === undefined ? 1 : ramp(t, p.at, p.at + 0.2);
        const g = p.glow === undefined ? 0 : pulse(t, p.glow, 1.1);
        return (
          <span
            key={i}
            style={{
              color: p.color ?? W2.text,
              opacity: shown,
              display: "inline-block",
              transform: `scale(${(p.at === undefined ? 1 : 0.6 + 0.4 * pop(t, p.at, 0.4)) * (1 + g * 0.3)})`,
              textShadow: g > 0 ? `0 0 ${g * 30}px ${p.color ?? W2.text}` : undefined,
            }}
          >
            {p.s}
          </span>
        );
      })}
    </div>
  );
};

/** `code → result`, the result popping in at its cue. */
const ResultRow: React.FC<{
  code: string;
  out: string;
  at: number;
  outAt: number;
  size?: number;
  codeW?: number;
  color?: string;
}> = ({ code, out, at, outAt, size = 40, codeW, color = W2.good }) => {
  const t = useT();
  return (
    <Appear at={at} dy={12}>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: size * 0.6,
          fontFamily: MONO,
          fontSize: size,
          fontWeight: 600,
          whiteSpace: "pre",
        }}
      >
        <span style={{ width: codeW }}>{code}</span>
        <span style={{ color: W2.muted }}>→</span>
        <span
          style={{
            color,
            fontWeight: 800,
            opacity: ramp(t, outAt, outAt + 0.2),
            transform: `scale(${pop(t, outAt, 0.4)})`,
            transformOrigin: "left center",
            display: "inline-block",
          }}
        >
          {out}
        </span>
      </div>
    </Appear>
  );
};

const Console: React.FC<{ at: number; children: React.ReactNode; pad?: number }> = ({
  at,
  children,
  pad = 30,
}) => (
  <Appear at={at}>
    <div
      style={{
        background: "#141b2e",
        border: `1.5px solid ${W2.line}`,
        borderRadius: 22,
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
        padding: `${pad}px ${pad * 1.3}px`,
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {children}
    </div>
  </Appear>
);

/* ------------------------------------------------------------------ */
/* x = [8, 9, 4, 3], then x.append(1)                                   */
/* ------------------------------------------------------------------ */

const NUM_AT = [1106.1, 1107.2, 1107.9, 1108.6];

const AnatomyPart: React.FC<{
  code: string;
  label: string;
  showAt: number;
  labelAt: number;
  color: string;
  low?: boolean;
  /** Anchor the label to the part's right edge instead of centring it. */
  end?: boolean;
}> = ({ code, label, showAt, labelAt, color, low, end }) => {
  const t = useT();
  const k = fade(t, labelAt, 0.35);
  const lit = pulse(t, labelAt, 1.2);
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 92,
          fontWeight: 700,
          lineHeight: 1.15,
          color: k > 0 ? color : W2.text,
          opacity: ramp(t, showAt, showAt + 0.2),
          textShadow: lit > 0 ? `0 0 ${lit * 30}px ${color}` : undefined,
          whiteSpace: "pre",
        }}
      >
        {code}
      </span>
      <span style={{ height: 6, alignSelf: "stretch", borderRadius: 3, background: color, opacity: k, margin: "0 5px" }} />
      <div
        style={{
          position: "absolute",
          top: "100%",
          left: end ? undefined : "50%",
          right: end ? 0 : undefined,
          transform: end ? undefined : "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: end ? "flex-end" : "center",
          paddingRight: end ? 24 : 0,
          opacity: k,
        }}
      >
        <span style={{ width: 4, height: low ? 88 : 22, background: color, opacity: 0.7 }} />
        <span
          style={{
            direction: "rtl",
            whiteSpace: "nowrap",
            fontSize: 32,
            fontWeight: 700,
            color,
            marginTop: 6,
            marginRight: end ? -24 : 0,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

const MakeAList: React.FC = () => (
  <Beat from={1097.2} to={1121.6}>
    <At x={80} r={80} y={116} style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <Term he="רשימה" en="List" at={1097.5} size={46} color={W2.py} />
      <Appear at={1099.4} dx={30} dy={0}>
        <span style={{ fontSize: 40, fontWeight: 500 }}>אוסף מסודר של ערכים</span>
      </Appear>
    </At>

    <At x={0} w={1920} y={225}>
      <BigCode
        size={84}
        pieces={[
          { s: "x", at: 1101.9, color: W2.py },
          { s: " = ", at: 1101.9, color: W2.muted },
          { s: "[", at: 1103.2, glow: 1103.3, color: W2.accent },
          { s: "8", at: NUM_AT[0] },
          { s: ", ", at: 1104.0, glow: 1104.1, color: W2.accent },
          { s: "9", at: NUM_AT[1] },
          { s: ", ", at: 1104.0, glow: 1104.1, color: W2.accent },
          { s: "4", at: NUM_AT[2] },
          { s: ", ", at: 1104.0, glow: 1104.1, color: W2.accent },
          { s: "3", at: NUM_AT[3] },
          { s: "]", at: 1103.2, glow: 1103.3, color: W2.accent },
        ]}
      />
    </At>
    <At x={0} w={1920} y={340} center style={{ gap: 40, direction: "rtl" }}>
      <Appear at={1102.9} scale>
        <Chip color={W2.accent} size={30}>סוגריים מרובעים</Chip>
      </Appear>
      <Appear at={1103.9} scale>
        <Chip color={W2.accent} size={30}>פסיקים בין הערכים</Chip>
      </Appear>
    </At>

    <At x={0} w={1920} y={425} center>
      <Cells
        items={["8", "9", "4", "3", "1"]}
        at={1106.0}
        itemAt={[NUM_AT[0] + 0.15, NUM_AT[1] + 0.15, NUM_AT[2] + 0.15, NUM_AT[3] + 0.15, 1112.9]}
        size={104}
        color={W2.py}
        label="x"
        marks={[{ from: 1112.9, to: 1116.4, idx: [4], color: W2.good }]}
      />
    </At>

    {/* append: the method and its anatomy */}
    <At x={110} y={585} w={820}>
      <Appear at={1109.3}>
        <div style={{ fontSize: 34, color: W2.muted, marginBottom: 12 }}>
          להוסיף <C>1</C> לסוף הרשימה:
        </div>
      </Appear>
      <div dir="ltr" style={{ display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        <AnatomyPart code="x" label="שם הרשימה" showAt={1111.6} labelAt={1117.4} color={W2.py} end />
        <AnatomyPart code="." label="נקודה" showAt={1111.6} labelAt={1118.4} color={W2.pink} low />
        <AnatomyPart code="append" label="שם המתודה" showAt={1112.6} labelAt={1119.2} color={W2.teal} />
        <AnatomyPart code="(1)" label="הערך בסוגריים" showAt={1112.8} labelAt={1120.5} color={W2.good} low />
      </div>
    </At>

    <At x={1040} y={610} w={800} style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "flex-start" }}>
      <Term he="מתודה" en="Method" at={1113.7} size={46} color={W2.teal} />
      <Note at={1114.5} tone="info" icon="tag" size={38} width={800}>
        פעולה ששייכת <b>לאובייקט מסוים</b>
      </Note>
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ */
/* print(x), len(x), function versus method                             */
/* ------------------------------------------------------------------ */

const Contrast: React.FC<{
  x: number;
  at: number;
  title: string;
  en: string;
  color: string;
  pieces: Piece[];
  caption: React.ReactNode;
  captionAt: number;
}> = ({ x, at, title, en, color, pieces, caption, captionAt }) => (
  <At x={x} y={610} w={860}>
    <Appear at={at}>
      <div
        style={{
          height: 330,
          boxSizing: "border-box",
          background: W2.surface,
          border: `2.5px solid ${color}`,
          borderRadius: 26,
          padding: "22px 30px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 18px 50px rgba(0,0,0,0.32)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontSize: 40, fontWeight: 700, color }}>{title}</span>
          <span dir="ltr" style={{ fontFamily: MONO, fontSize: 28, color: W2.muted }}>
            {en}
          </span>
        </div>
        <BigCode pieces={pieces} size={74} />
        <Appear at={captionAt} dy={10}>
          <div style={{ fontSize: 34, fontWeight: 500, textAlign: "center" }}>{caption}</div>
        </Appear>
      </div>
    </Appear>
  </At>
);

const PrintAndLen: React.FC = () => {
  const t = useT();
  // The list and the console sit mid-frame until the two cards need the room.
  const drop = glide(t, 1126.1, 1126.9, 190, 0);
  return (
  <Beat from={1121.6} to={1132.5}>
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${drop}px)` }}>
    <At x={0} w={1920} y={130} center>
      <Cells
        items={["8", "9", "4", "3", "1"]}
        at={1121.0}
        stagger={0}
        size={92}
        color={W2.py}
        label="x"
        marks={[
          { from: 1123.3, to: 1124.9, idx: [4], color: W2.good },
          { from: 1127.5, to: 1129.3, idx: [0, 1, 2, 3, 4], color: W2.accent },
        ]}
      />
    </At>

    <At x={80} y={290} w={900}>
      <Console at={1121.7}>
        <ResultRow code="print(x)" out="[8, 9, 4, 3, 1]" at={1121.9} outAt={1123.0} size={44} codeW={240} />
        <ResultRow code="len(x)" out="5" at={1126.6} outAt={1127.8} size={44} codeW={240} color={W2.accentSoft} />
      </Console>
    </At>
    <At x={1040} y={290} w={800} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <Note at={1123.5} tone="good" icon="check" size={36}>
        הערך <b>נוסף</b> לרשימה
      </Note>
      <Note at={1125.2} tone="tip" icon="hash" size={36}>
        הפונקציה <C>len</C> בודקת את <b>אורך</b> הרשימה
      </Note>
    </At>
    </div>

    <Contrast
      x={980}
      at={1128.3}
      title="מתודה"
      en="Method"
      color={W2.teal}
      pieces={[
        { s: "x", color: W2.py, glow: 1128.9 },
        { s: ".", color: W2.pink, glow: 1128.9 },
        { s: "append", color: W2.teal },
        { s: "(1)", color: W2.text },
      ]}
      caption="שייכת לאובייקט"
      captionAt={1128.8}
    />
    <Contrast
      x={80}
      at={1126.9}
      title="פונקציה"
      en="Function"
      color={W2.accent}
      pieces={[
        { s: "len", color: W2.accent },
        { s: "(", color: W2.text },
        { s: "x", color: W2.py, glow: 1130.6 },
        { s: ")", color: W2.text },
      ]}
      caption={
        <span>
          הרשימה עוברת לפונקציה <b>בתוך הסוגריים</b>
        </span>
      }
      captionAt={1129.6}
    />
  </Beat>
  );
};

/* ------------------------------------------------------------------ */
/* Mixed types and nested lists                                         */
/* ------------------------------------------------------------------ */

const MIXED: { v: string; type: string; color: string; typeAt: number }[] = [
  { v: "25", type: "int", color: W2.py, typeAt: 1135.8 },
  { v: '"Dana"', type: "str", color: W2.pink, typeAt: 1136.8 },
  { v: "True", type: "bool", color: W2.violet, typeAt: 1137.2 },
  { v: "[1, 2, 3]", type: "list", color: W2.teal, typeAt: 1137.7 },
];

const MixedCells: React.FC<{ at: number }> = ({ at }) => {
  const t = useT();
  return (
    <div dir="ltr" style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
      {MIXED.map((m, i) => {
        const a = at + i * 0.12;
        const typed = fade(t, m.typeAt, 0.3);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              opacity: ramp(t, a, a + 0.2),
              transform: `scale(${0.6 + 0.4 * pop(t, a, 0.4)})`,
            }}
          >
            <div
              style={{
                minWidth: 130,
                height: 110,
                boxSizing: "border-box",
                padding: "0 26px",
                borderRadius: 22,
                border: `3px solid ${typed > 0 ? m.color : W2.muted}`,
                background: `${typed > 0 ? m.color : W2.muted}22`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 46,
                fontWeight: 700,
                whiteSpace: "pre",
              }}
            >
              {m.v}
            </div>
            <div style={{ opacity: typed, transform: `scale(${0.7 + 0.3 * pop(t, m.typeAt, 0.4)})` }}>
              <Chip color={m.color} mono solid size={32}>
                {m.type}
              </Chip>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const MixedAndNested: React.FC = () => (
  <Beat from={1132.5} to={1141.8}>
    <Heading at={1132.6} color={W2.py}>
      רשימה יכולה להכיל סוגים שונים
    </Heading>
    <At x={0} w={1920} y={222} center>
      <Appear at={1133.2}>
        <CodeCard size={38} lines={[{ code: 'mixed = [25, "Dana", True, [1, 2, 3]]' }]} />
      </Appear>
    </At>
    <At x={0} w={1920} y={355} center>
      <MixedCells at={1133.6} />
    </At>

    {/* Nested lists */}
    <At x={1360} y={640} w={480} style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
      <Term he="רשימות מקוננות" at={1138.2} size={40} color={W2.teal} />
      <Note at={1140.5} tone="info" icon="table" size={34} width={480}>
        מבנה דמוי <b>מטריצה</b>
      </Note>
    </At>
    <At x={90} y={690}>
      <Appear at={1138.3}>
        <CodeCard size={38} lines={[{ code: "[[1, 2, 3], [4, 5, 6]]" }]} />
      </Appear>
    </At>
    <Arrow from={[720, 733]} to={[850, 733]} at={1139.5} color={W2.teal} width={6} />
    <At x={880} y={625} style={{ display: "flex", flexDirection: "column", gap: 12, direction: "ltr" }}>
      <Cells items={["1", "2", "3"]} at={1139.9} stagger={0.08} size={96} color={W2.teal} />
      <Cells items={["4", "5", "6"]} at={1140.3} stagger={0.08} size={96} color={W2.teal} />
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ */
/* count                                                                */
/* ------------------------------------------------------------------ */

const Count: React.FC = () => {
  const t = useT();
  return (
    <Beat from={1141.8} to={1146.4}>
      <Heading at={1143.1} color={W2.py}>
        כמה פעמים ערך מסוים מופיע?
      </Heading>
      <At x={0} w={1920} y={265} center>
        <Appear at={1141.9}>
          <CodeCard size={42} lines={[{ code: "numbers = [4, 2, 4, 8, 4]" }]} />
        </Appear>
      </At>
      <At x={0} w={1920} y={445} center>
        <Cells
          items={["4", "2", "4", "8", "4"]}
          at={1142.1}
          stagger={0.06}
          size={150}
          color={W2.py}
          marks={[
            { from: 1143.7, to: 1147, idx: [0], color: W2.good },
            { from: 1144.2, to: 1147, idx: [2], color: W2.good },
            { from: 1144.7, to: 1147, idx: [4], color: W2.good },
          ]}
        />
      </At>
      <At x={0} w={1920} y={730} center>
        <div
          style={{
            background: "#141b2e",
            border: `1.5px solid ${W2.line}`,
            borderRadius: 24,
            padding: "26px 50px",
            opacity: fade(t, 1142.5, 0.4),
            boxShadow: `0 0 ${window01(t, 1145.3, 1146.4, 0.3) * 40}px ${W2.good}88`,
          }}
        >
          <ResultRow code="numbers.count(4)" out="3" at={1142.6} outAt={1145.3} size={66} />
        </div>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ */
/* Read-out                                                             */
/* ------------------------------------------------------------------ */

const ReadOut: React.FC = () => (
  <Beat from={1146.4} to={1173.2}>
    <At x={70} y={135}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1090}
        size={31}
        cells={[
          {
            lines: [
              { code: "x = [8, 9, 4, 3]", hl: [[1146.6, 1150.0]] },
              { code: "x.append(1)", hl: [[1150.1, 1153.0]] },
              { code: "print(x)", hl: [[1153.2, 1155.0]] },
              { code: "print(len(x))", hl: [[1155.2, 1157.4]] },
            ],
            run: 0,
            pointer: false,
            count: 1,
            out: [{ at: 0, text: "[8, 9, 4, 3, 1]\n5" }],
          },
          {
            lines: [
              { code: 'mixed = [25, "Dana", True, [1, 2, 3]]', hl: [[1157.6, 1163.0]] },
              { code: "print(mixed)", hl: [[1163.2, 1164.7]] },
            ],
            run: 0,
            pointer: false,
            count: 2,
            out: [{ at: 0, text: "[25, 'Dana', True, [1, 2, 3]]" }],
          },
          {
            lines: [
              { code: "numbers = [4, 2, 4, 8, 4]", hl: [[1164.9, 1169.5]] },
              { code: "print(numbers.count(4))", hl: [[1169.7, 1173.0]] },
            ],
            run: 0,
            pointer: false,
            count: 3,
            out: [{ at: 0, text: "3" }],
          },
        ]}
      />
    </At>

    <At x={1215} y={215} w={640} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26, direction: "ltr" }}>
      <Cells
        items={["8", "9", "4", "3", "1"]}
        at={1147.0}
        itemAt={[1147.5, 1148.5, 1149.3, 1149.9, 1152.5]}
        size={84}
        color={W2.py}
        label="x"
        marks={[
          { from: 1152.5, to: 1153.4, idx: [4], color: W2.good },
          { from: 1155.6, to: 1157.5, idx: [0, 1, 2, 3, 4], color: W2.accent },
        ]}
      />
      <Appear at={1156.5} scale>
        <Chip color={W2.accent} mono size={36}>len(x) → 5</Chip>
      </Appear>
    </At>
    <At x={1215} y={570} w={640} style={{ direction: "ltr" }}>
      <Cells
        items={["25", '"Dana"', "True", "[1, 2, 3]"]}
        at={1157.8}
        itemAt={[1158.6, 1160.0, 1160.8, 1161.6]}
        size={66}
        color={W2.teal}
        label="mixed"
      />
    </At>
    <At x={1215} y={765} w={640} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26, direction: "ltr" }}>
      <Cells
        items={["4", "2", "4", "8", "4"]}
        at={1165.0}
        itemAt={[1166.3, 1167.0, 1168.0, 1168.5, 1168.9]}
        size={78}
        color={W2.py}
        label="numbers"
        marks={[{ from: 1171.0, to: 1174, idx: [0, 2, 4], color: W2.good }]}
      />
      <Appear at={1172.1} scale>
        <Chip color={W2.good} mono size={36}>count(4) → 3</Chip>
      </Appear>
    </At>
  </Beat>
);
