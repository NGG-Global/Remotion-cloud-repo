import React from "react";
import { HE, MONO } from "../fonts";
import { C, CodeLine } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Cell, ClickHere, Notebook } from "../kit/Notebook";
import { At, Chip, Heading, KeyCap, Note, Rows } from "../kit/Parts";
import { NB, W2 } from "../theme";
import { Appear, Beat, fade, glide, pulse, ramp, useT } from "../time";

/** 2. Opening Python and R notebooks (2:01 - 4:14) */
export const Ch02: React.FC = () => (
  <>
    <OpenNotebook />
    <FirstRun />
    <Shortcuts />
    <RNotebook />
    <ThreeRCells />
    <RunOrder />
    <Recap />
  </>
);

const FILE_MENU = [
  "New notebook in Drive",
  "Open notebook",
  "-",
  "Save",
  "Download",
];
const RUNTIME_MENU = [
  "Run all",
  "Run before",
  "-",
  "Restart session",
  "Restart session and run all",
  "-",
  "Change runtime type",
];

/** The part of `text` typed between seconds `a` and `b`. */
const typed = (text: string, t: number, a: number, b: number): string =>
  text.slice(0, Math.floor(ramp(t, a, b) * text.length));

/** A notebook title while it is being renamed from `from` to `to`. */
const renamed = (
  from: string,
  to: string,
  t: number,
  a: number,
  b: number,
): string => {
  if (t < a - 0.6) return from;
  if (t >= b + 0.3) return to;
  return `${typed(to, t, a, b)}|`;
};

/* ------------------------------------------------------------------ B1 */

const Browser: React.FC<{
  url: string;
  tab: string;
  width: number;
  bodyHeight: number;
  children: React.ReactNode;
}> = ({ url, tab, width, bodyHeight, children }) => (
  <div
    style={{
      width,
      borderRadius: 20,
      overflow: "hidden",
      background: "#fff",
      boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08)",
      direction: "ltr",
      textAlign: "left",
    }}
  >
    <div
      style={{
        height: 48,
        background: "#dee1e6",
        display: "flex",
        alignItems: "flex-end",
        paddingLeft: 18,
        gap: 14,
      }}
    >
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <span
          key={c}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            background: c,
            alignSelf: "center",
          }}
        />
      ))}
      <div
        style={{
          marginLeft: 10,
          height: 38,
          minWidth: 280,
          background: "#fff",
          borderRadius: "12px 12px 0 0",
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          fontFamily: HE,
          fontSize: 22,
          color: NB.text,
        }}
      >
        {tab}
      </div>
    </div>
    <div
      style={{
        height: 62,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 18px",
        borderBottom: `1.5px solid ${NB.border}`,
      }}
    >
      <Icon name="refresh" size={28} color={NB.muted} />
      <div
        style={{
          flex: 1,
          height: 44,
          borderRadius: 22,
          background: "#f1f3f4",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 20px",
          fontFamily: MONO,
          fontSize: 27,
          fontWeight: 500,
          color: NB.text,
        }}
      >
        <Icon name="lock" size={24} color={NB.muted} />
        {url}
      </div>
    </div>
    <div style={{ height: bodyHeight, position: "relative", overflow: "hidden" }}>
      {children}
    </div>
  </div>
);

const Welcome: React.FC = () => {
  const t = useT();
  const signedIn = t >= 130.8;
  const press = pulse(t, 132.2, 0.4);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#f8f9fb",
        opacity: 1 - fade(t, 132.6, 0.35),
        fontFamily: HE,
        color: NB.text,
      }}
    >
      <div style={{ position: "absolute", right: 28, top: 22 }}>
        {signedIn ? (
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              background: NB.blue,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${0.7 + 0.3 * fade(t, 130.8, 0.3)})`,
            }}
          >
            <Icon name="user" size={32} color="#fff" />
          </div>
        ) : (
          <div
            style={{
              background: NB.blue,
              color: "#fff",
              fontSize: 24,
              fontWeight: 600,
              borderRadius: 8,
              padding: "10px 24px",
            }}
          >
            Sign in
          </div>
        )}
        <ClickHere at={130.6} size={34} style={{ left: 40, top: 30 }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 96,
          width: 750,
          background: "#fff",
          borderRadius: 16,
          border: `1.5px solid ${NB.border}`,
          boxShadow: "0 16px 40px rgba(0,0,0,0.14)",
          padding: "26px 34px 30px",
          opacity: fade(t, 126.0, 0.4),
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 600, marginBottom: 18 }}>
          Open notebook
        </div>
        <div
          style={{
            display: "flex",
            gap: 30,
            fontSize: 22,
            color: NB.muted,
            borderBottom: `1.5px solid ${NB.border}`,
            paddingBottom: 12,
          }}
        >
          <span style={{ color: NB.blue, fontWeight: 600 }}>Recent</span>
          <span>Google Drive</span>
          <span>Upload</span>
        </div>
        {[0.62, 0.48, 0.55].map((w, i) => (
          <div
            key={i}
            style={{
              height: 16,
              width: `${w * 100}%`,
              background: "#e8eaed",
              borderRadius: 8,
              marginTop: 26,
            }}
          />
        ))}
        <div style={{ position: "relative", display: "inline-block", marginTop: 36 }}>
          <div
            style={{
              background: NB.blue,
              color: "#fff",
              fontSize: 28,
              fontWeight: 600,
              borderRadius: 10,
              padding: "12px 28px",
              transform: `scale(${1 - press * 0.06})`,
              boxShadow:
                t > 131.3
                  ? `0 0 0 ${6 + press * 8}px rgba(26,115,232,0.25)`
                  : undefined,
            }}
          >
            + New notebook
          </div>
          <ClickHere at={132.2} size={36} style={{ left: 150, top: 34 }} />
        </div>
      </div>
    </div>
  );
};

const OpenNotebook: React.FC = () => {
  const t = useT();
  const name = renamed("Untitled0.ipynb", "week2_python.ipynb", t, 143.3, 146.6);
  const url = typed("colab.research.google.com", t, 126.4, 129.4);
  return (
    <Beat from={125.5} to={148.2}>
      <Heading at={125.6}>פותחים מחברת חדשה</Heading>
      <At x={70} y={222}>
        <Browser
          url={url}
          tab={t < 132.6 ? "Colab" : name.replace("|", "")}
          width={1130}
          bodyHeight={540}
        >
          <div style={{ opacity: fade(t, 132.6, 0.4) }}>
            <Notebook
              lang="py"
              name={name}
              width={1130}
              height={540}
              size={32}
              style={{ borderRadius: 0, boxShadow: "none" }}
              menus={[
                {
                  name: "File",
                  items: FILE_MENU,
                  open: 134.4,
                  close: 137.0,
                  pick: "New notebook in Drive",
                  pickAt: 136.1,
                },
              ]}
              cells={[{ lines: [{ code: "" }] }]}
            />
          </div>
          <Welcome />
          <ClickHere at={141.9} size={36} style={{ left: 170, top: 30 }} />
        </Browser>
      </At>
      <At x={1250} y={226} w={610} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Rows
          size={32}
          gap={16}
          items={[
            {
              at: 125.8,
              icon: "globe",
              text: <C>colab.research.google.com</C>,
            },
            { at: 130.0, icon: "user", text: "מתחברים לחשבון Google" },
            {
              at: 131.3,
              icon: "file",
              text: (
                <span>
                  לוחצים <C>New notebook</C>
                </span>
              ),
            },
          ]}
        />
        <Note at={133.0} tone="info" size={30} icon="list">
          אפשר גם דרך התפריט: <C>File → New notebook in Drive</C>
        </Note>
        <Note at={137.2} tone="py" size={30} icon="code">
          מחברת חדשה היא מחברת <b>Python</b> כברירת מחדל
        </Note>
        <Note at={140.9} tone="tip" size={30} icon="tag">
          לוחצים על השם בראש המסך ומשנים אותו:
          <div style={{ marginTop: 8 }}>
            <C>{t < 142.7 ? "Untitled0.ipynb" : name}</C>
          </div>
        </Note>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ B2 */

const Spinner: React.FC<{ size?: number; color?: string }> = ({
  size = 40,
  color = W2.r,
}) => {
  const t = useT();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ transform: `rotate(${t * 300}deg)`, flexShrink: 0 }}
    >
      <circle cx={12} cy={12} r={9} fill="none" stroke={`${color}44`} strokeWidth={3} />
      <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
};

/** One line of the cell and the line of output it produced. */
const Maps: React.FC<{
  at: number;
  code: string;
  out: string;
  label: string;
  color?: string;
}> = ({ at, code, out, label, color = W2.good }) => (
  <Appear at={at}>
    <div
      style={{
        background: W2.surface,
        border: `2px solid ${color}`,
        borderRadius: 20,
        padding: "12px 26px 14px",
      }}
    >
      <div style={{ fontSize: 30, color, fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div
        dir="ltr"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          fontFamily: MONO,
          fontSize: 36,
        }}
      >
        <span style={{ fontWeight: 600 }}>
          <CodeLine code={code} dark />
        </span>
        <span style={{ color, fontSize: 40 }}>→</span>
        <span style={{ color: W2.text, fontWeight: 700 }}>{out}</span>
      </div>
    </div>
  </Appear>
);

/** Where the run button of the first cell sits, inside the notebook's box. */
const WAIT_X = 20;
const WAIT_Y = 206;

const FirstRun: React.FC = () => {
  const t = useT();
  const waiting = t >= 157.7 && t < 163.2;
  return (
    <Beat from={148.2} to={170.6}>
      <Heading at={148.3}>כותבים קוד ומריצים</Heading>
      <At x={70} y={222}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={1130}
          size={38}
          connectAt={162.1}
          cells={[
            {
              lines: [
                { code: 'print("hello from Python")', at: 149.6, dur: 3.0 },
                { code: "2 + 2", at: 153.7, dur: 1.4 },
              ],
              run: 163.1,
              pointer: false,
              count: 1,
              out: [{ at: 163.6, text: "hello from Python\n4" }],
              focus: [[148.4, 170.4]],
            },
          ]}
        />
        {/* The click on the run button, and the wait for the runtime. */}
        <ClickHere at={157.5} size={38} style={{ left: 44, top: 232 }} />
        {waiting ? (
          <div style={{ position: "absolute", left: WAIT_X, top: WAIT_Y }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                background: NB.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Spinner size={32} color="#ffffff" />
            </div>
          </div>
        ) : null}
      </At>
      <At x={70} y={732} w={1130} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Maps at={163.9} code={'print("hello from Python")'} out="hello from Python" label="print מדפיס את הטקסט" />
        <Maps at={165.4} code="2 + 2" out="4" label="ערך השורה האחרונה מוצג גם בלי print" color={W2.accent} />
      </At>
      <At x={1250} y={226} w={610} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Note at={156.0} size={32} icon="play">
          כפתור ההפעלה נמצא <b>משמאל לתא</b>
        </Note>
        <Appear at={159.3} out={163.4}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              background: W2.surface,
              border: `2px solid ${W2.r}`,
              borderRadius: 18,
              padding: "18px 24px",
              fontSize: 32,
              lineHeight: 1.35,
            }}
          >
            <Spinner size={46} />
            <div>
              מתחבר לסביבת ההרצה…
              <div style={{ fontSize: 26, color: W2.muted }}>
                בהרצה הראשונה זה עשוי לקחת כמה שניות
              </div>
            </div>
          </div>
        </Appear>
        <Note at={163.6} tone="good" size={32} icon="check">
          הפלט מופיע <b>מתחת לתא</b>
        </Note>
        <Note at={165.2} tone="tip" size={32} icon="eye">
          גם התוצאה <C>4</C> מוצגת, אף שלא השתמשנו ב-<C>print</C> בשורה האחרונה
        </Note>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ B3 */

/** Two small cells; the focus ring shows where the shortcut leaves you. */
const MiniCells: React.FC<{ pressAt: number; move: boolean; showAt: number }> = ({
  pressAt,
  move,
  showAt,
}) => {
  const t = useT();
  const h = 62;
  const gap = 14;
  const y = move ? glide(t, pressAt + 0.25, pressAt + 0.7, 0, h + gap) : 0;
  const ran = t >= pressAt;
  return (
    <Appear at={showAt} dy={0} dx={-30}>
      <div style={{ position: "relative", width: 400, direction: "ltr" }}>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              height: h,
              marginBottom: i === 0 ? gap : 0,
              borderRadius: 12,
              background: "#f5f6f8",
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "0 16px",
              boxSizing: "border-box",
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                background: i === 0 && ran ? W2.good : "#3c4043",
                boxShadow:
                  i === 0 ? `0 0 0 ${pulse(t, pressAt, 0.5) * 10}px ${W2.good}66` : undefined,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon
                name={i === 0 && ran ? "check" : "play"}
                size={18}
                color="#fff"
                fill={i === 0 && ran ? "none" : "#fff"}
                stroke={i === 0 && ran ? 3 : 1}
              />
            </span>
            <span
              style={{
                height: 12,
                width: i === 0 ? 190 : 130,
                borderRadius: 6,
                background: "#c3cad9",
              }}
            />
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: -6,
            right: -6,
            top: -6 + y,
            height: h + 12,
            borderRadius: 16,
            border: `4px solid ${W2.accent}`,
            boxSizing: "border-box",
          }}
        />
      </div>
    </Appear>
  );
};

const ShortcutRow: React.FC<{
  y: number;
  mod: string;
  at: number;
  press: number;
  textAt: number;
  text: string;
  move: boolean;
}> = ({ y, mod, at, press, textAt, text, move }) => (
  <At x={90} y={y} w={1740} h={150} style={{ display: "flex", alignItems: "center", gap: 44 }}>
    <Appear at={at} scale>
      <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <KeyCap label={mod} wide size={70} pressAt={press} />
        <span style={{ fontSize: 56, fontWeight: 300, color: W2.muted }}>+</span>
        <KeyCap label="Enter" wide size={70} pressAt={press} />
      </div>
    </Appear>
    <Appear at={textAt} dx={30} dy={0} style={{ flex: 1 }}>
      <span style={{ fontSize: 46, fontWeight: 600 }}>{text}</span>
    </Appear>
    <MiniCells pressAt={press} move={move} showAt={textAt} />
  </At>
);

const AddCells: React.FC = () => {
  const t = useT();
  const code = fade(t, 181.4, 0.4);
  const text = fade(t, 184.9, 0.4);
  const button = (label: string, at: number): React.CSSProperties => ({
    fontFamily: HE,
    fontSize: 32,
    fontWeight: 700,
    color: t > at - 1.2 ? NB.blue : NB.text,
    background: t > at - 1.2 ? "#e8f0fe" : undefined,
    borderRadius: 10,
    padding: "6px 18px",
    transform: `scale(${1 - pulse(t, at, 0.4) * 0.08})`,
    display: "inline-block",
    position: "relative",
  });
  return (
    <div
      style={{
        width: 1040,
        height: 330,
        background: "#fff",
        borderRadius: 20,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
        direction: "ltr",
        textAlign: "left",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 26,
          padding: "14px 26px",
          borderBottom: `1.5px solid ${NB.border}`,
          background: NB.chrome,
        }}
      >
        <span style={button("code", 181.2)}>
          + Code
          <ClickHere at={181.2} size={36} style={{ left: 70, top: 30 }} />
        </span>
        <span style={button("text", 184.7)}>
          + Text
          <ClickHere at={184.7} size={36} style={{ left: 70, top: 30 }} />
        </span>
      </div>
      <div style={{ padding: "22px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            opacity: code,
            transform: `translateY(${(1 - code) * 20}px)`,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              background: "#3c4043",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Icon name="play" size={24} color="#fff" fill="#fff" stroke={1} />
          </span>
          <div
            style={{
              flex: 1,
              height: 76,
              borderRadius: 12,
              background: NB.cell,
              border: `1.5px solid ${NB.border}`,
              outline: `4px solid rgba(249,171,0,${1 - fade(t, 184.6, 0.4)})`,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              fontFamily: MONO,
              fontSize: 30,
              color: NB.muted,
            }}
          >
            <span style={{ width: 2, height: 36, background: NB.blue }} />
          </div>
        </div>
        <div
          style={{
            opacity: text,
            transform: `translateY(${(1 - text) * 20}px)`,
            marginLeft: 60,
            height: 76,
            borderRadius: 12,
            border: `1.5px dashed ${NB.border}`,
            outline: `4px solid rgba(183,156,255,${text})`,
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            fontFamily: HE,
            fontSize: 30,
            color: NB.muted,
            fontStyle: "italic",
          }}
        >
          Text
        </div>
      </div>
    </div>
  );
};

const Shortcuts: React.FC = () => (
  <Beat from={170.6} to={186.0}>
    <Heading at={170.7}>עוד דרכים להריץ ולהוסיף תאים</Heading>
    <ShortcutRow
      y={226}
      mod="Shift"
      at={171.0}
      press={173.2}
      textAt={174.0}
      text="מריץ ועובר לתא הבא"
      move
    />
    <ShortcutRow
      y={420}
      mod="Ctrl"
      at={175.8}
      press={176.9}
      textAt={177.3}
      text="מריץ ונשאר בתא"
      move={false}
    />
    <At x={90} y={620}>
      <Appear at={178.7}>
        <AddCells />
      </Appear>
    </At>
    <At x={1190} y={640} w={650} style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <Note at={178.9} tone="info" size={34} icon="code">
        <C>+ Code</C> מוסיף <b>תא קוד</b>
      </Note>
      <Note at={182.3} tone="violet" size={34} icon="note">
        <C>+ Text</C> מוסיף <b>תא טקסט</b>
      </Note>
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ B4 */

const RuntimeDialog: React.FC = () => {
  const t = useT();
  const show = fade(t, 194.9, 0.3) * (1 - fade(t, 199.0, 0.3));
  if (show <= 0) return null;
  const listOpen = fade(t, 196.2, 0.2) * (1 - fade(t, 197.6, 0.2));
  const isR = t >= 197.5;
  const save = pulse(t, 198.7, 0.4);
  return (
    <div
      style={{
        position: "absolute",
        left: 255,
        top: 170,
        width: 620,
        background: "#fff",
        borderRadius: 18,
        boxShadow: "0 30px 90px rgba(0,0,0,0.5), 0 0 0 1.5px #dfe3ea",
        padding: "30px 36px",
        opacity: show,
        transform: `scale(${0.94 + 0.06 * show})`,
        fontFamily: HE,
        color: NB.text,
        direction: "ltr",
        textAlign: "left",
        zIndex: 40,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 600 }}>Change runtime type</div>
      <div style={{ fontSize: 24, color: NB.muted, marginTop: 24, marginBottom: 8 }}>
        Runtime type
      </div>
      <div style={{ position: "relative" }}>
        <div
          style={{
            height: 64,
            borderRadius: 10,
            border: `2.5px solid ${listOpen > 0 || isR ? NB.blue : NB.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            fontSize: 32,
            fontWeight: 600,
            color: isR ? NB.blue : NB.text,
            background: isR ? "#e8f0fe" : "#fff",
          }}
        >
          {isR ? "R" : "Python 3"}
          <span style={{ fontSize: 24, color: NB.muted }}>▼</span>
        </div>
        <ClickHere at={196.2} size={36} style={{ left: 300, top: 40 }} />
        {listOpen > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 70,
              opacity: listOpen,
              background: "#fff",
              borderRadius: 10,
              border: `1.5px solid ${NB.border}`,
              boxShadow: "0 14px 30px rgba(0,0,0,0.25)",
              zIndex: 5,
              fontSize: 30,
            }}
          >
            {["Python 3", "R"].map((o) => (
              <div
                key={o}
                style={{
                  padding: "12px 20px",
                  background: o === "R" && t > 196.8 ? "#e8f0fe" : undefined,
                  color: o === "R" && t > 196.8 ? NB.blue : NB.text,
                  fontWeight: o === "R" ? 700 : 400,
                }}
              >
                {o}
              </div>
            ))}
            <ClickHere at={197.4} size={36} style={{ left: 110, top: 96 }} />
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 26, marginTop: 100, alignItems: "center" }}>
        <span style={{ fontSize: 28, color: NB.blue, fontWeight: 600 }}>Cancel</span>
        <span
          style={{
            position: "relative",
            fontSize: 28,
            fontWeight: 700,
            color: "#fff",
            background: NB.blue,
            borderRadius: 10,
            padding: "10px 30px",
            transform: `scale(${1 - save * 0.07})`,
            boxShadow: t > 197.9 ? `0 0 0 ${6 + save * 8}px rgba(26,115,232,0.25)` : undefined,
          }}
        >
          Save
          <ClickHere at={198.7} size={36} style={{ left: 60, top: 30 }} />
        </span>
      </div>
    </div>
  );
};

const RNotebook: React.FC = () => {
  const t = useT();
  const isNew = t >= 190.7;
  const name = isNew
    ? renamed("Untitled1.ipynb", "week2_R.ipynb", t, 200.9, 203.6)
    : "week2_python.ipynb";
  const cells: Cell[] = isNew
    ? [{ lines: [{ code: "" }] }]
    : [
        {
          lines: [{ code: 'print("hello from Python")' }, { code: "2 + 2" }],
          run: 0,
          pointer: false,
          count: 1,
          out: [{ at: 0, text: "hello from Python\n4" }],
        },
      ];
  return (
    <Beat from={186.0} to={210.0}>
      <Heading at={186.1} color={W2.r}>ועכשיו: מחברת R</Heading>
      <At x={70} y={222} style={{ opacity: 1 - pulse(t, 190.5, 0.45) * 0.7 }}>
        <Notebook
          lang={t >= 199.1 ? "r" : "py"}
          name={name}
          width={1130}
          height={640}
          size={40}
          menus={[
            {
              name: "File",
              items: FILE_MENU,
              open: 188.5,
              close: 190.9,
              pick: "New notebook in Drive",
              pickAt: 190.3,
            },
            {
              name: "Runtime",
              items: RUNTIME_MENU,
              open: 192.3,
              close: 194.9,
              pick: "Change runtime type",
              pickAt: 194.3,
            },
          ]}
          cells={cells}
        />
        <RuntimeDialog />
        <ClickHere at={200.3} size={38} style={{ left: 190, top: 38 }} />
      </At>
      <At x={1250} y={226} w={610} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <Rows
          size={31}
          gap={18}
          items={[
            {
              at: 186.6,
              icon: "file",
              color: W2.r,
              text: <C>File → New notebook in Drive</C>,
            },
            {
              at: 191.9,
              icon: "bolt",
              color: W2.r,
              text: <C>Runtime → Change runtime type</C>,
            },
            {
              at: 195.2,
              icon: "check",
              color: W2.r,
              text: (
                <span>
                  בשדה <C>Runtime type</C> בוחרים <C>R</C>, ואז <C>Save</C>
                </span>
              ),
            },
            {
              at: 199.6,
              icon: "tag",
              color: W2.r,
              text: (
                <span>
                  שם המחברת: <C>week2_R.ipynb</C>
                </span>
              ),
            },
          ]}
        />
        <Note at={206.0} tone="info" size={32} icon="code">
          כל מחברת משתמשת <b>במפרש המתאים</b> לשפה שנבחרה
        </Note>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ B5 */

// A value that is not printed is shown by the R kernel without the [1] prefix.
const R_VERSION = "'R version 4.x.x (…)'";

const ThreeRCells: React.FC = () => (
  <Beat from={210.0} to={220.3}>
    <Heading at={210.1} color={W2.r}>שלושה תאים במחברת R</Heading>
    <At x={70} y={222}>
      <Notebook
        lang="r"
        name="week2_R.ipynb"
        width={1130}
        size={38}
        cells={[
          {
            lines: [{ code: 'print("hello from R")' }],
            run: 214.0,
            count: 1,
            out: [{ at: 214.5, text: '[1] "hello from R"' }],
            focus: [[213.6, 215.0]],
          },
          {
            lines: [{ code: "R.version.string" }],
            run: 215.7,
            count: 2,
            out: [{ at: 216.2, text: R_VERSION }],
            focus: [[215.0, 216.6]],
          },
          {
            lines: [{ code: "getwd()" }],
            run: 217.3,
            count: 3,
            out: [{ at: 217.8, text: "'/content'" }],
            focus: [[216.6, 220.1]],
          },
        ]}
      />
    </At>
    <At x={1250} y={236} w={610} style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <Rows
        size={36}
        gap={24}
        items={[
          { at: 213.8, icon: "quote", color: W2.r, text: "הדפסת הודעה" },
          { at: 215.1, icon: "tag", color: W2.r, text: "בדיקת גרסת R" },
          { at: 216.4, icon: "folder", color: W2.r, text: "בדיקת תיקיית העבודה" },
        ]}
      />
      <Note at={218.2} tone="info" size={32} icon="folder">
        גם כאן תיקיית העבודה היא <C>/content</C>
      </Note>
    </At>
  </Beat>
);

/* ------------------------------------------------------------------ B6 */

const CODE = ["a = 1", "b = a + 1", "print(b)"];

const RunOrder: React.FC = () => {
  const t = useT();
  const rerun = t >= 228.7;
  const before = [3, 1, 2];
  const cells: Cell[] = CODE.map((code, i) =>
    rerun
      ? {
          lines: [{ code }],
          run: 229.0 + i * 0.5,
          pointer: false,
          count: i + 1,
          out: i === 2 ? [{ at: 230.3, text: "2" }] : undefined,
        }
      : {
          lines: [{ code }],
          run: 0,
          pointer: false,
          count: before[i],
          out: i === 2 ? [{ at: 0, text: "2" }] : undefined,
          focus: [[221.2 + i * 0.5, 224.5]],
        },
  );
  return (
    <Beat from={220.3} to={237.2}>
      <Heading at={220.4}>סדר ההרצה, ופתיחת מחברת שמורה</Heading>
      <At x={70} y={222}>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={1130}
          size={38}
          menus={[
            {
              name: "Runtime",
              items: RUNTIME_MENU,
              open: 225.7,
              close: 228.6,
              pick: "Restart session and run all",
              pickAt: 227.8,
            },
            {
              name: "File",
              items: FILE_MENU,
              open: 234.6,
              close: 237.0,
              pick: "Open notebook",
              pickAt: 236.1,
            },
          ]}
          cells={cells}
        />
      </At>
      <At x={1250} y={226} w={610} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Note at={220.5} tone="warn" size={31} icon="warning">
          אפשר להריץ תאים <b>שלא לפי הסדר</b>
          <div dir="ltr" style={{ display: "flex", gap: 12, marginTop: 10, justifyContent: "flex-end" }}>
            {before.map((n) => (
              <Chip key={n} mono color={W2.bad} size={26}>{`[${n}]`}</Chip>
            ))}
          </div>
        </Note>
        <Note at={223.3} tone="tip" size={31} icon="refresh">
          בסיום העבודה, בתפריט <C>Runtime</C>
          <div style={{ marginTop: 6 }}>
            <C>Restart session and run all</C>
          </div>
        </Note>
        <Note at={229.1} tone="good" size={31} icon="check">
          כך נוודא שהקוד עובד <b>מתחילתו ועד סופו</b>
          <div dir="ltr" style={{ display: "flex", gap: 12, marginTop: 10, justifyContent: "flex-end" }}>
            {[1, 2, 3].map((n) => (
              <Chip key={n} mono color={W2.good} size={26}>{`[${n}]`}</Chip>
            ))}
          </div>
        </Note>
        <Note at={232.2} tone="info" size={31} icon="folder">
          לפתיחת מחברת ששמרנו: <C>File → Open notebook</C>
        </Note>
      </At>
    </Beat>
  );
};

/* ------------------------------------------------------------------ B7 */

const Recap: React.FC = () => (
  <Beat from={237.2} to={254.6}>
    <Heading at={237.3}>להדגמה: שתי המחברות</Heading>
    <At x={70} y={240} w={850}>
      <Appear at={237.5}>
        <div style={{ marginBottom: 18 }}>
          <Chip color={W2.py} size={34} mono>Python</Chip>
        </div>
        <Notebook
          lang="py"
          name="week2_python.ipynb"
          width={850}
          size={36}
          compact
          cells={[
            {
              lines: [
                { code: 'print("hello from Python")', hl: [[239.9, 242.0]] },
                { code: "2 + 2", hl: [[242.4, 243.8]] },
              ],
              run: 0,
              pointer: false,
              count: 1,
              out: [{ at: 0, text: "hello from Python\n4" }],
            },
          ]}
        />
      </Appear>
    </At>
    <At x={990} y={240} w={870}>
      <Appear at={244.3}>
        <div style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 18 }}>
          <Chip color={W2.r} size={34} mono>R</Chip>
          <span style={{ fontSize: 32, color: W2.muted }}>כל שורה בתא נפרד</span>
        </div>
        <Notebook
          lang="r"
          name="week2_R.ipynb"
          width={870}
          size={36}
          compact
          cells={[
            {
              lines: [{ code: 'print("hello from R")', hl: [[248.5, 250.2]] }],
              run: 0,
              pointer: false,
              count: 1,
              out: [{ at: 0, text: '[1] "hello from R"' }],
            },
            {
              lines: [{ code: "R.version.string", hl: [[250.5, 252.5]] }],
              run: 0,
              pointer: false,
              count: 2,
              out: [{ at: 0, text: R_VERSION }],
            },
            {
              lines: [{ code: "getwd()", hl: [[252.6, 254.2]] }],
              run: 0,
              pointer: false,
              count: 3,
              out: [{ at: 0, text: "'/content'" }],
            },
          ]}
        />
      </Appear>
    </At>
  </Beat>
);
