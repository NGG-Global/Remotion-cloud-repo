import React from "react";
import { HE, MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import {
  Arrow,
  At,
  Chip,
  DataTable,
  FileCard,
  Heading,
  Note,
  Panel,
  Rows,
  Term,
  Travel,
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, clamp01, fade, ramp, useT } from "../time";

/** 11. Saving a data frame in R (13:41 - 15:08) */
export const Ch11: React.FC = () => (
  <>
    <RData />
    <Csv />
    <Download />
    <ReadOut />
  </>
);

const XS = ["1", "2", "3", "4", "5"];
const YS = ["a", "b", "a", "b", "c"];
const DF_COLS = [
  { name: "x", values: XS, color: W2.r },
  { name: "y", values: YS, color: W2.pink },
];

/* ---------- B1: RData ---------- */

const RData: React.FC = () => (
  <Beat from={824.8} to={838.6}>
    <Heading at={824.8} color={W2.r}>
      RData: הפורמט הייעודי של R
    </Heading>
    <At x={760} y={226} w={1080}>
      <Note at={826.4} tone="info" icon="package" size={32}>
        שומר אובייקטים של R, עם <b>המבנה והמאפיינים</b> שלהם
      </Note>
    </At>

    {/* The object in memory */}
    <At x={1300} y={352} w={400} center>
      <Appear at={825.0}>
        <Chip color={W2.violet} size={30}>
          <Icon name="ram" size={32} color={W2.violet} />
          <span dir="ltr" style={{ fontFamily: MONO }}>
            df
          </span>
          בזיכרון
        </Chip>
      </Appear>
    </At>
    <At x={1300} y={420} w={400} center>
      <DataTable at={824.9} size={30} cellW={130} index={XS} cols={DF_COLS} />
    </At>

    {/* The file */}
    <At x={250} y={420} w={400} center>
      <FileCard name="df.rdata" at={834.4} color={W2.r} size={210} note="קובץ" />
    </At>

    <Arrow from={[1290, 500]} to={[640, 500]} at={832.0} color={W2.r} width={6} />
    <At x={640} y={420} w={650} center>
      <Appear at={832.0} scale>
        <Chip color={W2.r} solid mono size={32}>
          save()
        </Chip>
      </Appear>
    </At>
    <Arrow from={[640, 640]} to={[1290, 640]} at={837.0} color={W2.good} width={6} />
    <At x={640} y={560} w={650} center>
      <Appear at={837.0} scale>
        <Chip color={W2.good} solid mono size={32}>
          load()
        </Chip>
      </Appear>
    </At>

    <At x={0} w={1920} y={810} center>
      <Appear at={831.4}>
        <CodeCard
          size={38}
          width={800}
          lines={[
            { code: 'save(df, file = "df.rdata")', at: 832.0, dur: 3.8 },
            { code: 'load("df.rdata")', at: 837.0, dur: 1.5 },
          ]}
        />
      </Appear>
    </At>
  </Beat>
);

/* ---------- B2: CSV ---------- */

type Seg = { text: string; color: string; label?: string; at?: number; tone?: string };

const WRITE: Seg[] = [
  { text: "write.csv", color: "#ffd98a" },
  { text: "(", color: "#9fb0d6" },
  { text: "df", color: "#e8ecf6", label: "הטבלה", at: 851.3, tone: W2.r },
  { text: ", ", color: "#9fb0d6" },
  { text: '"df.csv"', color: "#ffab91", label: "שם הקובץ", at: 852.1, tone: W2.pink },
  { text: ", ", color: "#9fb0d6" },
  {
    text: "row.names = FALSE",
    color: "#d6a8ff",
    label: "בלי עמודה של שמות השורות",
    at: 853.8,
    tone: W2.accent,
  },
  { text: ")", color: "#9fb0d6" },
];

/** A line of code that types itself in, with a caption under some of its parts. */
const Anatomy: React.FC<{ segs: Seg[]; from: number; to: number; size?: number }> = ({
  segs,
  from,
  to,
  size = 42,
}) => {
  const t = useT();
  const total = segs.reduce((n, s) => n + s.text.length, 0);
  const visible = Math.floor(ramp(t, from, to) * total + 0.001);
  let used = 0;
  return (
    <div
      style={{
        display: "inline-flex",
        direction: "ltr",
        background: "#141b2e",
        border: `1.5px solid ${W2.line}`,
        borderRadius: 22,
        padding: `${size * 0.6}px ${size * 0.9}px ${size * 2.1}px`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      }}
    >
      {segs.map((s, i) => {
        const n = clamp01((visible - used) / s.text.length) * s.text.length;
        used += s.text.length;
        const k = s.at === undefined ? 0 : fade(t, s.at, 0.4);
        return (
          <span
            key={i}
            style={{
              position: "relative",
              fontFamily: MONO,
              fontSize: size,
              fontWeight: 600,
              color: s.color,
              whiteSpace: "pre",
            }}
          >
            <span>{s.text.slice(0, Math.floor(n))}</span>
            <span style={{ visibility: "hidden" }}>{s.text.slice(Math.floor(n))}</span>
            {s.label ? (
              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "100%",
                  transform: `translateX(-50%) translateY(${(1 - k) * 10}px)`,
                  opacity: k,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  paddingTop: 6,
                }}
              >
                <span
                  style={{
                    width: `${s.text.length * size * 0.6}px`,
                    height: 5,
                    borderRadius: 3,
                    background: s.tone,
                  }}
                />
                <span
                  dir="rtl"
                  style={{
                    fontFamily: HE,
                    fontSize: 30,
                    fontWeight: 600,
                    color: s.tone,
                    whiteSpace: "nowrap",
                  }}
                >
                  {s.label}
                </span>
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
};

/** The text inside a file. `bad` marks a leading part of each line in red. */
const FileText: React.FC<{ lines: { bad?: string; rest: string }[]; size?: number }> = ({
  lines,
  size = 30,
}) => (
  <div
    dir="ltr"
    style={{
      fontFamily: MONO,
      fontSize: size,
      lineHeight: 1.5,
      fontWeight: 500,
      background: "#f6f8fc",
      color: W2.ink,
      borderRadius: 14,
      padding: `${size * 0.4}px ${size * 0.7}px`,
      textAlign: "left",
      whiteSpace: "pre",
    }}
  >
    {lines.map((l, i) => (
      <div key={i}>
        {l.bad ? (
          <span
            style={{
              background: "#fdd9d5",
              color: "#b3261e",
              fontWeight: 700,
              borderRadius: 5,
            }}
          >
            {l.bad}
          </span>
        ) : null}
        {l.rest}
      </div>
    ))}
  </div>
);

const CSV_LINES = ['"x","y"', '1,"a"', '2,"b"', '3,"a"', '4,"b"', '5,"c"'];
const CSV_DEFAULT = [
  { bad: '"",', rest: '"x","y"' },
  { bad: '"1",', rest: '1,"a"' },
  { bad: '"2",', rest: '2,"b"' },
  { bad: '"3",', rest: '3,"a"' },
  { bad: '"4",', rest: '4,"b"' },
  { bad: '"5",', rest: '5,"c"' },
];

const Csv: React.FC = () => (
  <Beat from={838.6} to={862.8}>
    <Heading at={838.8} color={W2.r}>
      לפתוח את הנתונים בתוכנות אחרות
    </Heading>
    <At x={760} y={222} w={1080} style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <Term he="CSV" at={843.0} size={44} color={W2.pink} />
      <Appear at={844.4}>
        <span style={{ fontSize: 34, fontWeight: 500 }}>
          קובץ טקסט שבו הערכים מופרדים בדרך כלל <b>בפסיקים</b>
        </span>
      </Appear>
    </At>

    <At x={0} w={1920} y={312} center>
      <Appear at={848.0}>
        <Anatomy segs={WRITE} from={848.6} to={852.4} />
      </Appear>
    </At>

    {/* What the file holds */}
    <At x={1290} y={520} w={550}>
      <Panel at={850.3} title="df.csv" icon="file" color={W2.pink} height={440} titleSize={30}>
        <FileText lines={CSV_LINES.map((rest) => ({ rest }))} />
      </Panel>
    </At>

    {/* Without row.names = FALSE */}
    <At x={690} y={520} w={550}>
      <Panel
        at={855.4}
        title="בלי row.names = FALSE"
        icon="warning"
        color={W2.bad}
        height={440}
        titleSize={30}
        dashed
      >
        <FileText lines={CSV_DEFAULT} />
      </Panel>
    </At>
    <At x={690} y={972} w={550} center>
      <Appear at={856.5}>
        <span style={{ fontSize: 30, color: W2.bad, fontWeight: 600 }}>
          נוספת עמודה של שמות השורות
        </span>
      </Appear>
    </At>

    {/* Reading it back */}
    <At x={80} y={520} w={560}>
      <Panel at={858.5} title="לקרוא את הקובץ בחזרה" icon="repeat" color={W2.good} height={440} titleSize={30}>
        <div dir="ltr" style={{ textAlign: "center", marginTop: 6, fontSize: 32 }}>
          <C color="#d8f5e2">{'df = read.csv("df.csv")'}</C>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
          <DataTable at={860.9} size={24} cellW={130} cols={DF_COLS} />
        </div>
      </Panel>
    </At>
  </Beat>
);

/* ---------- B3: downloading from Colab ---------- */

const Sheet: React.FC = () => {
  const rows = [["x", "y"], ...XS.map((x, i) => [x, YS[i]])];
  const cell: React.CSSProperties = {
    height: 38,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #d5dbe5",
    fontFamily: MONO,
    fontSize: 24,
    color: W2.ink,
    boxSizing: "border-box",
  };
  return (
    <div
      dir="ltr"
      style={{
        width: 470,
        borderRadius: 14,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 14px 40px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          background: "#1d6f42",
          color: "#fff",
          fontFamily: HE,
          fontSize: 24,
          fontWeight: 600,
          padding: "8px 18px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Icon name="table" size={28} color="#fff" />
        df.csv · Excel
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "56px 1fr 1fr 1fr" }}>
        {["", "A", "B", "C"].map((h) => (
          <div key={h} style={{ ...cell, background: "#eef1f6", color: "#6b7280", fontFamily: HE }}>
            {h}
          </div>
        ))}
        {rows.map((r, i) => (
          <React.Fragment key={i}>
            <div style={{ ...cell, background: "#eef1f6", color: "#6b7280", fontFamily: HE }}>
              {i + 1}
            </div>
            <div style={{ ...cell, fontWeight: i === 0 ? 800 : 500 }}>{r[0]}</div>
            <div style={{ ...cell, fontWeight: i === 0 ? 800 : 500 }}>{r[1]}</div>
            <div style={cell} />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const Download: React.FC = () => (
  <Beat from={862.8} to={885.5}>
    <At x={60} y={150}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        width={1180}
        height={640}
        size={36}
        files={{
          open: 866.0,
          items: [
            { name: "sample_data", dir: true },
            { name: "df.rdata" },
            { name: "df.csv", at: 870.3 },
          ],
          refresh: 869.8,
          menu: { on: "df.csv", at: 875.0, pick: 876.5, close: 877.1 },
        }}
        cells={[
          {
            lines: [{ code: 'save(df, file = "df.rdata")' }],
            count: 3,
            run: 800,
            pointer: false,
          },
          {
            lines: [
              { code: 'write.csv(df, "df.csv",' },
              { code: "          row.names = FALSE)" },
            ],
            count: 4,
            run: 800,
            pointer: false,
          },
        ]}
      />
    </At>

    <At x={1290} y={156} w={570}>
      <Appear at={863.0}>
        <span style={{ fontSize: 40, fontWeight: 700 }}>מורידים את הקובץ למחשב</span>
      </Appear>
    </At>
    <At x={1290} y={246} w={570}>
      <Rows
        size={32}
        gap={20}
        items={[
          { at: 864.3, icon: "folder", color: W2.r, text: "חלון הקבצים: אייקון התיקייה בסרגל הצד" },
          { at: 867.9, icon: "refresh", color: W2.teal, text: <span>הקובץ לא מופיע? <C>Refresh</C></span> },
          { at: 873.9, icon: "download", color: W2.accent, text: <span>שלוש הנקודות ← <C>Download</C></span> },
        ]}
      />
    </At>

    <Travel from={[820, 470]} to={[1575, 640]} start={876.7} end={878.0} hold={878.3}>
      <Chip color={W2.pink} solid mono size={30}>
        <Icon name="file" size={32} color={W2.ink} /> df.csv
      </Chip>
    </Travel>

    <At x={1290} y={580} w={570}>
      <Panel
        at={877.5}
        title={
          <span>
            תיקיית ההורדות של Windows
          </span>
        }
        icon="download"
        color={W2.good}
        height={440}
        titleSize={30}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Appear at={880.2} scale>
            <Sheet />
          </Appear>
        </div>
      </Panel>
    </At>

    <At x={60} y={850} w={1180} center>
      <Note at={881.5} tone="good" icon="share" size={34}>
        אובייקט <b>בזיכרון</b> הפך ל<b>קובץ</b> שאפשר לשתף
      </Note>
    </At>
  </Beat>
);

/* ---------- B4: read-out ---------- */

const ReadOut: React.FC = () => (
  <Beat from={885.5} to={908.3}>
    <At x={60} y={170}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        width={1180}
        size={36}
        cells={[
          {
            lines: [{ code: 'save(df, file = "df.rdata")', hl: [[885.7, 890.6]] }],
            run: 889.8,
            count: 1,
          },
          {
            lines: [{ code: 'load("df.rdata")', hl: [[890.9, 894.1]] }],
            run: 893.4,
            count: 2,
          },
          {
            lines: [
              { code: 'write.csv(df, "df.csv", row.names = FALSE)', hl: [[894.4, 902.4]] },
            ],
            run: 901.8,
            count: 3,
          },
          {
            lines: [{ code: 'df = read.csv("df.csv")', hl: [[902.7, 908.2]] }],
            run: 907.3,
            count: 4,
          },
        ]}
      />
    </At>

    <At x={1290} y={176} w={570}>
      <Appear at={885.6}>
        <span style={{ fontSize: 40, fontWeight: 700 }}>להדגמה: שמירה וטעינה</span>
      </Appear>
    </At>
    <At x={1290} y={290} w={570} style={{ display: "flex", justifyContent: "space-around", direction: "ltr" }}>
      <FileCard name="df.rdata" at={890.1} color={W2.r} size={170} note="אובייקט של R" />
      <FileCard name="df.csv" at={902.1} color={W2.pink} size={170} note="טקסט מופרד בפסיקים" />
    </At>
    <At x={1290} y={640} w={570} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Note at={893.7} tone="good" size={32} icon="repeat">
        <C>load()</C> טוען את האובייקט מחדש
      </Note>
      <Note at={907.6} tone="good" size={32} icon="table">
        <C>read.csv()</C> קורא את הקובץ בחזרה לטבלה
      </Note>
    </At>
  </Beat>
);
