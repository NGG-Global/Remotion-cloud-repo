import React from "react";
import { MONO } from "../fonts";
import { CodeLine } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { At, Cells, Chip, Heading, Note, Panel, Term, VarBox } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, pulse, ramp, useT } from "../time";

/** 17. Dictionaries (20:33 - 21:43) */
export const Ch17: React.FC = () => (
  <>
    <ByName />
    <Syntax />
    <ReadOut />
  </>
);

type KV = {
  k: string;
  /** Second the key appears. */
  at: number;
  values: { v: string; at: number }[];
  hl?: [number, number][];
};

/** A dictionary drawn as rows of key → value. */
const DictView: React.FC<{
  rows: KV[];
  size?: number;
  keyW?: number;
  valW?: number;
}> = ({ rows, size = 38, keyW = 250, valW = 330 }) => {
  const t = useT();
  const box: React.CSSProperties = {
    height: size * 1.9,
    boxSizing: "border-box",
    borderRadius: size * 0.36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: MONO,
    fontSize: size,
    fontWeight: 700,
    whiteSpace: "pre",
    position: "relative",
    overflow: "hidden",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: size * 0.4, direction: "ltr" }}>
      {rows.map((row) => {
        if (t < row.at) return null;
        const k = fade(t, row.at, 0.4);
        const lit = (row.hl ?? []).reduce(
          (acc, [a, b]) => Math.max(acc, Math.min(fade(t, a, 0.25), 1 - fade(t, b, 0.25))),
          0,
        );
        let idx = -1;
        row.values.forEach((v, i) => {
          if (t >= v.at) idx = i;
        });
        const cur = idx >= 0 ? row.values[idx] : null;
        const prev = idx > 0 ? row.values[idx - 1] : null;
        const flash = cur && idx > 0 ? pulse(t, cur.at, 0.8) : 0;
        return (
          <div
            key={row.k}
            style={{
              display: "flex",
              alignItems: "center",
              gap: size * 0.4,
              opacity: k,
              transform: `translateY(${(1 - k) * 20}px)`,
              borderRadius: size * 0.5,
              outline: lit > 0 ? `4px solid rgba(249,171,0,${lit})` : undefined,
              outlineOffset: size * 0.14,
              background: lit > 0 ? `rgba(249,171,0,${lit * 0.12})` : undefined,
            }}
          >
            <div
              style={{
                ...box,
                width: keyW,
                border: `3px solid ${W2.py}`,
                background: `${W2.py}22`,
                color: W2.py,
              }}
            >
              {row.k}
            </div>
            <span
              style={{
                fontFamily: MONO,
                fontSize: size * 1.1,
                color: W2.muted,
                width: size * 1.2,
                textAlign: "center",
                opacity: cur ? fade(t, cur.at - 0.2, 0.3) : 0,
              }}
            >
              →
            </span>
            <div
              style={{
                ...box,
                width: valW,
                border: `3px solid ${W2.teal}`,
                background: `${W2.teal}22`,
                boxShadow: `0 0 ${flash * 44}px ${W2.teal}`,
                opacity: cur ? fade(t, row.values[0].at, 0.3) : 0,
              }}
            >
              {prev && cur && t < cur.at + 0.3 ? (
                <span
                  style={{
                    position: "absolute",
                    opacity: 1 - ramp(t, cur.at, cur.at + 0.25),
                    transform: `translateY(${-ramp(t, cur.at, cur.at + 0.25) * size}px)`,
                  }}
                >
                  {prev.v}
                </span>
              ) : null}
              {cur ? (
                <span
                  style={{
                    opacity: ramp(t, cur.at, cur.at + 0.2),
                    transform: `translateY(${(1 - pop(t, cur.at, 0.45)) * size * 0.6}px)`,
                  }}
                >
                  {cur.v}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ByName: React.FC = () => {
  const t = useT();
  return (
    <Beat from={1235.9} to={1254.9}>
      <Heading at={1236.1} color={W2.py}>
        גישה למידע לפי שם, לא לפי מיקום
      </Heading>

      <At x={760} y={240} w={1080}>
        <Panel at={1237.5} title="לפי שם משמעותי" color={W2.py} icon="tag" height={660}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              height: 76,
              marginBottom: 26,
            }}
          >
            <Term he="מילון" en="Dictionary" at={1241.5} size={40} color={W2.py} />
            <Appear at={1242.8} scale>
              <Chip mono color={W2.py} size={34}>
                dict
              </Chip>
            </Appear>
          </div>
          <div style={{ direction: "ltr", width: 870, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 0, height: 80, marginBottom: 24 }}>
              <div style={{ width: 380, display: "flex", justifyContent: "center", direction: "rtl" }}>
                <Term he="מפתח" en="Key" at={1244.6} size={36} color={W2.py} />
              </div>
              <div style={{ width: 110 }} />
              <div style={{ width: 380, display: "flex", justifyContent: "center", direction: "rtl" }}>
                <Term he="ערך" en="Value" at={1245.3} size={36} color={W2.teal} />
              </div>
            </div>
            <DictView
              size={54}
              keyW={380}
              valW={380}
              rows={[
                {
                  k: '"name"',
                  at: 1238.7,
                  values: [{ v: '"Dana"', at: 1250.4 }],
                  hl: [[1248.5, 1250.9]],
                },
                {
                  k: '"age"',
                  at: 1239.1,
                  values: [{ v: "28", at: 1253.5 }],
                  hl: [[1251.2, 1254.6]],
                },
              ]}
            />
          </div>
        </Panel>
      </At>

      <At x={80} y={240} w={610} style={{ opacity: 1 - fade(t, 1241.2, 0.6) * 0.45 }}>
        <Panel at={1239.8} title="לפי מיקום" color={W2.muted} icon="list" height={380}>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 34 }}>
            <Cells
              items={['"Dana"', "28"]}
              at={1240.2}
              size={110}
              color={W2.muted}
              indexFrom={0}
              indexAt={1240.4}
            />
          </div>
        </Panel>
      </At>
    </Beat>
  );
};

type Seg = { t: string; g?: "brace" | "colon" | "comma"; c?: string };
const STR = "#ffab91";
const NUM = "#8be9c8";
const SEGS: Seg[] = [
  { t: "participant = " },
  { t: "{", g: "brace" },
  { t: '"name"', c: STR },
  { t: ":", g: "colon" },
  { t: " " },
  { t: '"Dana"', c: STR },
  { t: ",", g: "comma" },
  { t: " " },
  { t: '"age"', c: STR },
  { t: ":", g: "colon" },
  { t: " " },
  { t: "28", c: NUM },
  { t: "}", g: "brace" },
];
const GROUPS = {
  brace: { color: W2.accent, from: 1256.5, lit: [1256.5, 1258.1], glyph: "{ }", he: "סוגריים מסולסלים" },
  colon: { color: W2.pink, from: 1258.4, lit: [1258.4, 1260.5], glyph: ":", he: "נקודתיים בין מפתח לערך" },
  comma: { color: W2.r, from: 1260.8, lit: [1260.8, 1262.0], glyph: ",", he: "פסיק בין הזוגות" },
} as const;

/** The dictionary literal, with its punctuation lit up as it is named. */
const Literal: React.FC = () => {
  const t = useT();
  return (
    <div
      dir="ltr"
      style={{
        display: "inline-block",
        fontFamily: MONO,
        fontSize: 46,
        fontWeight: 600,
        whiteSpace: "pre",
        color: "#e8ecf6",
        background: "#141b2e",
        border: `1.5px solid ${W2.line}`,
        borderRadius: 22,
        padding: "22px 40px",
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
              color: g && on > 0.5 ? g.color : (s.c ?? "#e8ecf6"),
              fontWeight: g && on > 0.5 ? 800 : 600,
              transform: `scale(${1 + lit * 0.45})`,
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

/** One line of code that types itself, with an optional result after it. */
const Step: React.FC<{
  code: string;
  at: number;
  dur: number;
  res?: string;
  resAt?: number;
  lit: [number, number];
}> = ({ code, at, dur, res, resAt = 0, lit }) => {
  const t = useT();
  const typed = t >= at + dur ? Infinity : Math.floor(ramp(t, at, at + dur) * code.length);
  const on = Math.min(fade(t, lit[0], 0.25), 1 - fade(t, lit[1], 0.3));
  return (
    <Appear at={at - 0.3} dy={14}>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          fontFamily: MONO,
          fontSize: 34,
          fontWeight: 600,
          background: "#141b2e",
          border: `1.5px solid ${W2.line}`,
          boxShadow: on > 0 ? `inset 6px 0 0 rgba(249,171,0,${on})` : undefined,
          borderRadius: 16,
          padding: "13px 26px",
          height: 72,
          boxSizing: "border-box",
        }}
      >
        <CodeLine code={code} visible={typed} dark />
        {res ? (
          <span style={{ color: W2.good, fontWeight: 800, opacity: fade(t, resAt, 0.3), whiteSpace: "pre" }}>
            → {res}
          </span>
        ) : null}
      </div>
    </Appear>
  );
};

const Syntax: React.FC = () => (
  <Beat from={1254.9} to={1279.6}>
    <Heading at={1255.0} color={W2.py}>
      כך כותבים מילון
    </Heading>

    <At x={60} y={215}>
      <Appear at={1255.2}>
        <Literal />
      </Appear>
    </At>
    <At x={60} y={350} w={1800} style={{ display: "flex", gap: 22, direction: "ltr" }}>
      {(["brace", "colon", "comma"] as const).map((key) => {
        const g = GROUPS[key];
        return (
          <Appear key={key} at={g.from + 0.1} scale>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                direction: "rtl",
                border: `2px solid ${g.color}`,
                background: `${g.color}22`,
                borderRadius: 18,
                padding: "8px 20px",
                fontSize: 30,
                fontWeight: 600,
              }}
            >
              <span dir="ltr" style={{ fontFamily: MONO, fontSize: 36, fontWeight: 800, color: g.color }}>
                {g.glyph}
              </span>
              <span>{g.he}</span>
            </div>
          </Appear>
        );
      })}
    </At>

    <At x={60} y={470}>
      <Appear at={1255.4}>
        <div dir="ltr" style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color: W2.muted, marginBottom: 18 }}>
          participant
        </div>
      </Appear>
      <DictView
        size={38}
        keyW={250}
        valW={330}
        rows={[
          { k: '"name"', at: 1255.6, values: [{ v: '"Dana"', at: 1255.8 }] },
          {
            k: '"age"',
            at: 1255.8,
            values: [
              { v: "28", at: 1256.0 },
              { v: "29", at: 1276.4 },
            ],
            hl: [
              [1264.3, 1267.7],
              [1274.7, 1277.5],
            ],
          },
          {
            k: '"city"',
            at: 1272.3,
            values: [{ v: '"Tel Aviv"', at: 1273.2 }],
            hl: [[1272.3, 1274.2]],
          },
        ]}
      />
    </At>

    <At x={800} y={470} w={1040} style={{ display: "flex", flexDirection: "column", gap: 14, direction: "ltr" }}>
      <Step
        code='participant["age"]'
        at={1264.3}
        dur={2.7}
        res="28"
        resAt={1267.2}
        lit={[1264.3, 1267.7]}
      />
      <Step
        code='participant_age = participant["age"]'
        at={1268.2}
        dur={1.6}
        lit={[1268.2, 1270.3]}
      />
      <Step
        code='participant["city"] = "Tel Aviv"'
        at={1271.7}
        dur={1.8}
        lit={[1271.7, 1274.2]}
      />
      <Step code='participant["age"] = 29' at={1274.7} dur={1.5} lit={[1274.7, 1277.5]} />
    </At>

    <At x={810} y={870}>
      <VarBox
        name="participant_age"
        values={[{ v: "28", at: 1269.7 }]}
        at={1269.3}
        color={W2.violet}
        size={66}
        width={380}
      />
    </At>
    <At x={1260} y={880} w={580}>
      <Note at={1277.7} tone="py" icon="key" size={36}>
        כל מפתח <b>ייחודי</b>
      </Note>
    </At>
  </Beat>
);

const ReadOut: React.FC = () => (
  <Beat from={1279.6} to={1302.8}>
    <At x={70} y={125}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1130}
        size={34}
        cells={[
          {
            lines: [
              { code: 'participant = {"name": "Dana", "age": 28}', hl: [[1279.8, 1284.9]] },
              { code: 'print(participant["age"])', hl: [[1285.1, 1287.6]] },
              { code: 'participant_age = participant["age"]', hl: [[1287.7, 1291.2]] },
              { code: "print(participant_age)", hl: [[1291.3, 1293.5]] },
              { code: 'participant["city"] = "Tel Aviv"', hl: [[1293.6, 1297.0]] },
              { code: 'participant["age"] = 29', hl: [[1297.1, 1300.1]] },
              { code: "print(participant)", hl: [[1300.2, 1302.8]] },
            ],
            run: 1278.0,
            pointer: false,
            count: 1,
            out: [
              { at: 1287.0, text: "28" },
              { at: 1293.2, text: "28" },
              { at: 1300.7, text: "{'name': 'Dana', 'age': 29, 'city': 'Tel Aviv'}" },
            ],
          },
        ]}
      />
    </At>

    <Heading at={1279.8} color={W2.py} size={44}>
      מה יש במילון עכשיו?
    </Heading>
    <At x={1262} y={250}>
      <Appear at={1279.9}>
        <div dir="ltr" style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color: W2.muted, marginBottom: 16 }}>
          participant
        </div>
      </Appear>
      <DictView
        size={32}
        keyW={200}
        valW={300}
        rows={[
          { k: '"name"', at: 1281.3, values: [{ v: '"Dana"', at: 1282.3 }] },
          {
            k: '"age"',
            at: 1283.1,
            values: [
              { v: "28", at: 1283.8 },
              { v: "29", at: 1299.6 },
            ],
            hl: [
              [1285.1, 1287.6],
              [1297.1, 1300.1],
            ],
          },
          {
            k: '"city"',
            at: 1294.9,
            values: [{ v: '"Tel Aviv"', at: 1296.3 }],
            hl: [[1293.6, 1297.0]],
          },
        ]}
      />
    </At>
    <At x={1262} y={660}>
      <VarBox
        name="participant_age"
        values={[{ v: "28", at: 1290.0 }]}
        at={1289.0}
        color={W2.violet}
        size={66}
        width={380}
      />
    </At>
  </Beat>
);
