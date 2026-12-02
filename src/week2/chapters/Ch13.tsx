import React from "react";
import { HE, MONO } from "../fonts";
import { C } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Cell, Notebook } from "../kit/Notebook";
import { At, Chip, Heading, Note, Panel, Rows, Term, VarBox } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pop, ramp, useT, window01 } from "../time";

/** 13. Splitting code into cells, and comments (16:00 - 17:06) */
export const Ch13: React.FC = () => (
  <>
    <WhyCells />
    <SharedMemory />
    <FreshEnvironment />
    <StaleValue />
    <ReadOut />
  </>
);

/* ------------------------------------------------------------------ */
/* 100 lines of code, one mistake at line 91                            */
/* ------------------------------------------------------------------ */

const PITCH = 12;

const HundredLines: React.FC = () => {
  const t = useT();
  const split = fade(t, 971.6, 0.8);
  const sweep = Math.floor(ramp(t, 968.8, 970.9) * 91);
  const sweepOn = t >= 968.8 ? 1 - fade(t, 971.3, 0.5) : 0;
  const errorOn = fade(t, 966.5, 0.3);
  const findLit = window01(t, 974.2, 975.7, 0.25);
  const runLit = fade(t, 975.8, 0.3);
  const lineY = (i: number) => {
    const r = i % 50;
    return r * PITCH + Math.floor(r / 10) * PITCH * split;
  };
  const colX = (i: number) => (i < 50 ? 0 : 370);
  const groupH = 10 * PITCH;
  return (
    <div style={{ position: "relative", width: 720, height: 660, direction: "ltr" }}>
      {/* Cell frames */}
      {split > 0
        ? Array.from({ length: 10 }).map((_, g) => {
            const isError = g === 9;
            const color = isError
              ? runLit > 0
                ? W2.good
                : findLit > 0
                  ? W2.bad
                  : W2.py
              : W2.py;
            const strong = isError ? Math.max(findLit, runLit) : 0;
            return (
              <div
                key={g}
                style={{
                  position: "absolute",
                  left: (g < 5 ? 0 : 370) + 38,
                  top: (g % 5) * (groupH + PITCH * split) - 6,
                  width: 290,
                  height: groupH + 4,
                  borderRadius: 10,
                  border: `2.5px solid ${color}`,
                  opacity: split * (isError ? 1 : 0.55),
                  background: strong > 0 ? `${color}22` : "rgba(255,255,255,0.03)",
                  boxShadow: strong > 0 ? `0 0 ${strong * 26}px ${color}99` : undefined,
                }}
              />
            );
          })
        : null}
      {/* The lines */}
      {Array.from({ length: 100 }).map((_, i) => {
        const isError = i === 90;
        const swept = i < sweep && sweepOn > 0;
        const base = "rgba(255,255,255,0.24)";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: colX(i) + 50,
              top: lineY(i),
              width: 80 + ((i * 53) % 170),
              height: 7,
              borderRadius: 4,
              background: isError && errorOn > 0 ? W2.bad : swept ? W2.py : base,
              opacity: isError ? 1 : swept ? 0.35 + 0.65 * sweepOn : 1,
              boxShadow: isError && errorOn > 0 ? `0 0 ${errorOn * 14}px ${W2.bad}` : undefined,
            }}
          />
        );
      })}
      {/* Line numbers */}
      {[0, 49, 50, 99].map((i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: colX(i),
            top: lineY(i) - 12,
            width: 42,
            textAlign: "right",
            fontFamily: MONO,
            fontSize: 24,
            color: W2.muted,
          }}
        >
          {i + 1}
        </span>
      ))}
      {/* The mistake */}
      {errorOn > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 370 + 50 + 104,
            top: lineY(90) - 24,
            opacity: errorOn,
            transform: `scale(${0.8 + 0.2 * pop(t, 966.5, 0.45)})`,
            transformOrigin: "left center",
          }}
        >
          <Chip color={W2.bad} solid size={30}>
            <Icon name="warning" size={32} color={W2.ink} /> שורה 91
          </Chip>
        </div>
      ) : null}
      {/* Run only this cell */}
      {runLit > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 370 + 38 + 290 - 34,
            top: 4 * (groupH + PITCH) + groupH - 40,
            width: 68,
            height: 68,
            borderRadius: 34,
            background: W2.good,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: runLit,
            transform: `scale(${pop(t, 975.8, 0.45)})`,
            boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
          }}
        >
          <Icon name="play" size={38} color={W2.ink} fill={W2.ink} />
        </div>
      ) : null}
    </div>
  );
};

const WhyCells: React.FC = () => (
  <Beat from={964.1} to={978.3}>
    <Heading at={964.2} color={W2.py}>
      למה לחלק את הקוד לתאים?
    </Heading>
    <At x={80} y={225} w={830}>
      <Panel at={964.3} color={W2.muted} height={790} pad={30}>
        <Appear at={965.4}>
          <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 24 }}>
            100 שורות קוד
          </div>
        </Appear>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <HundredLines />
        </div>
      </Panel>
    </At>

    <At x={980} y={250} w={860} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <Note at={966.5} out={971.2} tone="warn" icon="warning" size={38}>
        טעות בשורה <b>91</b>
      </Note>
      <Note at={968.6} out={971.2} tone="tip" icon="repeat" size={38}>
        לא תמיד נרצה להריץ מחדש את <b>כל</b> הפעולות
      </Note>
    </At>
    <At x={980} y={250} w={860} style={{ display: "flex", flexDirection: "column", gap: 44, alignItems: "flex-start" }}>
      <Term he="חלוקה לתאים" en="Cells" at={971.7} size={46} color={W2.py} />
      <Rows
        size={40}
        gap={30}
        width={860}
        items={[
          { at: 972.6, icon: "eye", color: W2.teal, text: <span>משפרת את <b>הקריאות</b></span> },
          { at: 974.2, icon: "warning", color: W2.bad, text: <span>מקלה על <b>איתור שגיאות</b></span> },
          { at: 975.6, icon: "play", color: W2.good, text: <span>מריצים <b>רק את החלק הדרוש</b></span> },
        ]}
      />
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ */
/* Three cells and one working memory                                   */
/* ------------------------------------------------------------------ */

const NB_X = 70;
const NB_Y = 190;
const NB_SIZE = 46;
const NB_W = 1070;
const SIDE_X = 1200;
const SIDE_W = 650;

const Memory: React.FC<{
  at: number;
  title?: string;
  dashed?: boolean;
  children?: React.ReactNode;
}> = ({ at, title = "זיכרון העבודה", dashed, children }) => (
  <At x={SIDE_X} y={NB_Y} w={SIDE_W}>
    <Panel at={at} title={title} color={W2.violet} icon="ram" height={370} dashed={dashed}>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 70,
          direction: "ltr",
          height: 250,
          paddingTop: 24,
        }}
      >
        {children}
      </div>
    </Panel>
  </At>
);

const SideNotes: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <At x={SIDE_X} y={NB_Y + 400} w={SIDE_W} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
    {children}
  </At>
);

const SharedMemory: React.FC = () => (
  <Beat from={978.3} to={991.6}>
    <At x={NB_X} y={NB_Y}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={NB_W}
        size={NB_SIZE}
        cells={[
          {
            lines: [{ code: "x = 10", at: 979.7, dur: 0.7 }],
            run: 981.0,
            count: 1,
            focus: [[978.4, 981.3]],
          },
          {
            lines: [{ code: "y = x * 2", at: 983.2, dur: 1.3 }],
            run: 985.3,
            count: 2,
            focus: [[981.5, 985.7]],
          },
          {
            lines: [{ code: "print(y)", at: 987.2, dur: 0.6 }],
            run: 988.1,
            count: 3,
            out: [{ at: 988.6, text: "20" }],
            focus: [[985.9, 989.3]],
          },
        ]}
      />
    </At>
    <Memory at={978.5}>
      <VarBox name="x" values={[{ v: "10", at: 981.3 }]} at={981.2} color={W2.py} size={68} />
      <VarBox name="y" values={[{ v: "20", at: 985.6 }]} at={985.5} color={W2.teal} size={68} />
    </Memory>
    <SideNotes>
      <Note at={989.4} tone="violet" icon="share" size={34}>
        כל התאים חולקים <b>זיכרון עבודה</b> אחד
      </Note>
    </SideNotes>
  </Beat>
);

const FreshEnvironment: React.FC = () => (
  <Beat from={991.6} to={996.5}>
    <At x={NB_X} y={NB_Y}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={NB_W}
        size={NB_SIZE}
        cells={[
          { lines: [{ code: "x = 10" }] },
          {
            lines: [{ code: "y = x * 2" }],
            run: 994.5,
            count: 1,
            out: [{ at: 995.5, text: "NameError: name 'x' is not defined", error: true }],
            focus: [[992.6, 996.6]],
          },
          { lines: [{ code: "print(y)" }] },
        ]}
      />
    </At>
    <Memory at={991.6} dashed>
      <span style={{ fontFamily: HE, fontSize: 38, color: W2.muted, direction: "rtl" }}>
        סביבה חדשה: ריק
      </span>
    </Memory>
    <SideNotes>
      <Note at={991.9} tone="tip" icon="refresh" size={32}>
        מריצים את תא 2 <b>לפני</b> תא 1
      </Note>
      <Note at={995.5} tone="warn" icon="warning" size={32}>
        שגיאה: <C>x</C> עדיין לא קיים בזיכרון
      </Note>
    </SideNotes>
  </Beat>
);

const RUNTIME_MENU = [
  "Run all",
  "Run before",
  "-",
  "Restart session",
  "Restart session and run all",
  "-",
  "Change runtime type",
];

const StaleValue: React.FC = () => {
  const t = useT();
  const changed = t >= 997.3;
  const restarted = t >= 1004.7;
  const cells: Cell[] = [
    {
      lines: changed ? [{ code: "x = 50", at: 997.3, dur: 0.6 }] : [{ code: "x = 10" }],
      run: restarted ? 1004.75 : changed ? 998.3 : 0,
      pointer: !restarted && changed,
      count: restarted ? 1 : changed ? 4 : 1,
      focus: [[996.9, 998.9]],
    },
    {
      lines: [{ code: "y = x * 2" }],
      run: restarted ? 1004.95 : 0,
      pointer: false,
      count: 2,
      focus: [[999.0, 1001.6]],
    },
    {
      lines: [{ code: "print(y)" }],
      run: restarted ? 1005.15 : 0,
      pointer: false,
      count: 3,
      out: [{ at: 0, text: t < 1005.5 ? "20" : "100" }],
    },
  ];
  return (
    <Beat from={996.5} to={1010.5}>
      <At x={NB_X} y={NB_Y}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={NB_W}
          size={NB_SIZE}
          cells={cells}
          menus={[
            {
              name: "Runtime",
              items: RUNTIME_MENU,
              open: 1002.9,
              close: 1004.7,
              pick: "Restart session and run all",
              pickAt: 1004.1,
            },
          ]}
        />
      </At>
      <Memory at={996.4}>
        <VarBox
          name="x"
          values={[
            { v: "10", at: 0 },
            { v: "50", at: 998.5 },
          ]}
          at={996.4}
          color={W2.py}
          size={68}
        />
        <VarBox
          name="y"
          values={[
            { v: "20", at: 0 },
            { v: "100", at: 1005.2 },
          ]}
          at={996.4}
          color={W2.teal}
          size={68}
        />
      </Memory>
      <SideNotes>
        <Note at={996.7} tone="tip" icon="code" size={30}>
          משנים את <C>x</C>, בלי להריץ מחדש את תא 2
        </Note>
        <Note at={1000.1} tone="warn" icon="warning" size={30}>
          <C>y</C> <b>לא מתעדכן</b> אוטומטית
        </Note>
        <Note at={1001.9} tone="good" icon="refresh" size={30}>
          בסיום: <C>Restart session and run all</C>
        </Note>
        <Note at={1004.9} tone="py" icon="hash" size={30}>
          גם ב-Python: הערות, כותרות ורווחים לפי כללי הקורס
        </Note>
      </SideNotes>
    </Beat>
  );
};

/* ------------------------------------------------------------------ */
/* Read-out: three separate cells                                       */
/* ------------------------------------------------------------------ */

const Step: React.FC<{
  n: number;
  en: string;
  he: string;
  at: number;
  until: number;
  color: string;
}> = ({ n, en, he, at, until, color }) => {
  const t = useT();
  const lit = window01(t, at, until, 0.25);
  return (
    <Appear at={at} dx={40} dy={0}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          background: W2.surface,
          border: `2.5px solid ${color}`,
          borderRadius: 22,
          padding: "18px 26px",
          boxShadow: lit > 0 ? `0 0 ${lit * 34}px ${color}99` : "0 12px 30px rgba(0,0,0,0.3)",
          opacity: 0.6 + 0.4 * Math.max(lit, 1 - fade(t, until, 0.3)),
        }}
      >
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: color,
            color: W2.ink,
            fontSize: 38,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {n}
        </span>
        <span style={{ fontSize: 36, fontWeight: 600, flex: 1 }}>{he}</span>
        <span dir="ltr" style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color }}>
          {en}
        </span>
      </div>
    </Appear>
  );
};

const ReadOut: React.FC = () => (
  <Beat from={1010.5} to={1026.0}>
    <At x={NB_X} y={150}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={NB_W}
        size={38}
        cells={[
          {
            lines: [
              { code: "# 1. Create variables", hl: [[1012.6, 1015.2]] },
              { code: "x = 10", hl: [[1015.3, 1017.2]] },
            ],
            run: 0,
            pointer: false,
            count: 1,
          },
          {
            lines: [
              { code: "# 2. Calculate", hl: [[1017.4, 1019.3]] },
              { code: "y = x * 2", hl: [[1019.4, 1021.8]] },
            ],
            run: 0,
            pointer: false,
            count: 2,
          },
          {
            lines: [
              { code: "# 3. Examine", hl: [[1022.0, 1024.1]] },
              { code: "print(y)", hl: [[1024.2, 1025.8]] },
            ],
            run: 0,
            pointer: false,
            count: 3,
            out: [{ at: 0, text: "20" }],
          },
        ]}
      />
    </At>
    <At x={SIDE_X} y={770} w={SIDE_W}>
      <Note at={1011.6} tone="py" icon="hash" size={32}>
        כותרת משנה בכל תא: סולמית, מספר ומילת פעולה
      </Note>
    </At>
    <At x={SIDE_X} y={160} w={SIDE_W} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <Appear at={1010.7} style={{ marginBottom: 30 }}>
        <div style={{ fontSize: 48, fontWeight: 700 }}>שלושה תאים נפרדים</div>
        <div style={{ width: 200, height: 6, borderRadius: 3, background: W2.py, marginTop: 10 }} />
      </Appear>
      <Step n={1} he="יצירת משתנים" en="Create" at={1012.6} until={1017.3} color={W2.py} />
      <Step n={2} he="חישוב" en="Calculate" at={1017.4} until={1021.9} color={W2.teal} />
      <Step n={3} he="בדיקה" en="Examine" at={1022.0} until={1026.5} color={W2.good} />
    </At>
  </Beat>
);
