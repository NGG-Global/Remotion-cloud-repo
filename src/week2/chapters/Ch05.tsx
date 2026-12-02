import React from "react";
import { MONO } from "../fonts";
import { Icon } from "../kit/Icon";
import {
  Arrow,
  At,
  Badge,
  Chip,
  Heading,
  Note,
  Panel,
  Term,
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, pop, ramp, useT } from "../time";

/** 5. History and packages. (8:11 - 9:10) */
export const Ch05: React.FC = () => (
  <>
    <History />
    <Packages />
    <CranSite />
  </>
);

const SLOT: React.CSSProperties = {
  width: 250,
  display: "flex",
  justifyContent: "center",
};

/** A language's initial in a rounded square. */
const Letter: React.FC<{
  at: number;
  letter: string;
  color: string;
  size: number;
}> = ({ at, letter, color, size }) => {
  const t = useT();
  if (t < at) return null;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.26,
        background: color,
        color: W2.ink,
        fontSize: size * 0.66,
        fontWeight: 800,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${pop(t, at, 0.5)})`,
        boxShadow: `0 20px 50px ${color}44`,
      }}
    >
      {letter}
    </div>
  );
};

const Person: React.FC<{ at: number; he: string; en: string }> = ({
  at,
  he,
  en,
}) => (
  <Appear at={at} dx={30} dy={0}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <span
        style={{
          width: 62,
          height: 62,
          borderRadius: 31,
          background: `${W2.r}22`,
          border: `2px solid ${W2.r}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="user" size={38} color={W2.r} />
      </span>
      <span style={{ fontSize: 36, fontWeight: 600 }}>{he}</span>
      <span
        dir="ltr"
        style={{ fontSize: 28, color: W2.muted, unicodeBidi: "isolate" }}
      >
        {en}
      </span>
    </div>
  </Appear>
);

const History: React.FC = () => (
  <Beat from={498.2} to={520.7}>
    <Heading at={498.3} color={W2.r}>
      מאיפה הגיעה R?
    </Heading>

    {/* S -> R */}
    <At x={190} y={285}>
      <Letter at={505.4} letter="S" color={W2.muted} size={130} />
    </At>
    <Arrow
      from={[350, 350]}
      to={[640, 350]}
      at={505.0}
      color={W2.muted}
      width={6}
    />
    <At x={100} y={212} w={600} center>
      <Appear at={504.6}>
        <span style={{ fontSize: 32, color: W2.muted, fontWeight: 600 }}>
          בהשראת השפה הסטטיסטית S
        </span>
      </Appear>
    </At>
    <At x={670} y={260}>
      <Letter at={498.5} letter="R" color={W2.r} size={180} />
    </At>

    {/* Who, when, where */}
    <At
      x={960}
      y={222}
      w={880}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "flex-start",
      }}
    >
      <Appear at={499.3} scale>
        <Chip color={W2.r} size={32}>
          <Icon name="clock" size={34} color={W2.r} /> תחילת שנות ה-90
        </Chip>
      </Appear>
      <Person at={500.9} he="רוס איהקה" en="Ross Ihaka" />
      <Person at={501.9} he="רוברט ג׳נטלמן" en="Robert Gentleman" />
      <Appear at={503.1} scale>
        <Chip color={W2.accent} size={32}>
          <Icon name="book" size={34} color={W2.accent} /> אוניברסיטת אוקלנד
        </Chip>
      </Appear>
    </At>

    {/* What each language is for */}
    <At x={990} y={565} w={850}>
      <Panel at={507.0} title="R" color={W2.r} height={348} titleSize={38}>
        <div style={{ display: "flex", gap: 16, marginBottom: 22 }}>
          <Appear at={507.5} scale>
            <Chip color={W2.good} size={30}>
              תוכנה חופשית
            </Chip>
          </Appear>
          <Appear at={508.3} scale>
            <Chip color={W2.good} size={30}>
              קוד פתוח
            </Chip>
          </Appear>
        </div>
        <div style={{ display: "flex", justifyContent: "space-around" }}>
          <Badge
            icon="stats"
            label="סטטיסטיקה"
            at={509.9}
            size={112}
            color={W2.r}
          />
          <Badge
            icon="table"
            label="נתונים"
            at={510.9}
            size={112}
            color={W2.r}
          />
          <Badge
            icon="chart"
            label="גרפים"
            at={511.4}
            size={112}
            color={W2.r}
          />
        </div>
      </Panel>
    </At>
    <At x={80} y={565} w={850}>
      <Panel
        at={512.5}
        title="Python"
        color={W2.py}
        height={348}
        titleSize={38}
      >
        <div style={{ display: "flex", gap: 16, marginBottom: 22 }}>
          <Appear at={513.5} scale>
            <Chip color={W2.py} size={30}>
              שפה כללית יותר
            </Chip>
          </Appear>
        </div>
        <div style={{ display: "flex", justifyContent: "space-around" }}>
          <Badge
            icon="code"
            label="פיתוח תוכנה"
            at={515.5}
            size={112}
            color={W2.py}
          />
          <Badge
            icon="robot"
            label="אוטומציה"
            at={516.3}
            size={112}
            color={W2.py}
          />
        </div>
      </Panel>
    </At>

    <At x={0} w={1920} y={946} center>
      <Note at={517.5} icon="check" size={34}>
        לכל שפה יתרונות, <b>בהתאם למשימה</b>
      </Note>
    </At>
  </Beat>
);

const Packages: React.FC = () => (
  <Beat from={520.7} to={541.0}>
    <Heading at={520.8} color={W2.r}>
      חבילות
    </Heading>

    <At
      x={1040}
      y={250}
      w={800}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 30,
        alignItems: "flex-start",
      }}
    >
      <Term he="חבילה" en="Package" at={521.0} size={46} color={W2.r} />
      <Appear at={522.6}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 38,
            fontWeight: 500,
          }}
        >
          <Icon name="wrench" size={64} color={W2.accent} />
          <span>
            <b>ארגז כלים</b> שמרחיב את יכולות השפה
          </span>
        </div>
      </Appear>
    </At>

    {/* Develop once, share with everyone */}
    <At x={80} y={235} w={900} h={300}>
      <Panel at={525.3} color={W2.line} height="100%" pad={22}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 30px 0",
            height: 160,
          }}
        >
          {/* Fixed slots, so a badge does not move when the next one arrives. */}
          <div style={SLOT}>
            <Badge
              icon="users"
              label="חוקרים ומתכנתים"
              at={525.4}
              size={112}
              color={W2.r}
            />
          </div>
          <div style={SLOT}>
            <Badge
              icon="package"
              label="חבילה"
              at={527.0}
              size={112}
              color={W2.accent}
            />
          </div>
          <div style={SLOT}>
            <Badge
              icon="users"
              label="חוקרים אחרים"
              at={527.9}
              size={112}
              color={W2.good}
            />
          </div>
        </div>
        <Appear at={528.8} style={{ marginTop: 22 }}>
          <div style={{ textAlign: "center", fontSize: 30, color: W2.muted }}>
            במקום שכל חוקר יכתוב מחדש את אותם כלים
          </div>
        </Appear>
      </Panel>
    </At>
    <Arrow
      from={[736, 322]}
      to={[602, 322]}
      at={526.9}
      color={W2.accent}
      width={5}
    />
    <Arrow
      from={[464, 322]}
      to={[330, 322]}
      at={527.9}
      color={W2.good}
      width={5}
    />
    <At x={604} y={258} w={130} center>
      <Appear at={526.9}>
        <span style={{ fontSize: 30, color: W2.accent, fontWeight: 600 }}>
          מפתחים
        </span>
      </Appear>
    </At>
    <At x={332} y={258} w={130} center>
      <Appear at={527.9}>
        <span style={{ fontSize: 30, color: W2.good, fontWeight: 600 }}>
          משתפים
        </span>
      </Appear>
    </At>

    <At x={990} y={610} w={850}>
      <Panel
        at={531.8}
        title="R מגיעה עם"
        color={W2.r}
        icon="package"
        height={270}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            marginTop: 26,
          }}
        >
          <Appear at={532.9} scale>
            <Chip mono solid color={W2.r} size={46}>
              base
            </Chip>
          </Appear>
          <Appear at={533.6}>
            <span style={{ fontSize: 44, color: W2.muted, fontWeight: 300 }}>
              +
            </span>
          </Appear>
          <Appear at={533.9} scale>
            <Chip color={W2.r} size={34}>
              חבילות סטנדרטיות נוספות
            </Chip>
          </Appear>
        </div>
      </Panel>
    </At>
    <At x={80} y={610} w={850}>
      <Panel at={535.7} color={W2.accent} height={270}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 34,
            height: "100%",
          }}
        >
          <span
            dir="ltr"
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: W2.accent,
              lineHeight: 1,
            }}
          >
            CRAN
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Appear at={536.5}>
              <span style={{ fontSize: 38, fontWeight: 600 }}>
                מאגר מרכזי של חבילות R
              </span>
            </Appear>
            <div style={{ display: "flex", gap: 12 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Appear key={i} at={536.9 + i * 0.12} scale>
                  <Icon name="package" size={52} color={W2.accentSoft} />
                </Appear>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </At>

    <At x={0} w={1920} y={925} center>
      <Note at={538.6} tone="good" icon="check" size={34}>
        השבוע <b>אין צורך להתקין</b> חבילות נוספות
      </Note>
    </At>
  </Beat>
);

const URL = "https://cran.r-project.org/";

const CranSite: React.FC = () => {
  const t = useT();
  const typed = Math.floor(ramp(t, 542.3, 548.6) * URL.length);
  const done = typed >= URL.length;
  const loaded = ramp(t, 548.7, 549.3);
  return (
    <Beat from={541.0} to={550.4}>
      <Heading at={541.1} color={W2.r}>
        האתר של CRAN
      </Heading>
      <At x={260} y={250} w={1400} h={640}>
        <Appear at={541.2} style={{ height: "100%" }}>
          <div
            dir="ltr"
            style={{
              height: "100%",
              background: "#ffffff",
              borderRadius: 26,
              overflow: "hidden",
              boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "22px 30px",
                background: "#e9edf3",
                borderBottom: "1.5px solid #cfd6e1",
              }}
            >
              <div style={{ display: "flex", gap: 10 }}>
                {["#f87171", "#fbbf24", "#4ade80"].map((c) => (
                  <span
                    key={c}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      background: c,
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: "#ffffff",
                  border: `3px solid ${done ? "#cfd6e1" : "#1a73e8"}`,
                  borderRadius: 40,
                  padding: "14px 30px",
                  fontFamily: MONO,
                  fontSize: 50,
                  fontWeight: 600,
                  color: "#202124",
                  whiteSpace: "pre",
                }}
              >
                <Icon name="lock" size={42} color="#5f6b7a" />
                <span>
                  {URL.slice(0, typed)}
                  {done ? null : (
                    <span
                      style={{
                        display: "inline-block",
                        width: 3,
                        height: 50,
                        background: "#1a73e8",
                        verticalAlign: "middle",
                      }}
                    />
                  )}
                </span>
              </div>
            </div>
            <div style={{ flex: 1, position: "relative" }}>
              {/* The empty page, before the address is entered. */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  padding: "50px 70px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 30,
                  opacity: 1 - loaded,
                }}
              >
                {[0.42, 0.9, 0.82, 0.86, 0.6].map((w, i) => (
                  <span
                    key={i}
                    style={{
                      height: i === 0 ? 46 : 26,
                      width: `${w * 100}%`,
                      borderRadius: 13,
                      background: "#e9edf3",
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 18,
                  color: "#202124",
                  opacity: loaded,
                }}
              >
                <span
                  style={{
                    fontSize: 130,
                    fontWeight: 800,
                    color: "#276dc3",
                    lineHeight: 1,
                  }}
                >
                  CRAN
                </span>
                <span style={{ fontSize: 40, color: "#5f6b7a" }}>
                  The Comprehensive R Archive Network
                </span>
              </div>
            </div>
          </div>
        </Appear>
      </At>
      <At x={0} w={1920} y={925} center>
        <Note at={542.2} tone="info" icon="package" size={34}>
          CRAN: המאגר המרכזי של חבילות R
        </Note>
      </At>
    </Beat>
  );
};
