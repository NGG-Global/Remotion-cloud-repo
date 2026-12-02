import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Notebook } from "../kit/Notebook";
import { Arrow, At, Chip, Heading, Note } from "../kit/Parts";
import { W2 } from "../theme";
import {
  Appear,
  Beat,
  fade,
  glide,
  pop,
  pulse,
  ramp,
  useT,
  window01,
} from "../time";

/** 14. Object types and arithmetic in Python (17:06 - 18:13) */
export const Ch14: React.FC = () => (
  <>
    <TypesAndArithmetic />
    <SameNameNewObject />
    <ReadOut />
  </>
);

/* ------------------------------------------------------------------ */
/* Four types, then the arithmetic ladder                               */
/* ------------------------------------------------------------------ */

const TypeCard: React.FC<{
  x: number;
  name: string;
  long?: string;
  he: string;
  example: string;
  at: number;
  color: string;
  glow?: [number, number];
}> = ({ x, name, long, he, example, at, color, glow }) => {
  const t = useT();
  const g = glow ? window01(t, glow[0], glow[1], 0.3) : 0;
  return (
    <At x={x} y={225} w={420}>
      <Appear at={at} scale>
        <div
          style={{
            height: 250,
            boxSizing: "border-box",
            background: W2.surface,
            border: `2.5px solid ${color}`,
            borderRadius: 26,
            padding: "18px 24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow:
              g > 0
                ? `0 0 ${g * 46}px ${color}`
                : "0 18px 50px rgba(0,0,0,0.32)",
          }}
        >
          <div dir="ltr" style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontFamily: MONO, fontSize: 64, fontWeight: 800, color, lineHeight: 1.1 }}>
              {name}
            </span>
            {long ? (
              <span style={{ fontFamily: MONO, fontSize: 30, color: W2.muted }}>{long}</span>
            ) : null}
          </div>
          <span style={{ fontSize: 34, fontWeight: 600, textAlign: "center" }}>{he}</span>
          <Chip color={color} mono size={32}>
            {example}
          </Chip>
        </div>
      </Appear>
    </At>
  );
};

/**
 * A variable box for long values. Same idea as the kit's VarBox, with the
 * name tag and the value sized independently so an 18-digit float still
 * leaves a readable tag.
 */
const WideVar: React.FC<{
  name: string;
  values: { v: string; at: number }[];
  at: number;
  color: string;
  width: number;
  height?: number;
  valueSize?: number;
  tagSize?: number;
}> = ({ name, values, at, color, width, height = 130, valueSize = 46, tagSize = 40 }) => {
  const t = useT();
  let idx = -1;
  values.forEach((v, i) => {
    if (t >= v.at) idx = i;
  });
  const cur = idx >= 0 ? values[idx] : null;
  const prev = idx > 0 ? values[idx - 1] : null;
  const k = cur ? pop(t, cur.at, 0.45) : 0;
  const flash = cur && idx > 0 ? pulse(t, cur.at, 0.7) : 0;
  const leaving = cur ? ramp(t, cur.at, cur.at + 0.25) : 0;
  return (
    <Appear at={at} scale>
      <div style={{ position: "relative", width, direction: "ltr", marginTop: tagSize * 0.7 }}>
        <div
          style={{
            position: "absolute",
            top: -tagSize * 0.85,
            left: 26,
            zIndex: 2,
            background: color,
            color: W2.ink,
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: tagSize,
            lineHeight: 1.25,
            borderRadius: tagSize * 0.25,
            padding: `0 ${tagSize * 0.55}px`,
            boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
          }}
        >
          {name}
        </div>
        <div
          style={{
            height,
            borderRadius: 22,
            border: `3px solid ${color}`,
            borderTopStyle: "dashed",
            background: `linear-gradient(180deg, ${color}14, ${color}30)`,
            boxShadow: `0 0 ${flash * 50}px ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
            fontFamily: MONO,
            fontSize: valueSize,
            fontWeight: 700,
            whiteSpace: "pre",
          }}
        >
          {prev && leaving < 1 ? (
            <span
              style={{
                position: "absolute",
                opacity: 1 - leaving,
                transform: `translateY(${-leaving * valueSize}px)`,
              }}
            >
              {prev.v}
            </span>
          ) : null}
          {cur ? (
            <span
              style={{
                opacity: ramp(t, cur.at, cur.at + 0.2),
                transform: `translateY(${(1 - k) * valueSize * 0.6}px)`,
              }}
            >
              {cur.v}
            </span>
          ) : null}
        </div>
      </div>
    </Appear>
  );
};

const LADDER: { v: string; op?: string; at: number }[] = [
  { v: "1", at: 1045.9 },
  { v: "6", op: "+ 5", at: 1046.9 },
  { v: "4", op: "- 2", at: 1047.9 },
  { v: "8", op: "* 2", at: 1049.3 },
  { v: "2.666…", op: "/ 3", at: 1050.3 },
];

const TypesAndArithmetic: React.FC = () => {
  const t = useT();
  return (
    <Beat from={1030.5} to={1059.3}>
      <Heading at={1030.6} color={W2.py}>
        סוגי אובייקטים ב-Python
      </Heading>
      <TypeCard x={1425} name="int" long="Integer" he="מספר שלם" example="24" at={1032.1} color={W2.py} />
      <TypeCard
        x={975}
        name="float"
        he="מספר עם נקודה עשרונית"
        example="512.3"
        at={1035.2}
        color={W2.teal}
        glow={[1054.1, 1059.3]}
      />
      <TypeCard x={525} name="str" he="מחרוזת" example={'"congruent"'} at={1038.0} color={W2.pink} />
      <TypeCard x={75} name="bool" he="ערך לוגי" example="True / False" at={1040.2} color={W2.violet} />

      {/* The same arithmetic as in R */}
      <At x={80} y={530}>
        <Appear at={1042.1}>
          <CodeCard
            width={540}
            size={34}
            lines={[
              { code: "x = 1", at: 1045.4, dur: 0.5 },
              { code: "x = x + 5", at: 1046.5, dur: 0.5 },
              { code: "x = x - 2", at: 1047.5, dur: 0.5 },
              { code: "x = 2 * x", at: 1048.7, dur: 0.6 },
              { code: "x = x / 3", at: 1049.6, dur: 0.6 },
              { code: "type(x)", at: 1052.3, dur: 0.6, hl: [[1052.8, 1059.3]] },
            ]}
          />
        </Appear>
      </At>
      <At x={690} y={545} w={640}>
        <Appear at={1042.2}>
          <div style={{ fontSize: 34, color: W2.muted, marginBottom: 14 }}>
            אותו רצף פעולות שביצענו ב-R
          </div>
        </Appear>
        <WideVar
          name="x"
          values={[
            { v: "1", at: 1045.9 },
            { v: "6", at: 1046.9 },
            { v: "4", at: 1047.9 },
            { v: "8", at: 1049.3 },
            { v: "2.6666666666666665", at: 1050.4 },
          ]}
          at={1045.5}
          color={W2.teal}
          width={620}
          height={120}
          valueSize={46}
        />
        <div
          dir="ltr"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 14,
            marginTop: 26,
            fontFamily: MONO,
          }}
        >
          {LADDER.map((s, i) => (
            <React.Fragment key={i}>
              {s.op ? (
                <span
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    lineHeight: 1.05,
                    color: W2.accentSoft,
                    opacity: fade(t, s.at - 0.3, 0.3),
                    whiteSpace: "pre",
                  }}
                >
                  <span style={{ fontSize: 30, fontWeight: 700 }}>{s.op}</span>
                  <span style={{ fontSize: 34 }}>→</span>
                </span>
              ) : null}
              <span
                style={{
                  fontSize: 40,
                  fontWeight: 800,
                  opacity: ramp(t, s.at, s.at + 0.2),
                  transform: `scale(${pop(t, s.at, 0.4)})`,
                  display: "inline-block",
                }}
              >
                {s.v}
              </span>
            </React.Fragment>
          ))}
        </div>
        <Appear at={1052.8} style={{ marginTop: 26, display: "flex", justifyContent: "center" }}>
          <div
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontFamily: MONO,
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            <span>type(x)</span>
            <span style={{ color: W2.muted }}>→</span>
            <span
              style={{
                opacity: ramp(t, 1054.1, 1054.3),
                transform: `scale(${pop(t, 1054.1, 0.45)})`,
                display: "inline-block",
              }}
            >
              <Chip color={W2.teal} mono solid size={40}>
                float
              </Chip>
            </span>
          </div>
        </Appear>
      </At>

      <At x={1400} y={540} w={450} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Note at={1055.0} tone="info" size={32}>
          חילוק רגיל מחזיר <C>float</C>, גם כשהתוצאה המתמטית <b>שלמה</b>
        </Note>
        <Appear at={1056.8} scale>
          <div
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              fontFamily: MONO,
              fontSize: 46,
              fontWeight: 700,
              background: "#141b2e",
              border: `1.5px solid ${W2.line}`,
              borderRadius: 20,
              padding: "20px 0",
            }}
          >
            <span>6 / 3</span>
            <span style={{ color: W2.muted }}>→</span>
            <span style={{ color: W2.teal }}>2.0</span>
          </div>
        </Appear>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ */
/* The name x moves to a string object                                  */
/* ------------------------------------------------------------------ */

const ObjectBox: React.FC<{
  x: number;
  at: number;
  color: string;
  type: string;
  dim: number;
  typeLit?: number;
  children: React.ReactNode;
}> = ({ x, at, color, type, dim, typeLit = 0, children }) => (
  <At x={x} y={445} w={720}>
    <Appear at={at} scale>
      <div style={{ opacity: 1 - dim * 0.6 }}>
        <div
          dir="ltr"
          style={{
            height: 160,
            borderRadius: 26,
            border: `3px solid ${color}`,
            background: `linear-gradient(180deg, ${color}14, ${color}30)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontWeight: 700,
            whiteSpace: "pre",
          }}
        >
          {children}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
          <Chip
            color={color}
            mono
            size={34}
            solid={typeLit > 0.5}
            style={{ boxShadow: typeLit > 0 ? `0 0 ${typeLit * 30}px ${color}` : undefined }}
          >
            {type}
          </Chip>
        </div>
      </div>
    </Appear>
  </At>
);

const ResultRow: React.FC<{
  code: string;
  out: string;
  at: number;
  outAt: number;
  color: string;
}> = ({ code, out, at, outAt, color }) => {
  const t = useT();
  return (
    <Appear at={at} dy={12}>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          fontFamily: MONO,
          fontSize: 38,
          fontWeight: 600,
        }}
      >
        <span style={{ width: 230 }}>{code}</span>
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

const SameNameNewObject: React.FC = () => {
  const t = useT();
  const tagX = glide(t, 1061.2, 1062.5, 1420, 500);
  const moved = fade(t, 1061.8, 0.6);
  const quote = pulse(t, 1064.2, 1.4);
  const strLit = fade(t, 1068.9, 0.3);
  const q: React.CSSProperties = {
    color: W2.pink,
    textShadow: quote > 0 ? `0 0 ${quote * 26}px ${W2.pink}` : undefined,
    display: "inline-block",
    transform: `scale(${1 + quote * 0.35})`,
  };
  return (
    <Beat from={1059.3} to={1074.3}>
      <Heading at={1059.4} color={W2.py}>
        אותו שם, אובייקט אחר
      </Heading>

      <At x={130} y={128}>
        <Appear at={1060.0}>
          <CodeCard
            width={640}
            size={40}
            lines={[{ code: 'x = "hello world"', at: 1060.5, dur: 1.8 }]}
          />
        </Appear>
      </At>

      {/* The name tag and its stem */}
      <At x={tagX - 60} y={335} w={120}>
        <Appear at={1059.5} scale>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              dir="ltr"
              style={{
                background: W2.py,
                color: W2.ink,
                fontFamily: MONO,
                fontWeight: 800,
                fontSize: 46,
                borderRadius: 14,
                padding: "2px 34px",
                boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
              }}
            >
              x
            </div>
            <div style={{ width: 5, height: 46, background: W2.py, borderRadius: 3 }} />
          </div>
        </Appear>
      </At>

      <ObjectBox x={1060} at={1059.5} color={W2.teal} type="float" dim={moved}>
        <span style={{ fontSize: 46 }}>2.6666666666666665</span>
      </ObjectBox>
      <ObjectBox x={140} at={1061.4} color={W2.pink} type="str" dim={0} typeLit={strLit}>
        <span style={{ fontSize: 60 }}>
          <span style={q}>"</span>hello world<span style={q}>"</span>
        </span>
      </ObjectBox>
      <Arrow from={[1040, 525]} to={[880, 525]} at={1061.2} out={1064.0} color={W2.py} width={6} />

      <At x={140} y={740} w={720}>
        <Appear at={1063.0} style={{ marginBottom: 22 }}>
          <span style={{ fontSize: 34, color: W2.pink, fontWeight: 600 }}>
            רצף התווים נמצא במירכאות
          </span>
        </Appear>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ResultRow code="print(x)" out="hello world" at={1065.7} outAt={1066.9} color={W2.text} />
          <ResultRow code="type(x)" out="str" at={1067.3} outAt={1068.9} color={W2.pink} />
        </div>
      </At>

      <At x={1060} y={760} w={720}>
        <Note at={1070.2} tone="py" icon="tag" size={38}>
          הסוג נקבע לפי <b>האובייקט</b> שהשם מתייחס אליו <b>כרגע</b>
        </Note>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ */
/* Read-out                                                             */
/* ------------------------------------------------------------------ */

const ReadOut: React.FC = () => {
  const t = useT();
  // float is true until x is reassigned; str is only known once type(x) is read again.
  const isStr = t >= 1090.0;
  const typeNow = isStr ? "str" : "float";
  const typeAt = isStr ? 1091.4 : 1085.9;
  const typeColor = isStr ? W2.pink : W2.teal;
  const typeShown = isStr ? fade(t, 1091.4, 0.25) : 1 - fade(t, 1088.7, 0.25);
  return (
    <Beat from={1074.3} to={1093.3}>
      <At x={70} y={132}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={1080}
          size={30}
          cells={[
            {
              lines: [
                { code: "x = 1", hl: [[1074.5, 1075.6]] },
                { code: "x = x + 5", hl: [[1075.7, 1077.6]] },
                { code: "x = x - 2", hl: [[1077.7, 1079.5]] },
                { code: "x = 2 * x", hl: [[1079.6, 1081.8]] },
                { code: "x = x / 3", hl: [[1082.0, 1084.2]] },
                { code: "print(x)", hl: [[1084.4, 1085.7]] },
                { code: "print(type(x))", hl: [[1085.9, 1087.6]] },
              ],
              run: 0,
              pointer: false,
              count: 1,
              out: [{ at: 0, text: "2.6666666666666665\n<class 'float'>" }],
            },
            {
              lines: [
                { code: 'x = "hello world"', hl: [[1087.8, 1089.9]] },
                { code: "print(x)", hl: [[1090.1, 1091.2]] },
                { code: "print(type(x))", hl: [[1091.4, 1093.0]] },
              ],
              run: 0,
              pointer: false,
              count: 2,
              out: [{ at: 0, text: "hello world\n<class 'str'>" }],
            },
          ]}
        />
      </At>

      <At x={1210} y={170} w={640}>
        <Appear at={1074.4}>
          <div style={{ fontSize: 46, fontWeight: 700 }}>
            מה יש ב-<C>x</C> בכל שורה?
          </div>
        </Appear>
      </At>
      <At x={1210} y={340} w={640}>
        <WideVar
          name="x"
          values={[
            { v: "1", at: 1075.1 },
            { v: "6", at: 1077.3 },
            { v: "4", at: 1079.2 },
            { v: "8", at: 1081.3 },
            { v: "2.6666666666666665", at: 1083.7 },
            { v: '"hello world"', at: 1088.9 },
          ]}
          at={1074.5}
          color={W2.py}
          width={640}
          height={170}
          valueSize={54}
          tagSize={46}
        />
      </At>
      <At x={1210} y={640} w={640} center>
        <Appear at={1085.9}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              fontSize: 46,
              fontWeight: 600,
              opacity: typeShown,
            }}
          >
            <span>הסוג:</span>
            <span
              key={typeNow}
              style={{
                display: "inline-block",
                transform: `scale(${0.7 + 0.3 * pop(t, typeAt, 0.45)})`,
              }}
            >
              <Chip color={typeColor} mono solid size={52}>
                {typeNow}
              </Chip>
            </span>
          </div>
        </Appear>
      </At>
      <At x={1210} y={820} w={640}>
        <Note at={1088.9} tone="py" icon="tag" size={36}>
          אותו שם <C>x</C>, עכשיו <b>מחרוזת</b>
        </Note>
      </At>
    </Beat>
  );
};
