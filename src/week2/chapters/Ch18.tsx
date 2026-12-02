import React from "react";
import { MONO } from "../fonts";
import { C, CodeCard } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import { At, Badge, Chip, Heading, Note, Panel, Rows } from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, pop, useT } from "../time";

/** 18. Meeting Pandas (21:43 - 22:27) */
export const Ch18: React.FC = () => (
  <>
    <WhatIsPandas />
    <WhyNotExcel />
    <ImportLine />
  </>
);

const WhatIsPandas: React.FC = () => {
  const t = useT();
  return (
    <Beat from={1306.2} to={1330.0}>
      <Heading at={1306.4} color={W2.py}>
        חבילה לעבודה עם נתונים בפייתון
      </Heading>

      <At x={1040} y={280} w={800}>
        <Panel at={1306.5} color={W2.py} height={300} pad={22}>
          <div
            dir="ltr"
            style={{
              fontFamily: MONO,
              fontSize: 116,
              fontWeight: 800,
              color: W2.py,
              textAlign: "center",
              lineHeight: 1.25,
              transform: `scale(${0.9 + 0.1 * pop(t, 1306.6, 0.6)})`,
            }}
          >
            pandas
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              marginTop: 18,
              fontSize: 32,
              color: W2.muted,
            }}
          >
            <Appear at={1310.3} dy={0}>
              <span>החלה להתפתח ב-</span>
            </Appear>
            <Appear at={1311.2} scale>
              <Chip mono color={W2.py} size={32}>
                2008
              </Chip>
            </Appear>
            <Appear at={1311.8} dy={0}>
              <span>על ידי</span>
            </Appear>
            <Appear at={1312.5} scale>
              <Chip mono color={W2.py} size={32}>
                Wes McKinney
              </Chip>
            </Appear>
          </div>
        </Panel>
      </At>

      <At
        x={70}
        y={325}
        w={920}
        style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-start" }}
      >
        <Badge icon="table" label="ליצור טבלאות" at={1314.1} size={124} color={W2.py} />
        <Badge icon="file" label="לקרוא קבצים" at={1315.2} size={124} color={W2.teal} />
        <Badge icon="filter" label="לסנן תצפיות" at={1316.3} size={124} color={W2.violet} />
        <Badge icon="calc" label="לבצע חישובים" at={1317.6} size={124} color={W2.pink} />
      </At>

      <At
        x={0}
        w={1920}
        y={640}
        style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}
      >
        <Appear at={1319.0} scale>
          <Chip color={W2.good} size={34}>
            <Icon name="check" size={36} color={W2.good} stroke={2.6} />
            ב-Colab היא בדרך כלל כבר מותקנת
          </Chip>
        </Appear>
        <Appear at={1321.4} scale>
          <Chip color={W2.accent} size={34}>
            אבל צריך לייבא אותה
          </Chip>
        </Appear>
      </At>

      <At x={80} y={770}>
        <Appear at={1322.8}>
          <CodeCard
            size={64}
            lines={[
              {
                code: "import pandas as pd",
                at: 1323.4,
                dur: 1.9,
                hl: [[1326.7, 1330.0]],
              },
            ]}
          />
        </Appear>
      </At>

      <At x={1010} y={760} w={830} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <Note at={1326.0} tone="py" icon="key" size={34}>
          הקיצור <C color={W2.py}>pd</C> נותן גישה לכלים של החבילה
        </Note>
        <div style={{ display: "flex", gap: 22, direction: "ltr", justifyContent: "flex-end" }}>
          <Appear at={1328.0} scale>
            <Chip mono color={W2.py} size={36}>
              pd.DataFrame
            </Chip>
          </Appear>
          <Appear at={1328.7} scale>
            <Chip mono color={W2.py} size={36}>
              pd.read_csv
            </Chip>
          </Appear>
        </div>
      </At>
    </Beat>
  );
};

const WhyNotExcel: React.FC = () => (
  <Beat from={1330.0} to={1344.4}>
    <Heading at={1330.2} color={W2.py}>
      למה להשתמש בה במקום ב-Excel?
    </Heading>

    <At x={800} y={250} w={1040}>
      <Panel at={1332.4} title="עבודה בקוד" color={W2.py} icon="code" height={480} pad={34} titleSize={38}>
        <div style={{ marginTop: 26 }}>
          <Rows
            size={40}
            gap={30}
            items={[
              { at: 1333.9, icon: "note", color: W2.py, text: "לתעד את הפעולות" },
              { at: 1335.3, icon: "repeat", color: W2.teal, text: "להריץ אותן שוב על נתונים חדשים" },
              { at: 1337.3, icon: "share", color: W2.violet, text: "לשתף את תהליך הניתוח עם חוקרים אחרים" },
            ]}
          />
        </div>
      </Panel>
    </At>

    <At x={80} y={250} w={650}>
      <Panel at={1330.9} title="Excel" color={W2.muted} icon="table" height={480} pad={34} titleSize={38}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 10 }}>
          <Icon name="table" size={220} color={W2.muted} stroke={1.2} />
          <Appear at={1340.3} scale>
            <Chip color={W2.good} size={36}>
              <Icon name="check" size={38} color={W2.good} stroke={2.6} />
              שימושי
            </Chip>
          </Appear>
        </div>
      </Panel>
    </At>

    <At x={0} w={1920} y={800} center>
      <Note at={1341.3} tone="py" icon="bolt" size={40}>
        קוד מסייע ב<b>שחזור מחקר</b> וב<b>אוטומציה</b>
      </Note>
    </At>
  </Beat>
);

const ImportLine: React.FC = () => (
  <Beat from={1344.4} to={1347.2}>
    <At x={260} y={330}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1400}
        size={60}
        cells={[
          {
            lines: [{ code: "import pandas as pd", hl: [[1344.6, 1347.2]] }],
            run: 1343.0,
            pointer: false,
            count: 1,
          },
        ]}
      />
    </At>
  </Beat>
);
