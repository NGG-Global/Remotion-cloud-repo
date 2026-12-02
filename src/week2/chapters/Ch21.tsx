import React from "react";
import { MONO } from "../fonts";
import { Icon, IconName } from "../kit/Icon";
import {
  Arrow,
  At,
  Badge,
  Chip,
  DataTable,
  FileCard,
  Heading,
  Panel,
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, useT } from "../time";

/** 21. Summary (24:41 - 25:26) */
export const Ch21: React.FC = () => (
  <>
    <Recap />
    <ResearchView />
  </>
);

const Item: React.FC<{
  at: number;
  icon: IconName;
  color: string;
  children: React.ReactNode;
}> = ({ at, icon, color, children }) => (
  <Appear at={at} dx={30} dy={0}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 500 }}>
      <span
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: `${color}22`,
          border: `2px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon name={icon} size={34} color={color} />
      </span>
      <span>{children}</span>
    </div>
  </Appear>
);

const Mono: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = W2.muted,
}) => (
  <span
    dir="ltr"
    style={{ fontFamily: MONO, fontSize: 28, color, unicodeBidi: "isolate", whiteSpace: "pre" }}
  >
    {children}
  </span>
);

const Recap: React.FC = () => (
  <Beat from={1484.1} to={1505.5}>
    <Heading at={1484.3} color={W2.teal} size={46} y={104}>
      מה למדנו השבוע
    </Heading>

    {/* 1. Colab */}
    <At x={990} y={210} w={870} h={385}>
      <Panel at={1485.3} title="Google Colab" color={W2.accent} icon="browser" height="100%" pad={24}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Item at={1487.3} icon="book" color={W2.accent}>
            המחברת <Mono>.ipynb</Mono>
          </Item>
          <Item at={1488.2} icon="ram" color={W2.violet}>
            זיכרון העבודה: המשתנים
          </Item>
          <Item at={1489.4} icon="disk" color={W2.pink}>
            האחסון המרוחק <Mono>/content</Mono>
          </Item>
        </div>
      </Panel>
    </At>

    {/* 2. Readable code, variables, types */}
    <At x={60} y={210} w={870} h={385}>
      <Panel at={1490.5} title="יסודות" color={W2.good} icon="code" height="100%" pad={24}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Item at={1491.3} icon="hash" color={W2.good}>
            קוד קריא: הערות, כותרות ורווחים
          </Item>
          <Item at={1492.6} icon="tag" color={W2.good}>
            משתנים <Mono>age = 24</Mono>
          </Item>
          <Item at={1493.6} icon="list" color={W2.good}>
            סוגי ערכים: מספר, טקסט, ערך לוגי
          </Item>
        </div>
      </Panel>
    </At>

    {/* 3. Collections */}
    <At x={990} y={625} w={870} h={385}>
      <Panel at={1495.5} title="אוספים של ערכים" color={W2.r} icon="list" height="100%" pad={24}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Item at={1496.4} icon="stats" color={W2.r}>
            R · וקטורים <Mono color={W2.r}>c(8, 9, 4, 3)</Mono>
          </Item>
          <Item at={1498.0} icon="list" color={W2.py}>
            Python · רשימות <Mono color={W2.py}>[8, 9, 4, 3]</Mono>
          </Item>
          <Item at={1498.9} icon="key" color={W2.py}>
            Python · מילונים <Mono color={W2.py}>{'{"age": 28}'}</Mono>
          </Item>
        </div>
      </Panel>
    </At>

    {/* 4. Data table to file */}
    <At x={60} y={625} w={870} h={385}>
      <Panel at={1499.8} title="טבלת נתונים, בשתי השפות" color={W2.teal} icon="table" height="100%" pad={24}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            direction: "rtl",
            marginTop: 6,
          }}
        >
          <Badge icon="table" label="בנינו טבלה" at={1500.6} color={W2.teal} size={120} />
          <Appear at={1502.0}>
            <span style={{ fontSize: 60, color: W2.muted, fontWeight: 300 }}>←</span>
          </Appear>
          <Badge icon="file" label="שמרנו כ-CSV" at={1502.3} color={W2.py} size={120} />
          <Appear at={1503.6}>
            <span style={{ fontSize: 60, color: W2.muted, fontWeight: 300 }}>←</span>
          </Appear>
          <Badge icon="download" label="הורדנו למחשב" at={1503.9} color={W2.good} size={120} />
        </div>
      </Panel>
    </At>
  </Beat>
);

const ResearchView: React.FC = () => {
  const t = useT();
  const not = fade(t, 1514.0, 0.5);
  const but = fade(t, 1516.9, 0.6);
  return (
    <Beat from={1505.5} to={1526.0}>
      <Heading at={1505.7} color={W2.teal} size={46} y={104}>
        מנקודת מבט מחקרית
      </Heading>

      {/* Participants -> rows and columns -> file */}
      <At x={1480} y={230} w={320} center>
        <Badge icon="users" label="מידע על נבדקים" at={1508.3} color={W2.accent} size={170} />
      </At>
      <Arrow from={[1450, 320]} to={[1290, 320]} at={1509.9} color={W2.muted} width={6} />
      <At x={780} y={205}>
        <DataTable
          at={1510.2}
          size={30}
          cellW={150}
          cols={[
            { name: "name", values: ["Dana", "Noa", "Amir"], color: W2.py },
            { name: "age", values: ["28", "24", "31"], color: W2.teal },
            { name: "rt", values: ["512.3", "480.1", "530.8"], color: W2.r },
          ]}
        />
      </At>
      <At x={780} y={425} w={450} center>
        <Appear at={1510.6}>
          <span style={{ fontSize: 30, fontWeight: 600 }}>שורות ועמודות</span>
        </Appear>
      </At>
      <Arrow from={[750, 320]} to={[590, 320]} at={1511.8} color={W2.muted} width={6} />
      <At x={260} y={215} w={300} center>
        <FileCard name="data.csv" at={1512.1} color={W2.good} size={150} note="להמשך עבודה" />
      </At>

      {/* The point of the lesson */}
      <At x={160} w={1600} y={520} style={{ textAlign: "center" }}>
        <div
          style={{
            fontSize: 38,
            color: W2.muted,
            opacity: not,
            transform: `translateY(${(1 - not) * 16}px)`,
          }}
        >
          המטרה אינה לזכור בעל פה את כל הפקודות
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.3,
            opacity: but,
            transform: `translateY(${(1 - but) * 20}px)`,
          }}
        >
          אלא להבין איך <span style={{ color: W2.accent }}>מידע</span> הופך ל
          <span style={{ color: W2.teal }}>נתונים</span>
          <br />
          שאפשר לעבוד איתם באופן שיטתי
        </div>
      </At>

      {/* Try it yourselves */}
      <At x={0} w={1920} y={830} center style={{ gap: 28, direction: "rtl" }}>
        <Appear at={1521.7}>
          <span style={{ fontSize: 44, fontWeight: 700 }}>נסו בעצמכם:</span>
        </Appear>
        <Appear at={1522.8} scale>
          <Chip color={W2.accent} size={36}>
            <Icon name="tag" size={38} color={W2.accent} /> ליצור משתנים
          </Chip>
        </Appear>
        <Appear at={1523.9} scale>
          <Chip color={W2.r} size={36}>
            <Icon name="calc" size={38} color={W2.r} /> לבצע חישובים
          </Chip>
        </Appear>
        <Appear at={1524.8} scale>
          <Chip color={W2.teal} size={36}>
            <Icon name="table" size={38} color={W2.teal} /> לבנות טבלה
          </Chip>
        </Appear>
      </At>
    </Beat>
  );
};
