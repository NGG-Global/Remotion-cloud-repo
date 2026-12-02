import React from "react";
import { MONO } from "../fonts";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import { Arrow, At, Badge, Cells, Chip, DataTable, Heading, Note } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, pulse, useT } from "../time";

/** 19. Creating a DataFrame in Python (22:27 - 23:28) */
export const Ch19: React.FC = () => (
  <>
    <DictOfLists />
    <MakeFrame />
    <ReadOut />
  </>
);

const NAMES = ['"Dana"', '"Noa"', '"Amir"'];
const AGES = ["28", "24", "31"];

/** One entry of the dictionary: a key and the list it points to. */
const ListRow: React.FC<{
  k: string;
  items: string[];
  at: number;
  itemsAt: number;
  color: string;
  /** Second the key flashes, as it becomes a column name. */
  flashAt: number;
}> = ({ k, items, at, itemsAt, color, flashAt }) => {
  const t = useT();
  const f = pulse(t, flashAt, 1.0);
  const bracket: React.CSSProperties = {
    fontFamily: MONO,
    fontSize: 60,
    fontWeight: 500,
    color: W2.muted,
    opacity: fade(t, itemsAt - 0.2, 0.3),
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, direction: "ltr", height: 112 }}>
      <Appear at={at} scale>
        <div
          style={{
            width: 220,
            height: 96,
            boxSizing: "border-box",
            borderRadius: 16,
            border: `3px solid ${color}`,
            background: `${color}22`,
            boxShadow: `0 0 ${f * 40}px ${color}`,
            color,
            fontFamily: MONO,
            fontSize: 42,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {k}
        </div>
      </Appear>
      <span style={{ ...bracket, fontSize: 44, opacity: fade(t, at + 0.2, 0.3) }}>:</span>
      <span style={bracket}>[</span>
      <Cells items={items} at={itemsAt} stagger={0.3} size={96} color={color} />
      <span style={bracket}>]</span>
    </div>
  );
};

/** A two-column table whose headers and values arrive separately. */
const KeyTable: React.FC<{
  cols: { name: string; values: string[]; color: string; headAt: number; valAt: number }[];
  at: number;
}> = ({ cols, at }) => {
  const t = useT();
  const w = 290;
  const h = 72;
  return (
    <div
      style={{
        display: "inline-flex",
        direction: "ltr",
        opacity: fade(t, at, 0.4),
        border: `2.5px solid ${W2.line}`,
        borderRadius: 20,
        overflow: "hidden",
        background: W2.surface,
        boxShadow: "0 18px 50px rgba(0,0,0,0.32)",
      }}
    >
      {cols.map((col, c) => {
        const hk = fade(t, col.headAt, 0.4);
        return (
          <div key={c} style={{ width: w, borderLeft: c > 0 ? `1.5px solid ${W2.line}` : undefined }}>
            <div
              style={{
                height: h,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 40,
                fontWeight: 800,
                color: W2.ink,
                background: col.color,
                opacity: hk,
                transform: `scale(${0.9 + 0.1 * pop(t, col.headAt, 0.45)})`,
              }}
            >
              {col.name}
            </div>
            {col.values.map((v, r) => {
              const a = col.valAt + r * 0.22;
              return (
                <div
                  key={r}
                  style={{
                    height: h,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: MONO,
                    fontSize: 40,
                    fontWeight: 600,
                    borderTop: `1.5px solid ${W2.line}`,
                    background: `${col.color}14`,
                  }}
                >
                  <span
                    style={{
                      opacity: fade(t, a, 0.3),
                      transform: `translateY(${(1 - fade(t, a, 0.3)) * 16}px)`,
                    }}
                  >
                    {v}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

const DictOfLists: React.FC = () => {
  const mono: React.CSSProperties = {
    fontFamily: MONO,
    fontSize: 42,
    fontWeight: 700,
    direction: "ltr",
    textAlign: "left",
    whiteSpace: "pre",
  };
  return (
    <Beat from={1351.1} to={1367.6}>
      <Heading at={1351.3} color={W2.py}>
        רשימות ומילון יוצרים טבלה
      </Heading>

      <At x={80} y={290} style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start", direction: "ltr" }}>
        <Appear at={1354.9}>
          <div style={mono}>
            data = <span style={{ color: W2.muted }}>{"{"}</span>
          </div>
        </Appear>
        <div style={{ paddingLeft: 50 }}>
          <ListRow k={'"name"'} items={NAMES} at={1356.2} itemsAt={1357.6} color={W2.py} flashAt={1363.4} />
        </div>
        <div style={{ paddingLeft: 50 }}>
          <ListRow k={'"age"'} items={AGES} at={1360.0} itemsAt={1361.3} color={W2.teal} flashAt={1363.8} />
        </div>
        <Appear at={1362.5}>
          <div style={{ ...mono, color: W2.muted }}>{"}"}</div>
        </Appear>
      </At>

      <Arrow from={[1085, 492]} to={[1165, 492]} at={1363.1} color={W2.py} width={7} />

      <At x={1200} y={346}>
        <KeyTable
          at={1363.1}
          cols={[
            { name: "name", values: ["Dana", "Noa", "Amir"], color: W2.py, headAt: 1363.6, valAt: 1365.6 },
            { name: "age", values: AGES, color: W2.teal, headAt: 1364.0, valAt: 1365.9 },
          ]}
        />
      </At>

      <At
        x={0}
        w={1920}
        y={745}
        style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 44 }}
      >
        <Badge icon="list" label="רשימות" at={1352.0} out={1362.5} size={112} color={W2.teal} />
        <Appear at={1352.5} out={1362.5} dy={0} style={{ fontSize: 76, fontWeight: 300, color: W2.muted, lineHeight: "112px" }}>
          +
        </Appear>
        <Badge icon="book" label="מילון" at={1352.7} out={1362.5} size={112} color={W2.py} />
        <Appear at={1353.2} out={1362.5} dy={0} style={{ fontSize: 76, fontWeight: 300, color: W2.muted, lineHeight: "112px" }}>
          =
        </Appear>
        <Badge icon="table" label="טבלה" at={1353.6} out={1362.5} size={112} color={W2.accent} />
      </At>

      <At
        x={0}
        w={1920}
        y={770}
        style={{ display: "flex", justifyContent: "center", gap: 40 }}
      >
        <Note at={1363.3} tone="py" icon="tag" size={36}>
          כל מפתח ← <b>שם עמודה</b>
        </Note>
        <Note at={1365.5} tone="good" icon="list" size={36}>
          כל רשימה ← <b>ערכי העמודה</b>
        </Note>
      </At>
    </Beat>
  );
};

type Seg = { t: string; g?: "cap" | "arg" | "df" };
const SEGS: Seg[] = [
  { t: "df", g: "df" },
  { t: " = pd." },
  { t: "D", g: "cap" },
  { t: "ata" },
  { t: "F", g: "cap" },
  { t: "rame(" },
  { t: "data", g: "arg" },
  { t: ")" },
];
const GROUPS = {
  cap: { color: W2.py, from: 1369.3, lit: [1369.3, 1372.2], he: "D ו-F באותיות גדולות" },
  arg: { color: W2.teal, from: 1372.6, lit: [1372.6, 1374.2], he: "המילון בסוגריים" },
  df: { color: W2.good, from: 1374.6, lit: [1374.6, 1376.8], he: "התוצאה נשמרת בשם df" },
} as const;

const Anatomy: React.FC = () => {
  const t = useT();
  return (
    <div
      dir="ltr"
      style={{
        display: "inline-block",
        fontFamily: MONO,
        fontSize: 54,
        fontWeight: 600,
        whiteSpace: "pre",
        color: "#e8ecf6",
        background: "#141b2e",
        border: `1.5px solid ${W2.line}`,
        borderRadius: 22,
        padding: "22px 44px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      }}
    >
      {SEGS.map((s, i) => {
        const g = s.g ? GROUPS[s.g] : null;
        const on = g ? fade(t, g.from, 0.3) : 0;
        const lit = g ? Math.min(fade(t, g.lit[0], 0.25), 1 - fade(t, g.lit[1], 0.3)) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: g && on > 0.5 ? g.color : "#e8ecf6",
              fontWeight: g && on > 0.5 ? 800 : 600,
              transform: `scale(${1 + lit * 0.28})`,
              textShadow: g && lit > 0 ? `0 0 ${lit * 26}px ${g.color}` : undefined,
            }}
          >
            {s.t}
          </span>
        );
      })}
    </div>
  );
};

const MakeFrame: React.FC = () => {
  const t = useT();
  const idx = Math.min(fade(t, 1384.3, 0.3), 1 - fade(t, 1386.4, 0.3));
  return (
    <Beat from={1367.6} to={1393.2}>
      <Heading at={1367.7} color={W2.py}>
        מהמילון לטבלה
      </Heading>

      <At x={60} y={215}>
        <Appear at={1368.0}>
          <Anatomy />
        </Appear>
      </At>
      <At
        x={60}
        y={352}
        w={1500}
        style={{ display: "flex", gap: 18, direction: "ltr" }}
      >
        {(["cap", "arg", "df"] as const).map((key) => {
          const g = GROUPS[key];
          return (
            <Appear key={key} at={g.from + 0.2} scale>
              <div
                style={{
                  direction: "rtl",
                  border: `2px solid ${g.color}`,
                  background: `${g.color}22`,
                  borderRadius: 16,
                  padding: "7px 20px",
                  fontSize: 30,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {g.he}
              </div>
            </Appear>
          );
        })}
      </At>

      <At x={60} y={450}>
        <Appear at={1376.6}>
          <Notebook
            lang="py"
            name="week2_python.ipynb"
            width={800}
            size={32}
            cells={[
              {
                lines: [
                  { code: "df = pd.DataFrame(data)" },
                  { code: "df", at: 1377.5, dur: 0.6 },
                ],
                run: 1379.4,
                count: 2,
              },
            ]}
          />
        </Appear>
      </At>

      <Arrow from={[878, 610]} to={[956, 610]} at={1379.8} color={W2.py} width={7} />

      <At x={980} y={470}>
        <div style={{ position: "relative" }}>
          <DataTable
            at={1380.0}
            size={40}
            cellW={220}
            index={["0", "1", "2"]}
            cols={[
              { name: "name", values: ["Dana", "Noa", "Amir"], color: W2.py },
              { name: "age", values: AGES, color: W2.teal },
            ]}
            rowHl={[
              { from: 1381.5, to: 1382.3, row: 0 },
              { from: 1382.3, to: 1383.1, row: 1 },
              { from: 1383.1, to: 1383.9, row: 2 },
            ]}
          />
          {idx > 0 ? (
            <div
              style={{
                position: "absolute",
                left: 2,
                top: 70,
                width: 68,
                height: 202,
                borderRadius: 12,
                border: `4px solid rgba(249,171,0,${idx})`,
                background: `rgba(249,171,0,${idx * 0.18})`,
              }}
            />
          ) : null}
        </div>
      </At>

      <At
        x={1520}
        y={500}
        w={340}
        style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}
      >
        <Appear at={1381.5} scale>
          <Chip color={W2.accent} size={30}>
            כל שורה = אדם אחד
          </Chip>
        </Appear>
        <Appear at={1384.3} scale>
          <Chip color={W2.accent} size={30}>
            אינדקס שמתחיל ב-0
          </Chip>
        </Appear>
      </At>

      <At x={60} y={800} w={1190} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Note at={1387.5} tone="warn" icon="warning" size={32}>
          שתי הרשימות צריכות להיות <b>באותו אורך</b>, אחרת נקבל שגיאה
        </Note>
        <Appear at={1389.9}>
          <div
            dir="ltr"
            style={{
              fontFamily: MONO,
              fontSize: 30,
              fontWeight: 600,
              color: "#ffb4ae",
              background: "rgba(248,113,113,0.14)",
              border: `2px solid ${W2.bad}`,
              borderRadius: 14,
              padding: "10px 24px",
              textAlign: "left",
              whiteSpace: "pre",
            }}
          >
            ValueError: All arrays must be of the same length
          </div>
        </Appear>
      </At>

      <At x={1300} y={822} w={560} style={{ display: "flex", justifyContent: "flex-start" }}>
        <Appear at={1391.5} scale>
          <Chip color={W2.violet} size={32}>
            <Icon name="ram" size={38} color={W2.violet} />
            הטבלה נמצאת כרגע בזיכרון
          </Chip>
        </Appear>
      </At>
    </Beat>
  );
};

const ReadOut: React.FC = () => (
  <Beat from={1393.2} to={1408.6}>
    <At x={70} y={125}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1080}
        size={34}
        cells={[
          {
            lines: [
              { code: "import pandas as pd", hl: [[1393.3, 1395.2]] },
              { code: "data = {", hl: [[1395.3, 1396.4]] },
              { code: '    "name": ["Dana", "Noa", "Amir"],', hl: [[1396.5, 1399.9]] },
              { code: '    "age": [28, 24, 31]', hl: [[1400.0, 1403.5]] },
              { code: "}", hl: [[1403.5, 1403.9]] },
              { code: "df = pd.DataFrame(data)", hl: [[1404.0, 1407.5]] },
              { code: "df", hl: [[1407.6, 1408.6]] },
            ],
            run: 1391.0,
            pointer: false,
            count: 1,
            out: [
              {
                at: 1392.0,
                table: {
                  cols: ["name", "age"],
                  index: ["0", "1", "2"],
                  rows: [
                    ["Dana", "28"],
                    ["Noa", "24"],
                    ["Amir", "31"],
                  ],
                },
              },
            ],
          },
        ]}
      />
    </At>

    <Heading at={1393.4} color={W2.py} size={44}>
      הקוד המלא והטבלה
    </Heading>
    <At x={1250} y={300}>
      <DataTable
        at={1393.5}
        size={38}
        cellW={220}
        index={["0", "1", "2"]}
        cols={[
          { name: "name", values: ["Dana", "Noa", "Amir"], color: W2.py },
          { name: "age", values: AGES, color: W2.teal },
        ]}
        colHl={[
          { from: 1396.5, to: 1399.9, col: 0 },
          { from: 1400.0, to: 1403.5, col: 1 },
        ]}
      />
    </At>
    <At x={1250} y={640} w={600} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <Note at={1396.6} tone="py" icon="tag" size={32}>
        מפתח ← שם עמודה
      </Note>
      <Note at={1400.2} tone="good" icon="list" size={32}>
        רשימה ← ערכי העמודה
      </Note>
    </At>
  </Beat>
);
