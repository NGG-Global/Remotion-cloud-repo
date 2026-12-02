import React from "react";
import { HE, MONO } from "../fonts";
import { C } from "../kit/Code";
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
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, useT } from "../time";

const LINE = 'df.to_csv("data.csv", index=False)';

/** 20. Saving as CSV (23:28 - 24:41) */
export const Ch20: React.FC = () => (
  <>
    <Method />
    <Download />
    <ReadOut />
  </>
);

/** The call, part by part, each lighting up with its Hebrew label. */
const Anatomy: React.FC = () => {
  const t = useT();
  const parts: { code: string; label?: string; at: number; color: string }[] = [
    { code: "df", label: "הטבלה", at: 1419.1, color: W2.teal },
    { code: ".to_csv", label: "המתודה", at: 1413.6, color: W2.py },
    { code: "(", at: 1413.6, color: W2.py },
    { code: '"data.csv"', label: "שם הקובץ", at: 1424.2, color: W2.pink },
    { code: ", ", at: 1427.1, color: W2.muted },
    { code: "index=False", label: "בלי עמודת אינדקס", at: 1427.3, color: W2.violet },
    { code: ")", at: 1413.6, color: W2.py },
  ];
  return (
    <div dir="ltr" style={{ display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      {parts.map((p, i) => {
        const k = fade(t, p.at, 0.4);
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 62,
                fontWeight: 700,
                whiteSpace: "pre",
                color: p.color,
                opacity: 0.3 + 0.7 * k,
                borderBottom: p.label ? `5px solid ${p.color}` : "5px solid transparent",
                borderBottomColor: p.label ? p.color : "transparent",
                paddingBottom: 8,
              }}
            >
              {p.code}
            </span>
            {p.label ? (
              <span
                dir="rtl"
                style={{
                  fontFamily: HE,
                  fontSize: 30,
                  fontWeight: 600,
                  color: p.color,
                  opacity: k,
                  transform: `translateY(${(1 - k) * 14}px)`,
                  whiteSpace: "nowrap",
                }}
              >
                {p.label}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** A CSV file's text. `extra` marks the first field of every line as unwanted. */
const CsvText: React.FC<{
  lines: string[];
  extra?: boolean;
  size?: number;
  hl?: [number, number][];
}> = ({ lines, extra, size = 36, hl }) => {
  const t = useT();
  return (
    <div dir="ltr" style={{ fontFamily: MONO, fontSize: size, lineHeight: 1.6, textAlign: "left" }}>
      {lines.map((line, i) => {
        const cut = extra ? line.indexOf(",") + 1 : 0;
        const w = hl ? hl[i] : undefined;
        const lit = w ? Math.min(fade(t, w[0], 0.25), 1 - fade(t, w[1], 0.25)) : 0;
        return (
          <div
            key={i}
            style={{
              borderRadius: 8,
              padding: "0 14px",
              margin: "0 -14px",
              background: lit > 0 ? `rgba(249,171,0,${0.28 * lit})` : undefined,
              boxShadow: lit > 0 ? `inset 5px 0 0 rgba(249,171,0,${lit})` : undefined,
              fontWeight: i === 0 ? 800 : 500,
            }}
          >
            {extra ? (
              <span style={{ color: W2.bad, background: `${W2.bad}2a`, borderRadius: 6 }}>
                {cut > 1 ? line.slice(0, cut) : " ,"}
              </span>
            ) : null}
            <span>{line.slice(cut)}</span>
          </div>
        );
      })}
    </div>
  );
};

const FileBox: React.FC<{
  at: number;
  out?: number;
  title: React.ReactNode;
  color: string;
  children: React.ReactNode;
  width?: number;
}> = ({ at, out, title, color, children, width = 430 }) => (
  <Appear at={at} out={out}>
    <div
      style={{
        width,
        background: "#141b2e",
        border: `2.5px solid ${color}`,
        borderRadius: 22,
        overflow: "hidden",
        boxShadow: "0 18px 50px rgba(0,0,0,0.32)",
      }}
    >
      <div
        style={{
          padding: "12px 22px",
          background: `${color}26`,
          color,
          fontSize: 28,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {title}
      </div>
      <div style={{ padding: "16px 30px 20px" }}>{children}</div>
    </div>
  </Appear>
);

const DF_COLS = [
  { name: "name", values: ["Dana", "Noa", "Amir"], color: W2.py },
  { name: "age", values: ["28", "24", "31"], color: W2.teal },
];

const Method: React.FC = () => (
  <Beat from={1412.6} to={1435.0}>
    <Heading at={1412.8} color={W2.py}>
      שומרים את הטבלה לקובץ CSV
    </Heading>
    <At x={60} w={1800} y={250}>
      <Appear at={1412.9}>
        <Anatomy />
      </Appear>
    </At>

    {/* The table, and the file it becomes */}
    <At x={1440} y={520}>
      <DataTable cols={DF_COLS} index={["0", "1", "2"]} at={1416.3} size={34} cellW={130} />
    </At>
    <At x={1440} y={470} w={330} center>
      <Appear at={1416.5}>
        <Chip mono color={W2.teal} size={28}>df</Chip>
      </Appear>
    </At>
    <Arrow from={[1420, 650]} to={[1300, 650]} at={1431.9} color={W2.py} width={7} />
    <At x={1120} y={540}>
      <FileCard name="data.csv" at={1432.6} color={W2.py} size={170} />
    </At>
    <At x={1050} y={820} w={760}>
      <Note at={1432.9} tone="py" icon="check" size={32}>
        גם אם לא מופיע פלט, <b>הקובץ נוצר</b>
      </Note>
    </At>

    {/* What index=False changes inside the file */}
    <At x={540} y={480}>
      <FileBox
        at={1427.4}
        color={W2.good}
        title={
          <>
            <Icon name="check" size={32} color={W2.good} />
            <span dir="ltr">index=False</span>
          </>
        }
      >
        <CsvText lines={["name,age", "Dana,28", "Noa,24", "Amir,31"]} />
      </FileBox>
    </At>
    <At x={60} y={480}>
      <FileBox
        at={1429.3}
        color={W2.bad}
        title={
          <>
            <Icon name="cross" size={32} color={W2.bad} />
            <span>בלי הפרמטר: עמודה נוספת</span>
          </>
        }
      >
        <CsvText extra lines={[",name,age", "0,Dana,28", "1,Noa,24", "2,Amir,31"]} />
      </FileBox>
    </At>
  </Beat>
);

/** A plain spreadsheet window, standing in for Excel. */
const Sheet: React.FC = () => {
  const rows = [
    ["name", "age"],
    ["Dana", "28"],
    ["Noa", "24"],
    ["Amir", "31"],
  ];
  const cell: React.CSSProperties = {
    width: 150,
    height: 44,
    border: "1px solid #cfd6e4",
    display: "flex",
    alignItems: "center",
    padding: "0 12px",
    boxSizing: "border-box",
    fontFamily: MONO,
    fontSize: 26,
    color: W2.ink,
    background: "#fff",
  };
  return (
    <div
      dir="ltr"
      style={{
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        background: "#fff",
      }}
    >
      <div
        style={{
          background: "#1e7145",
          color: "#fff",
          fontFamily: HE,
          fontSize: 24,
          fontWeight: 600,
          padding: "8px 18px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Icon name="table" size={28} color="#fff" /> data.csv — Excel
      </div>
      <div style={{ display: "flex" }}>
        <div style={{ ...cell, width: 44, background: "#eef1f6", padding: 0 }} />
        {["A", "B", "C"].map((c) => (
          <div key={c} style={{ ...cell, background: "#eef1f6", justifyContent: "center", color: "#5b6477" }}>
            {c}
          </div>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex" }}>
          <div style={{ ...cell, width: 44, background: "#eef1f6", padding: 0, justifyContent: "center", color: "#5b6477" }}>
            {i + 1}
          </div>
          {[r[0], r[1], ""].map((v, j) => (
            <div
              key={j}
              style={{
                ...cell,
                fontWeight: i === 0 ? 800 : 500,
                justifyContent: j === 1 && i > 0 ? "flex-end" : "flex-start",
              }}
            >
              {v}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

const Download: React.FC = () => (
  <Beat from={1435.0} to={1462.2}>
    <At x={60} y={120}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1800}
        height={480}
        size={40}
        files={{
          open: 1445.2,
          items: [
            { name: "sample_data", dir: true },
            { name: "data.csv", at: 1447.9 },
          ],
          refresh: 1447.2,
          menu: { on: "data.csv", at: 1449.3, pick: 1451.2 },
        }}
        cells={[
          {
            lines: [{ code: LINE }],
            count: 3,
            run: 1400,
            focus: [[1435.2, 1441.2]],
          },
        ]}
      />
    </At>

    {/* The downloaded file, opened */}
    <At x={60} y={650} style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <Appear at={1452.2}>
        <Sheet />
      </Appear>
      <Appear at={1453.5}>
        <Chip color={W2.py} size={30}>
          <Icon name="download" size={34} color={W2.py} /> תיקיית ההורדות
        </Chip>
      </Appear>
    </At>

    {/* One or two captions at a time, replaced as the narration moves on */}
    <At x={1040} y={650} w={820}>
      <Note at={1435.3} out={1444.7} tone="py" icon="folder" size={34}>
        רק שם קובץ ← נשמר בתיקיית העבודה: <C>/content</C>
      </Note>
    </At>
    <At x={1040} y={800} w={820}>
      <Note at={1441.6} out={1444.7} tone="info" icon="tag" size={34}>
        אפשר לציין גם <b>נתיב מלא</b> לתיקייה קיימת
      </Note>
    </At>
    <At x={1040} y={650} w={820}>
      <Note at={1445.1} out={1454.7} tone="good" icon="download" size={34}>
        חלון הקבצים ← רענון ← שלוש הנקודות ← <C>Download</C>
      </Note>
    </At>
    <At x={1040} y={650} w={820}>
      <Note at={1455.1} tone="info" icon="drive" size={34}>
        אפשר גם לחבר את Google Drive ולשמור ישירות אליו. בשלב הזה אין בכך צורך
      </Note>
    </At>
    <At x={1040} y={860} w={820}>
      <Note at={1460.1} tone="warn" icon="warning" size={36}>
        זכרו: <b>האחסון של Colab זמני</b>
      </Note>
    </At>
  </Beat>
);

const ReadOut: React.FC = () => (
  <Beat from={1462.2} to={1481.2}>
    <At x={60} y={170}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1070}
        size={38}
        cells={[
          {
            lines: [{ code: LINE, hl: [[1462.3, 1470.8]] }],
            count: 3,
            run: 1400,
          },
        ]}
      />
    </At>
    <At x={150} y={560}>
      <DataTable
        cols={DF_COLS}
        index={["0", "1", "2"]}
        at={1462.4}
        size={38}
        cellW={170}
        rowHl={[
          { from: 1475.0, to: 1477.0, row: 0 },
          { from: 1477.1, to: 1479.0, row: 1 },
          { from: 1479.1, to: 1481.0, row: 2 },
        ]}
      />
    </At>
    <At x={150} y={505} w={410} center>
      <Appear at={1462.5}>
        <Chip mono color={W2.teal} size={28}>df</Chip>
      </Appear>
    </At>
    <Arrow from={[640, 640]} to={[1215, 400]} at={1470.9} color={W2.py} width={7} bend={-60} />
    <At x={1240} y={170}>
      <FileBox
        at={1470.9}
        color={W2.py}
        width={600}
        title={
          <>
            <Icon name="file" size={32} color={W2.py} />
            <span>תוכן הקובץ</span>
            <span dir="ltr" style={{ fontFamily: MONO }}>data.csv</span>
          </>
        }
      >
        <CsvText
          size={52}
          lines={["name,age", "Dana,28", "Noa,24", "Amir,31"]}
          hl={[
            [1472.1, 1474.9],
            [1475.0, 1477.0],
            [1477.1, 1479.0],
            [1479.1, 1481.0],
          ]}
        />
      </FileBox>
    </At>
    <At x={1240} y={640} w={600}>
      <Note at={1472.2} tone="py" icon="list" size={32}>
        שורה ראשונה: שמות העמודות. אחריה, שורה לכל אדם, והערכים מופרדים בפסיקים
      </Note>
    </At>
  </Beat>
);
