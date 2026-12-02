import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import {
  Arrow,
  At,
  Chip,
  Heading,
  Note,
  Panel,
  Rows,
  Term,
  Travel,
  VarBox,
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, useT, window01 } from "../time";

/**
 * The code face joins `<-` into an arrow glyph. Learners have to type the two
 * characters, so ligatures are switched off wherever code is shown.
 */
const NO_LIGATURES: React.CSSProperties = { fontVariantLigatures: "none" };

/** 4. Variables: name, value and type. (6:20 - 8:11) */
export const Ch04: React.FC = () => (
  <>
    <BoxWithLabel />
    <Types />
    <Update />
    <TextOrNumber />
    <ReadOut />
  </>
);

const BoxWithLabel: React.FC = () => (
  <Beat from={385.3} to={402.8}>
    <Heading at={385.4}>משתנה: קופסה עם תווית</Heading>

    <At x={330} y={470}>
      <VarBox
        name="age"
        values={[{ v: "24", at: 396.1 }]}
        at={385.6}
        size={130}
        width={420}
      />
    </At>
    <At x={96} y={434}>
      <Appear at={388.4} dx={-20} dy={0}>
        <Chip size={34}>השם</Chip>
      </Appear>
    </At>
    <Arrow from={[230, 462]} to={[362, 462]} at={388.6} width={5} />
    <At x={836} y={565}>
      <Appear at={389.8} dx={20} dy={0}>
        <Chip size={34} color={W2.good}>
          הערך
        </Chip>
      </Appear>
    </At>
    <Arrow
      from={[826, 593]}
      to={[764, 593]}
      at={390.0}
      color={W2.good}
      width={5}
    />

    <At x={1000} y={250} w={840}>
      <Rows
        size={36}
        items={[
          { at: 388.3, icon: "tag", text: "לשם מסוים משייכים ערך" },
          {
            at: 390.6,
            icon: "repeat",
            color: W2.good,
            text: "בהמשך משתמשים בשם, במקום בערך עצמו",
          },
        ]}
      />
    </At>

    <At x={1000} y={520}>
      <Appear at={393.6}>
        <CodeCard
          width={560}
          size={60}
          lines={[{ code: "age = 24", at: 394.9, dur: 1.0 }]}
        />
      </Appear>
    </At>
    <Travel from={[1340, 600]} to={[540, 594]} start={395.6} end={396.2}>
      <Chip mono solid size={44}>
        24
      </Chip>
    </Travel>

    <Arrow from={[1216, 762]} to={[1216, 692]} at={396.9} width={5} />
    <At x={1040} y={772}>
      <Term he="השמה" en="Assignment" at={397.0} size={38} />
    </At>

    <At
      x={1000}
      y={880}
      w={840}
      style={{ display: "flex", alignItems: "center", gap: 28 }}
    >
      <Appear at={400.3}>
        <span style={{ fontSize: 34 }}>ב-R אפשר גם בחץ שמאלה:</span>
      </Appear>
      <Appear at={401.0} scale>
        <CodeCard
          width={340}
          size={44}
          lines={[{ code: "age <- 24" }]}
          style={NO_LIGATURES}
        />
      </Appear>
    </At>
  </Beat>
);

const Caption: React.FC<{ at: number; children: React.ReactNode }> = ({
  at,
  children,
}) => (
  <Appear at={at} dy={12}>
    <div
      style={{
        textAlign: "center",
        fontSize: 34,
        fontWeight: 600,
        marginTop: 18,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </Appear>
);

/** One language's spelling, with the part that differs lit. */
const Spelling: React.FC<{
  before: string;
  word: string;
  color: string;
  size?: number;
}> = ({ before, word, color, size = 44 }) => (
  <span
    dir="ltr"
    style={{
      fontFamily: MONO,
      fontSize: size,
      fontWeight: 700,
      whiteSpace: "pre",
      unicodeBidi: "isolate",
    }}
  >
    {before}
    <span
      style={{
        color: W2.ink,
        background: color,
        borderRadius: 10,
        padding: "2px 12px",
      }}
    >
      {word}
    </span>
  </span>
);

const LangPanel: React.FC<{
  at: number;
  title: string;
  color: string;
  word: string;
  captionAt: number;
  caption: string;
  checkAt: number;
  call: string;
  result: string;
}> = ({
  at,
  title,
  color,
  word,
  captionAt,
  caption,
  checkAt,
  call,
  result,
}) => (
  <Panel at={at} title={title} color={color} height={390} titleSize={40}>
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
    >
      <Spelling before="is_correct = " word={word} color={color} size={54} />
      <Appear at={captionAt} dy={10}>
        <span style={{ fontSize: 34, fontWeight: 600, color }}>{caption}</span>
      </Appear>
    </div>
    <Appear at={checkAt}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          marginTop: 30,
          paddingTop: 24,
          borderTop: `1.5px solid ${W2.line}`,
          fontSize: 34,
        }}
      >
        <span>בדיקת סוג:</span>
        <span
          dir="ltr"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 18,
            fontFamily: MONO,
            fontSize: 46,
            fontWeight: 700,
            unicodeBidi: "isolate",
          }}
        >
          <span>{call}</span>
          <span style={{ color: W2.muted }}>→</span>
          <span style={{ color }}>{result}</span>
        </span>
      </div>
    </Appear>
  </Panel>
);

const Types: React.FC = () => (
  <Beat from={402.8} to={424.8}>
    <Heading at={402.9}>לכל ערך יש סוג</Heading>

    <At x={1350} y={290} w={340}>
      <VarBox
        name="rt"
        values={[{ v: "512.3", at: 405.4 }]}
        at={405.0}
        size={70}
        width={340}
        color={W2.teal}
      />
      <Caption at={406.3}>מספר</Caption>
    </At>
    <At x={690} y={290} w={600}>
      <VarBox
        name="condition"
        values={[{ v: '"congruent"', at: 407.8 }]}
        at={407.3}
        size={70}
        width={600}
        color={W2.pink}
      />
      <Caption at={408.9}>טקסט, בתוך מירכאות</Caption>
    </At>
    <At x={230} y={290} w={400}>
      <VarBox
        name="is_correct"
        values={[{ v: "TRUE", at: 411.0 }]}
        at={410.3}
        size={70}
        width={400}
        color={W2.violet}
      />
      <Caption at={412.4}>ערך לוגי: אמת או שקר</Caption>
    </At>

    <At x={990} y={570} w={850}>
      <LangPanel
        at={414.7}
        title="R"
        color={W2.r}
        word="TRUE"
        captionAt={416.0}
        caption="באותיות גדולות"
        checkAt={421.6}
        call="class(rt)"
        result={'"numeric"'}
      />
    </At>
    <At x={80} y={570} w={850}>
      <LangPanel
        at={417.3}
        title="Python"
        color={W2.py}
        word="True"
        captionAt={419.0}
        caption="רק האות הראשונה גדולה"
        checkAt={423.2}
        call="type(rt)"
        result="float"
      />
    </At>
  </Beat>
);

/** The two sides of `score = score + 5`, lit in the order they are evaluated. */
const Side: React.FC<{
  code: string;
  lit: number;
  color: string;
  labelAt: number;
  children: React.ReactNode;
}> = ({ code, lit, color, labelAt, children }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 22,
    }}
  >
    <span
      style={{
        fontFamily: MONO,
        fontSize: 64,
        fontWeight: 700,
        whiteSpace: "pre",
        padding: "6px 22px",
        borderRadius: 18,
        border: `3px solid ${color}`,
        background: `${color}${lit > 0.5 ? "44" : "14"}`,
        boxShadow: lit > 0 ? `0 0 ${lit * 36}px ${color}99` : undefined,
      }}
    >
      {code}
    </span>
    <Appear at={labelAt} dy={-12}>
      <div
        style={{
          direction: "rtl",
          fontSize: 32,
          fontWeight: 600,
          color,
          textAlign: "center",
          lineHeight: 1.5,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
    </Appear>
  </div>
);

const Update: React.FC = () => {
  const t = useT();
  const right = window01(t, 432.1, 434.3, 0.25);
  const left = window01(t, 434.3, 437.6, 0.25);
  return (
    <Beat from={424.8} to={442.3}>
      <Heading at={424.9}>עדכון ערך של משתנה</Heading>

      <At x={90} y={270}>
        <Appear at={425.2}>
          <CodeCard
            width={860}
            size={54}
            numbers
            lines={[
              { code: "score = 10", at: 425.9, dur: 1.1 },
              {
                code: "score = score + 5",
                at: 429.2,
                dur: 2.3,
                hl: [[432.1, 438.6]],
              },
            ]}
          />
        </Appear>
      </At>

      <At x={1290} y={400}>
        <VarBox
          name="score"
          values={[
            { v: "10", at: 427.0 },
            { v: "15", at: 438.0 },
          ]}
          at={425.4}
          size={110}
          width={380}
        />
      </At>

      <At x={90} y={590} w={1060}>
        <Appear at={431.9}>
          <div
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              gap: 26,
            }}
          >
            <Side code="score" lit={left} color={W2.accent} labelAt={434.3}>
              ② ואז משייכים את התוצאה
              <br />
              לשם שבצד השמאלי
            </Side>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 64,
                fontWeight: 700,
                paddingTop: 9,
              }}
            >
              =
            </span>
            <Side code="score + 5" lit={right} color={W2.good} labelAt={432.6}>
              ① קודם מחשבים את הצד הימני
              <br />
              <C color={W2.good}>10 + 5 → 15</C>
            </Side>
          </div>
        </Appear>
      </At>
      <Travel from={[830, 800]} to={[1480, 508]} start={437.3} end={437.95}>
        <Chip mono solid size={44} color={W2.good}>
          15
        </Chip>
      </Travel>

      <At x={0} w={1920} y={920} center>
        <Note at={439.1} icon="repeat" size={36}>
          זה אינו שוויון מתמטי, אלא <b>עדכון ערך</b>
        </Note>
      </At>
    </Beat>
  );
};

const Sample: React.FC<{
  at: number;
  code: string;
  color: string;
  captionAt: number;
  caption: string;
}> = ({ at, code, color, captionAt, caption }) => (
  <Appear at={at} scale>
    <div
      style={{
        width: 520,
        height: 250,
        boxSizing: "border-box",
        borderRadius: 28,
        border: `3px solid ${color}`,
        background: `${color}1c`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
      }}
    >
      <span
        dir="ltr"
        style={{
          fontFamily: MONO,
          fontSize: 110,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {code}
      </span>
      <Appear at={captionAt} dy={10}>
        <span style={{ fontSize: 36, fontWeight: 600, color }}>{caption}</span>
      </Appear>
    </div>
  </Appear>
);

const Sum: React.FC<{
  at: number;
  code: string;
  ok: boolean;
  result: string;
}> = ({ at, code, ok, result }) => {
  const color = ok ? W2.good : W2.bad;
  return (
    <Appear at={at} dx={-30} dy={0}>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 30,
          width: 900,
          boxSizing: "border-box",
          background: W2.surface,
          border: `2.5px solid ${color}`,
          borderRadius: 22,
          padding: "16px 34px",
        }}
      >
        <span
          style={{
            fontFamily: MONO,
            fontSize: 52,
            fontWeight: 700,
            width: 300,
          }}
        >
          {code}
        </span>
        <span style={{ fontFamily: MONO, fontSize: 44, color: W2.muted }}>
          →
        </span>
        <span
          style={{
            flex: 1,
            fontFamily: ok ? MONO : undefined,
            fontSize: ok ? 52 : 40,
            fontWeight: 700,
            color,
            direction: ok ? "ltr" : "rtl",
            textAlign: "left",
          }}
        >
          {result}
        </span>
        <Icon
          name={ok ? "check" : "cross"}
          size={56}
          color={color}
          stroke={2.6}
        />
      </div>
    </Appear>
  );
};

const TextOrNumber: React.FC = () => (
  <Beat from={442.3} to={456.0}>
    <Heading at={442.4}>אותה ספרה, סוג אחר</Heading>

    <At x={1010} y={230}>
      <Sample
        at={442.6}
        code={'"5"'}
        color={W2.pink}
        captionAt={444.6}
        caption="טקסט"
      />
    </At>
    <At x={390} y={230}>
      <Sample
        at={445.7}
        code="5"
        color={W2.teal}
        captionAt={447.3}
        caption="מספר"
      />
    </At>

    <At
      x={510}
      y={540}
      style={{ display: "flex", flexDirection: "column", gap: 24 }}
    >
      <Sum at={449.9} code={'"5" + 5'} ok={false} result="שגיאה" />
      <Sum at={451.4} code="5 + 5" ok result="10" />
    </At>

    <At x={0} w={1920} y={880} center>
      <Note at={452.6} icon="key" size={36}>
        <b>סוג הנתונים</b> קובע אילו פעולות אפשר לבצע
      </Note>
    </At>
  </Beat>
);

const ReadOut: React.FC = () => {
  const t = useT();
  const pyOn = fade(t, 469.0, 0.4);
  const both = fade(t, 482.4, 0.4);
  const rOpacity = 1 - 0.5 * pyOn * (1 - both);
  const pyOpacity = 0.45 + 0.55 * pyOn;
  return (
    <Beat from={456.0} to={491.1}>
      <Heading at={456.1}>אותו רעיון, בשתי השפות</Heading>

      <At x={980} y={215} style={{ opacity: rOpacity }}>
        <Notebook
          lang="r"
          name="week2_R.ipynb"
          compact
          width={860}
          size={34}
          style={NO_LIGATURES}
          cells={[
            {
              lines: [
                { code: "age = 24", hl: [[457.5, 459.1]] },
                { code: "rt = 512.3", hl: [[459.4, 462.3]] },
                { code: 'condition = "congruent"', hl: [[462.6, 464.6]] },
                { code: "is_correct = TRUE", hl: [[464.7, 467.0]] },
                { code: "class(rt)", hl: [[467.2, 468.6]] },
              ],
              run: 467.4,
              pointer: false,
              count: 1,
              out: [{ at: 467.7, text: "'numeric'" }],
            },
            {
              at: 482.6,
              lines: [
                { code: "score = 10", hl: [[485.0, 486.6]] },
                { code: "score = score + 5", hl: [[486.7, 489.3]] },
                { code: "print(score)", hl: [[489.4, 490.9]] },
              ],
              run: 489.6,
              pointer: false,
              count: 2,
              out: [{ at: 489.9, text: "[1] 15" }],
            },
          ]}
        />
      </At>

      <At x={80} y={215} style={{ opacity: pyOpacity }}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          compact
          width={860}
          size={34}
          style={NO_LIGATURES}
          cells={[
            {
              lines: [
                { code: "age = 24", hl: [[470.5, 472.2]] },
                { code: "rt = 512.3", hl: [[472.4, 475.4]] },
                { code: 'condition = "congruent"', hl: [[475.6, 477.6]] },
                { code: "is_correct = True", hl: [[477.7, 481.0]] },
                { code: "type(rt)", hl: [[481.2, 482.4]] },
              ],
              run: 481.3,
              pointer: false,
              count: 1,
              out: [{ at: 481.6, text: "float" }],
            },
            {
              at: 482.6,
              lines: [
                { code: "score = 10", hl: [[485.0, 486.6]] },
                { code: "score = score + 5", hl: [[486.7, 489.3]] },
                { code: "print(score)", hl: [[489.4, 490.9]] },
              ],
              run: 489.6,
              pointer: false,
              count: 2,
              out: [{ at: 489.9, text: "15" }],
            },
          ]}
        />
      </At>

      {/* What the first cell leaves in memory, until the second cell arrives. */}
      <At x={0} w={1920} y={700} center>
        <Appear at={457.6} out={482.0}>
          <span style={{ fontSize: 32, color: W2.muted, fontWeight: 600 }}>
            המשתנים שנוצרו
          </span>
        </Appear>
      </At>
      <At
        x={0}
        w={1920}
        y={800}
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 44,
          direction: "ltr",
        }}
      >
        <VarBox
          name="age"
          values={[{ v: "24", at: 458.2 }]}
          at={457.6}
          out={482.0}
          size={56}
          width={230}
          color={W2.accent}
        />
        <VarBox
          name="rt"
          values={[{ v: "512.3", at: 460.6 }]}
          at={459.5}
          out={482.0}
          size={56}
          width={290}
          color={W2.teal}
        />
        <VarBox
          name="condition"
          values={[{ v: '"congruent"', at: 463.6 }]}
          at={462.6}
          out={482.0}
          size={56}
          width={500}
          color={W2.pink}
        />
        <VarBox
          name="is_correct"
          values={[
            { v: "TRUE", at: 465.8 },
            { v: "True", at: 479.0 },
          ]}
          at={464.7}
          out={482.0}
          size={56}
          width={340}
          color={W2.violet}
        />
      </At>

      <At x={0} w={1920} y={950} center>
        <Note at={482.6} icon="repeat" size={32}>
          עדכון הערך נכתב באותה צורה ב-R וב-Python
        </Note>
      </At>
    </Beat>
  );
};
