import React from "react";
import { MONO } from "../fonts";
import { C } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import { At, Badge, Heading, Note, Panel } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, pop, useT } from "../time";

/** 12. Python: a little history, and print (15:12 - 16:00) */
export const Ch12: React.FC = () => (
  <>
    <History />
    <PrintDemo />
  </>
);

const History: React.FC = () => {
  const t = useT();
  return (
    <Beat from={916.0} to={931.5}>
      <Heading at={916.1} color={W2.py}>
        Python: מאין היא הגיעה?
      </Heading>

      <At x={1080} y={290} w={760}>
        <Panel at={916.2} color={W2.py} height={470} pad={34}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <Appear at={917.5} scale>
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  background: `${W2.py}22`,
                  border: `3px solid ${W2.py}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="user" size={72} color={W2.py} />
              </div>
            </Appear>
            <Appear at={917.7}>
              <div dir="ltr" style={{ fontSize: 52, fontWeight: 700 }}>
                Guido van Rossum
              </div>
            </Appear>
            <Appear at={919.0} style={{ marginTop: 18 }}>
              <span style={{ fontSize: 34, color: W2.muted }}>
                הגרסה הראשונה פורסמה ב-
              </span>
            </Appear>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 120,
                fontWeight: 800,
                color: W2.py,
                lineHeight: 1,
                opacity: t >= 920.6 ? 1 : 0,
                transform: `scale(${pop(t, 920.6, 0.55)})`,
              }}
            >
              1991
            </div>
          </div>
        </Panel>
      </At>

      <At
        x={80}
        y={290}
        w={920}
        style={{ display: "flex", flexDirection: "column", gap: 26 }}
      >
        <Note at={921.7} tone="py" icon="eye" size={38}>
          נועדה להיות <b>קריאה ונוחה לשימוש</b>
        </Note>
        <Note at={925.0} tone="py" icon="users" size={38}>
          <b>קהילה גדולה</b> מפתחת עבורה חבילות
        </Note>
        <Appear at={928.1} style={{ marginTop: 14 }}>
          <span style={{ fontSize: 34, color: W2.muted }}>
            וכך היא נשארת רלוונטית ל:
          </span>
        </Appear>
      </At>
      <At
        x={80}
        y={640}
        w={920}
        style={{
          display: "flex",
          justifyContent: "space-around",
          direction: "rtl",
        }}
      >
        <Badge icon="stats" label="מחקר" at={928.8} size={150} color={W2.teal} />
        <Badge
          icon="repeat"
          label="אוטומציה"
          at={929.6}
          size={150}
          color={W2.accent}
        />
        <Badge
          icon="robot"
          label="בינה מלאכותית"
          at={930.4}
          size={150}
          color={W2.violet}
        />
      </At>
    </Beat>
  );
};

const PrintDemo: React.FC = () => (
  <Beat from={931.5} to={960.6}>
    <At x={70} y={140}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1090}
        height={850}
        size={32}
        cells={[
          {
            at: 936.2,
            lines: [
              {
                code: 'print("Hello World")',
                at: 937.4,
                dur: 1.6,
                hl: [[949.3, 950.75]],
              },
            ],
            run: 939.7,
            count: 1,
            out: [{ at: 940.1, text: "Hello World" }],
          },
          {
            at: 940.4,
            lines: [
              { code: "print(25)", at: 941.0, dur: 0.6, hl: [[950.8, 952.65]] },
            ],
            run: 941.9,
            count: 2,
            out: [{ at: 942.3, text: "25" }],
          },
          {
            at: 942.5,
            lines: [
              {
                code: 'print("Age:", 25)',
                at: 943.4,
                dur: 1.5,
                hl: [[952.7, 955.5]],
              },
            ],
            run: 945.4,
            count: 3,
            out: [{ at: 945.8, text: "Age: 25" }],
          },
          {
            at: 946.0,
            lines: [
              { code: "age = 25", at: 946.4, dur: 0.6, hl: [[955.6, 958.1]] },
              { code: "print(age)", at: 947.3, dur: 0.7, hl: [[958.2, 960.1]] },
            ],
            run: 948.4,
            count: 4,
            out: [{ at: 948.8, text: "25" }],
          },
        ]}
      />
    </At>

    <At x={1210} y={150} w={650}>
      <Note at={933.9} tone="py" icon="eye" size={34}>
        הפונקציה <C>print</C> מציגה מידע <b>כפלט</b>
      </Note>
    </At>
    {/* One note per cell, level with it */}
    <At x={1210} y={318} w={650}>
      <Note at={936.4} tone="info" icon="quote" size={34}>
        <b>טקסט</b>: במירכאות, בתוך הסוגריים
      </Note>
    </At>
    <At x={1210} y={467} w={650}>
      <Note at={940.4} tone="good" icon="hash" size={34}>
        <b>מספר</b>: בלי מירכאות
      </Note>
    </At>
    <At x={1210} y={616} w={650}>
      <Note at={942.5} tone="tip" icon="list" size={34}>
        <b>טקסט ומספר יחד</b>: פסיק ביניהם
      </Note>
    </At>
    <At x={1210} y={790} w={650}>
      <Note at={946.0} tone="violet" icon="tag" size={34}>
        <b>ערך של משתנה</b>: לפי שמו
      </Note>
    </At>
  </Beat>
);
