import React from "react";
import { AbsoluteFill } from "remotion";
import { Captions, Enter, He, Headline, Person, Rich } from "../kit";
import { HE, MONO, R } from "../theme";
import { hash, lin, mix, pop, ramp, rise, Shot, useT, win } from "../time";

/* ------------------------------------------------------------------ */
/* Title                                                               */
/* ------------------------------------------------------------------ */

/** Standard normal density, unnormalised. Only its shape is used. */
const bell = (z: number): number => Math.exp(-0.5 * z * z);

/**
 * A bell built out of falling dots: the episode in one picture. Each dot is
 * one observation, and the shape only exists once enough of them have landed.
 */
const DotBell: React.FC<{
  readonly at: number;
  readonly width: number;
  readonly height: number;
  readonly opacity?: number;
}> = ({ at, width, height, opacity = 1 }) => {
  const t = useT();
  const COLS = 41;
  const MAX = 15;
  const step = width / COLS;
  const r = step * 0.3;
  const dots: React.ReactNode[] = [];

  for (let c = 0; c < COLS; c++) {
    const z = ((c - (COLS - 1) / 2) / ((COLS - 1) / 2)) * 3;
    const n = Math.round(bell(z) * MAX);
    for (let i = 0; i < n; i++) {
      const seed = c * 31 + i;
      const start = at + hash(seed) * 2.6 + i * 0.05;
      const k = rise(t, start, 0.55);
      if (k <= 0) {
        continue;
      }
      const y = height - r - i * step * 0.92;
      dots.push(
        <circle
          key={seed}
          cx={c * step + step / 2}
          cy={mix(y - 140, y, k)}
          r={r}
          fill={
            Math.abs(z) < 1 ? R.blue : Math.abs(z) < 2 ? "#8ea4ff" : R.violet
          }
          opacity={k * (0.35 + 0.65 * hash(seed + 7))}
        />,
      );
    }
  }
  return (
    <svg width={width} height={height} style={{ opacity, overflow: "visible" }}>
      {dots}
    </svg>
  );
};

const Title: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 260, bottom: 0 }}>
        <DotBell at={0.1} width={1400} height={520} opacity={0.5} />
      </div>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent 30%, ${R.bgDeep}cc 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 30,
          paddingBottom: 150,
        }}
      >
        <Enter at={0.25} dy={14}>
          <He size={40} weight={500} color={R.muted} align="center">
            שלום לכולם, וברוכים הבאים
          </He>
        </Enter>
        <div
          style={{
            opacity: lin(t, 1.7, 2.0),
            transform: `scale(${mix(0.7, 1, pop(t, 1.7, 0.5))})`,
            fontFamily: HE,
            direction: "rtl",
            fontSize: 44,
            fontWeight: 800,
            color: R.bg,
            backgroundColor: R.blue,
            borderRadius: 40,
            padding: "8px 44px",
          }}
        >
          שבוע 3
        </div>
        <Enter at={2.6} dy={34} dur={0.7}>
          <He
            size={118}
            weight={800}
            align="center"
            style={{ lineHeight: 1.1 }}
          >
            יסודות התכנות <span style={{ color: R.blue }}>בפסיכולוגיה</span>
          </He>
        </Enter>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* This week's four subjects                                           */
/* ------------------------------------------------------------------ */

const W = 300;
const H = 190;

const MiniSample: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT();
  const picked = [1, 4, 6];
  return (
    <svg width={W} height={H}>
      {Array.from({ length: 8 }, (_, i) => {
        const on = picked.indexOf(i);
        const k =
          on >= 0 ? ramp(t, at + 0.35 + on * 0.25, at + 0.85 + on * 0.25) : 0;
        return (
          <circle
            key={i}
            cx={24 + i * 36}
            cy={mix(48, 138, k)}
            r={13}
            fill={
              on >= 0
                ? mix(0, 1, k) > 0.05
                  ? R.blue
                  : `${R.blue}33`
                : `${R.blue}33`
            }
            stroke={R.blue}
            strokeWidth={2}
            opacity={rise(t, at + i * 0.04, 0.3)}
          />
        );
      })}
      <line
        x1={8}
        y1={166}
        x2={W - 8}
        y2={166}
        stroke={R.lineHi}
        strokeWidth={2}
      />
    </svg>
  );
};

const MiniTable: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT();
  const cols = 4;
  const rows = 4;
  const cw = 64;
  const ch = 38;
  return (
    <svg width={W} height={H}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = rise(t, at + 0.2 + (r * cols + c) * 0.07, 0.3);
        return (
          <g key={i}>
            <rect
              x={22 + c * cw}
              y={14 + r * ch}
              width={cw - 6}
              height={ch - 6}
              rx={6}
              fill={r === 0 ? `${R.amber}30` : "none"}
              stroke={r === 0 ? R.amber : R.lineHi}
              strokeWidth={1.5}
            />
            {r > 0 ? (
              <rect
                x={22 + c * cw + 12}
                y={14 + r * ch + 12}
                width={(cw - 30) * k * (0.5 + 0.5 * hash(i))}
                height={8}
                rx={4}
                fill={R.amber}
                opacity={0.85}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

const MiniStats: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT();
  const xs = [40, 78, 104, 128, 142, 158, 170, 190, 214, 256];
  const k = rise(t, at + 0.5, 0.5);
  return (
    <svg width={W} height={H}>
      <line
        x1={14}
        y1={128}
        x2={W - 14}
        y2={128}
        stroke={R.lineHi}
        strokeWidth={2}
      />
      {xs.map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={128}
          r={9}
          fill={R.mint}
          opacity={0.75 * rise(t, at + i * 0.05, 0.3)}
        />
      ))}
      <line
        x1={148}
        y1={128 - 84 * k}
        x2={148}
        y2={128 + 22 * k}
        stroke={R.text}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d={`M${148 - 62 * k} 62 h${124 * k}`}
        stroke={R.mint}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={k}
      />
      <path
        d={`M${148 - 62 * k} 52 v20 M${148 + 62 * k} 52 v20`}
        stroke={R.mint}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={k}
      />
    </svg>
  );
};

const MiniBars: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT();
  const hs = [36, 70, 118, 142, 96, 52, 24];
  return (
    <svg width={W} height={H}>
      <line
        x1={14}
        y1={168}
        x2={W - 14}
        y2={168}
        stroke={R.lineHi}
        strokeWidth={2}
      />
      {hs.map((h, i) => {
        const k = rise(t, at + 0.15 + i * 0.07, 0.5);
        return (
          <rect
            key={i}
            x={30 + i * 36}
            y={168 - h * k}
            width={26}
            height={h * k}
            rx={5}
            fill={R.violet}
            opacity={0.9}
          />
        );
      })}
    </svg>
  );
};

const TopicCard: React.FC<{
  readonly at: number;
  readonly label: string;
  readonly color: string;
  readonly children: React.ReactNode;
}> = ({ at, label, color, children }) => {
  const t = useT();
  const k = rise(t, at, 0.55);
  return (
    <div
      style={{
        width: 410,
        height: 540,
        opacity: k,
        transform: `translateY(${(1 - k) * 40}px)`,
        backgroundColor: R.panel,
        border: `1px solid ${R.line}`,
        borderTop: `4px solid ${color}`,
        borderRadius: 26,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "70px 20px 48px",
        boxSizing: "border-box",
        boxShadow: "0 30px 80px rgba(0,0,0,0.4)",
      }}
    >
      <div style={{ transform: "scale(1.25)", transformOrigin: "50% 0" }}>
        {children}
      </div>
      <He size={48} weight={700} align="center" style={{ lineHeight: 1.2 }}>
        {label}
      </He>
    </div>
  );
};

const Topics: React.FC = () => (
  <AbsoluteFill>
    <Headline at={5.0} kicker="שבוע 3" text="השבוע נעסוק ב…" top={130} />
    <div
      style={{
        position: "absolute",
        top: 350,
        left: 0,
        right: 0,
        direction: "rtl",
        display: "flex",
        justifyContent: "center",
        gap: 36,
      }}
    >
      <TopicCard at={5.8} label="דגימה" color={R.blue}>
        <MiniSample at={5.8} />
      </TopicCard>
      <TopicCard at={6.5} label="נתונים מדומים" color={R.amber}>
        <MiniTable at={6.5} />
      </TopicCard>
      <TopicCard at={8.3} label="סטטיסטיקה תיאורית" color={R.mint}>
        <MiniStats at={8.3} />
      </TopicCard>
      <TopicCard at={9.8} label="הצגה גרפית של נתונים" color={R.violet}>
        <MiniBars at={9.8} />
      </TopicCard>
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Last week                                                           */
/* ------------------------------------------------------------------ */

const cell = (color: string): React.CSSProperties => ({
  width: 62,
  height: 62,
  borderRadius: 12,
  border: `2px solid ${color}`,
  backgroundColor: `${color}1c`,
  boxSizing: "border-box",
});

const Stored: React.FC<{
  readonly at: number;
  readonly label: string;
  readonly children: React.ReactNode;
}> = ({ at, label, children }) => {
  const t = useT();
  const k = rise(t, at, 0.5);
  return (
    <div
      style={{
        width: 540,
        opacity: k,
        transform: `translateY(${(1 - k) * 30}px)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 44,
      }}
    >
      <div
        style={{
          height: 360,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          direction: "ltr",
          transform: "scale(1.35)",
        }}
      >
        {children}
      </div>
      <He size={58} weight={700} align="center">
        {label}
      </He>
    </div>
  );
};

const LastWeek: React.FC = () => (
  <AbsoluteFill>
    <Headline at={11.6} kicker="בשבוע הקודם" text="למדנו כיצד…" top={130} />
    <div
      style={{
        position: "absolute",
        top: 350,
        left: 0,
        right: 0,
        direction: "rtl",
        display: "flex",
        justifyContent: "center",
        gap: 30,
      }}
    >
      <Stored at={13.2} label="ליצור משתנים">
        <div style={{ position: "relative" }}>
          <div
            style={{
              ...cell(R.blue),
              width: 170,
              height: 150,
              borderRadius: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontSize: 64,
              fontWeight: 700,
              color: R.blue,
            }}
          >
            5
          </div>
          <div
            style={{
              position: "absolute",
              top: -26,
              left: -22,
              fontFamily: MONO,
              fontSize: 34,
              fontWeight: 700,
              color: R.bg,
              backgroundColor: R.blue,
              borderRadius: 10,
              padding: "0 16px",
            }}
          >
            x
          </div>
        </div>
      </Stored>

      <Stored at={14.4} label="לעבוד עם וקטורים">
        <div style={{ display: "flex", gap: 8 }}>
          {[3, 8, 1, 6, 4].map((v, i) => (
            <div
              key={i}
              style={{
                ...cell(R.mint),
                width: 76,
                height: 76,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 34,
                fontWeight: 700,
                color: R.mint,
              }}
            >
              {v}
            </div>
          ))}
        </div>
      </Stored>

      <Stored at={15.7} label="לבנות טבלאות נתונים">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 86px)",
            gap: 7,
          }}
        >
          {Array.from({ length: 16 }, (_, i) => (
            <div
              key={i}
              style={{
                ...cell(R.amber),
                width: 86,
                height: 54,
                backgroundColor: i < 4 ? `${R.amber}55` : `${R.amber}14`,
              }}
            />
          ))}
        </div>
      </Stored>
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* This week: from storing to generating                               */
/* ------------------------------------------------------------------ */

const Verb: React.FC<{
  readonly at: number;
  readonly label: string;
  readonly color: string;
  readonly children: React.ReactNode;
}> = ({ at, label, color, children }) => {
  const t = useT();
  const k = pop(t, at, 0.55);
  return (
    <div
      style={{
        width: 500,
        height: 440,
        opacity: lin(t, at, at + 0.25),
        transform: `scale(${mix(0.88, 1, k)})`,
        backgroundColor: `${color}12`,
        border: `2px solid ${color}77`,
        borderRadius: 28,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "60px 20px 44px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ transform: "scale(1.4)", transformOrigin: "50% 0" }}>
        {children}
      </div>
      <He size={54} weight={800} color={color} align="center">
        {label}
      </He>
    </div>
  );
};

const Shift: React.FC = () => {
  const t = useT();
  const dots = Array.from({ length: 14 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Headline at={17.6} kicker="השבוע" text="מתקדמים שלב" top={130} />

      <div style={{ position: "absolute", top: 330, right: 110 }}>
        <Enter at={20.1}>
          <He size={56} weight={600} color={R.muted}>
            לא רק <span style={{ color: R.text }}>מאחסנים</span> מידע — אלא גם:
          </He>
        </Enter>
      </div>

      <div
        style={{
          position: "absolute",
          top: 480,
          left: 0,
          right: 0,
          direction: "rtl",
          display: "flex",
          justifyContent: "center",
          gap: 44,
        }}
      >
        <Verb at={22.0} label="מייצרים אותו" color={R.blue}>
          <svg width={280} height={170}>
            {dots.map((i) => {
              const k = rise(t, 22.2 + i * 0.09, 0.5);
              const a = hash(i) * Math.PI * 2;
              const d = 30 + hash(i + 3) * 70;
              return (
                <circle
                  key={i}
                  cx={140 + Math.cos(a) * d * k * 1.5}
                  cy={85 + Math.sin(a) * d * k * 0.75}
                  r={8}
                  fill={R.blue}
                  opacity={k * 0.9}
                />
              );
            })}
            <circle cx={140} cy={85} r={15} fill={R.text} />
          </svg>
        </Verb>

        <Verb at={23.1} label="חוקרים אותו" color={R.mint}>
          <svg width={280} height={170}>
            {dots.map((i) => (
              <circle
                key={i}
                cx={28 + i * 17}
                cy={128 - Math.exp(-0.5 * ((i - 6.5) / 2.6) ** 2) * 90}
                r={7}
                fill={R.mint}
                opacity={0.8}
              />
            ))}
            <g
              transform={`translate(${mix(40, 150, ramp(t, 23.3, 24.6))}, ${mix(96, 34, ramp(t, 23.3, 24.6))})`}
            >
              <circle
                cx={0}
                cy={0}
                r={32}
                fill={`${R.text}14`}
                stroke={R.text}
                strokeWidth={5}
              />
              <line
                x1={23}
                y1={23}
                x2={50}
                y2={50}
                stroke={R.text}
                strokeWidth={7}
                strokeLinecap="round"
              />
            </g>
          </svg>
        </Verb>

        <Verb at={24.1} label="מבינים מה הוא מספר" color={R.amber}>
          <svg width={280} height={170}>
            <path
              d="M20 150 C 80 150, 100 24, 140 24 S 200 150, 260 150"
              fill="none"
              stroke={R.amber}
              strokeWidth={6}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - ramp(t, 24.3, 25.5)}
            />
            <line
              x1={140}
              y1={24}
              x2={140}
              y2={150}
              stroke={R.text}
              strokeWidth={3}
              strokeDasharray="6 7"
              opacity={rise(t, 25.2, 0.4)}
            />
          </svg>
        </Verb>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The study that has no participants yet                              */
/* ------------------------------------------------------------------ */

/** Illustrative values only: this table is the simulated data the narration
 *  is describing, not output quoted from R. */
const ROWS = [
  { id: 1, group: "A", score: 104 },
  { id: 2, group: "B", score: 91 },
  { id: 3, group: "B", score: 117 },
  { id: 4, group: "A", score: 98 },
  { id: 5, group: "A", score: 109 },
  { id: 6, group: "B", score: 86 },
];
const HIST = [1, 3, 6, 9, 7, 4, 2];

const Study: React.FC = () => {
  const t = useT();
  const X = 120;
  const Y = 236;
  const RH = 88;
  const COLW = [150, 220, 230];
  const fillAt = 44.6;

  return (
    <AbsoluteFill>
      {/* The words, on the right */}
      <div style={{ position: "absolute", top: 150, right: 110, width: 800 }}>
        <Enter at={26.1} dy={12}>
          <He
            size={30}
            weight={600}
            color={R.blue}
            style={{ marginBottom: 10 }}
          >
            דמיינו לרגע
          </He>
        </Enter>
        <Enter at={26.9}>
          <He size={58} weight={800} style={{ lineHeight: 1.2 }}>
            אנחנו חוקרים בפסיכולוגיה, ומתכננים מחקר חדש
          </He>
        </Enter>

        <Enter at={30.5} until={36.3} style={{ marginTop: 50 }}>
          <He size={44} weight={600} color={R.rose}>
            עדיין אין לנו נבדקים אמיתיים
          </He>
          <Enter at={32.5} style={{ marginTop: 16 }}>
            <He
              size={40}
              weight={400}
              color={R.muted}
              style={{ lineHeight: 1.4 }}
            >
              אבל רוצים להבין כיצד הנתונים עשויים להיראות
            </He>
          </Enter>
        </Enter>

        <div style={{ position: "absolute", top: 250, right: 0, width: 800 }}>
          {[
            { at: 37.5, text: "אילו ניתוחים נוכל לבצע?" },
            { at: 39.1, text: "כיצד נציג את התוצאות?" },
            { at: 41.0, text: "איך ייראה מסד הנתונים?" },
          ].map((q, i) => (
            <Enter
              key={i}
              at={q.at}
              until={44.6}
              dx={36}
              dy={0}
              style={{ marginBottom: 26 }}
            >
              <div
                style={{
                  direction: "rtl",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    backgroundColor: `${R.amber}22`,
                    border: `2px solid ${R.amber}`,
                    color: R.amber,
                    fontFamily: HE,
                    fontWeight: 800,
                    fontSize: 34,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  ?
                </div>
                <He size={46} weight={600}>
                  {q.text}
                </He>
              </div>
            </Enter>
          ))}
        </div>
      </div>

      {/* The dataset, on the left */}
      <div
        style={{
          position: "absolute",
          left: X,
          top: Y,
          opacity: rise(t, 27.6, 0.6),
          direction: "ltr",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: MONO,
            fontSize: 38,
            fontWeight: 700,
            color: R.amber,
            marginLeft: 86,
          }}
        >
          {["id", "group", "score"].map((h, i) => (
            <div
              key={h}
              style={{
                width: COLW[i],
                height: 72,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderBottom: `2px solid ${R.amber}`,
              }}
            >
              {h}
            </div>
          ))}
        </div>
        {ROWS.map((row, r) => {
          const k = rise(t, fillAt + r * 0.28, 0.4);
          const values = [String(row.id), `"${row.group}"`, String(row.score)];
          return (
            <div
              key={r}
              style={{
                display: "flex",
                alignItems: "center",
                height: RH,
                opacity: rise(t, 28.0 + r * 0.12, 0.4),
              }}
            >
              <div style={{ width: 86, opacity: rise(t, 30.6 + r * 0.1, 0.4) }}>
                <Person size={60} color={R.muted} ghost />
              </div>
              {values.map((v, c) => (
                <div
                  key={c}
                  style={{
                    width: COLW[c],
                    height: RH,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderBottom: `1px solid ${R.line}`,
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      width: COLW[c] - 70,
                      height: 36,
                      borderRadius: 8,
                      border: `2px dashed ${R.faint}`,
                      opacity: 1 - k,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 42,
                      fontWeight: 600,
                      color: c === 1 ? R.violet : R.mint,
                      opacity: k,
                      transform: `translateY(${(1 - k) * 10}px)`,
                    }}
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* A first look at the distribution, from data nobody collected */}
      <svg
        width={300}
        height={300}
        style={{
          position: "absolute",
          left: 1180,
          top: 400,
          overflow: "visible",
          transform: "scale(1.5)",
          transformOrigin: "0 0",
        }}
      >
        <line
          x1={0}
          y1={260}
          x2={290}
          y2={260}
          stroke={R.lineHi}
          strokeWidth={2}
          opacity={rise(t, 45.6, 0.4)}
        />
        {HIST.map((h, i) => {
          const k = rise(t, 45.8 + i * 0.1, 0.6);
          return (
            <rect
              key={i}
              x={10 + i * 40}
              y={260 - h * 24 * k}
              width={32}
              height={h * 24 * k}
              rx={6}
              fill={R.mint}
              opacity={0.85}
            />
          );
        })}
      </svg>

      <div
        style={{ position: "absolute", left: X + 86, top: Y - 74, width: 500 }}
      >
        <Enter at={43.9} dy={10}>
          <div
            style={{
              display: "inline-block",
              direction: "rtl",
              fontFamily: HE,
              fontSize: 30,
              fontWeight: 700,
              color: R.bg,
              backgroundColor: R.mint,
              borderRadius: 12,
              padding: "4px 20px",
            }}
          >
            נתונים מדומים
          </div>
        </Enter>
      </div>

      <div
        style={{
          position: "absolute",
          left: X,
          top: Y + 72 + 6 * RH + 22,
          width: 686,
        }}
      >
        <Enter at={47.0} dy={10}>
          <He size={36} weight={600} color={R.muted} align="center">
            תצפיות אמיתיות שנאספו:{" "}
            <span style={{ color: R.rose, fontWeight: 800 }}>0</span>
          </He>
        </Enter>
      </div>

      <Captions
        cues={[
          {
            at: 43.3,
            text: "באמצעות תכנות אפשר *לדמות* את כל הדברים האלה",
          },
          { at: 46.8, text: "עוד לפני שאספנו אפילו *תצפית אחת*" },
        ]}
        bottom={40}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Two languages, and what the video ends with                         */
/* ------------------------------------------------------------------ */

const LangTile: React.FC<{
  readonly at: number;
  readonly name: string;
  readonly order: string;
  readonly color: string;
}> = ({ at, name, order, color }) => {
  const t = useT();
  const k = pop(t, at, 0.6);
  return (
    <div
      style={{
        width: 600,
        height: 480,
        opacity: lin(t, at, at + 0.25),
        transform: `scale(${mix(0.86, 1, k)})`,
        backgroundColor: R.panel,
        border: `2px solid ${color}88`,
        borderRadius: 34,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        boxShadow: `0 30px 90px rgba(0,0,0,0.45), 0 0 80px ${color}22`,
      }}
    >
      <div
        style={{
          fontFamily: MONO,
          fontSize: name.length > 2 ? 124 : 220,
          fontWeight: 800,
          color,
          lineHeight: 1,
          direction: "ltr",
        }}
      >
        {name}
      </div>
      <He size={50} weight={600} color={R.muted} align="center">
        {order}
      </He>
    </div>
  );
};

const Languages: React.FC = () => {
  const t = useT();
  const arrow = ramp(t, 53.4, 54.2);
  return (
    <AbsoluteFill>
      <Headline at={49.3} text="נלמד זאת בשתי שפות התכנות של הקורס" top={150} />
      <div
        style={{
          position: "absolute",
          top: 370,
          left: 0,
          right: 0,
          direction: "rtl",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 50,
        }}
      >
        <LangTile at={52.3} name="R" order="תחילה" color={R.blue} />
        <svg width={150} height={60} style={{ opacity: arrow }}>
          <path
            d={`M140 30 H${mix(140, 20, arrow)}`}
            stroke={R.muted}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path
            d="M38 12 L18 30 L38 48"
            fill="none"
            stroke={R.muted}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={lin(t, 54.0, 54.2)}
          />
        </svg>
        <LangTile at={53.8} name="Python" order="ולאחר מכן" color={R.amber} />
      </div>
    </AbsoluteFill>
  );
};

const Ahead: React.FC = () => (
  <AbsoluteFill>
    <Headline at={56.0} text="בסוף הסרטון" top={210} />
    <div
      style={{
        position: "absolute",
        top: 440,
        right: 110,
        left: 110,
        display: "flex",
        flexDirection: "column",
        gap: 44,
      }}
    >
      {[
        { at: 56.9, text: "נסכם את *הפקודות המרכזיות*", n: "1" },
        {
          at: 58.6,
          text: "ונבין כיצד להתכונן לביצוע עצמאי של *המטלה השבועית*",
          n: "2",
        },
      ].map((row) => (
        <Enter key={row.n} at={row.at} dx={50} dy={0}>
          <div
            style={{
              direction: "rtl",
              display: "flex",
              alignItems: "center",
              gap: 34,
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 24,
                border: `2px solid ${R.blue}`,
                backgroundColor: `${R.blue}1c`,
                color: R.blue,
                fontFamily: HE,
                fontSize: 44,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {row.n}
            </div>
            <He size={56} weight={700}>
              <Rich text={row.text} />
            </He>
          </div>
        </Enter>
      ))}
    </div>
  </AbsoluteFill>
);

const LetsGo: React.FC = () => {
  const t = useT();
  const k = pop(t, 62.1, 0.6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          opacity: lin(t, 62.0, 62.3) * win(t, 62.0, 64.2, 0.3),
          transform: `scale(${mix(0.8, 1, k)})`,
        }}
      >
        <He size={150} weight={800} align="center">
          אז, בואו <span style={{ color: R.blue }}>נתחיל!</span>
        </He>
      </div>
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => (
  <>
    <Shot from={0} to={5.0} name="title">
      <Title />
    </Shot>
    <Shot from={5.0} to={11.55} name="topics">
      <Topics />
    </Shot>
    <Shot from={11.55} to={17.5} name="last-week">
      <LastWeek />
    </Shot>
    <Shot from={17.5} to={26.05} name="shift">
      <Shift />
    </Shot>
    <Shot from={26.05} to={49.2} name="study">
      <Study />
    </Shot>
    <Shot from={49.2} to={55.9} name="languages">
      <Languages />
    </Shot>
    <Shot from={55.9} to={61.95} name="ahead">
      <Ahead />
    </Shot>
    <Shot from={61.95} to={63.5} name="lets-go">
      <LetsGo />
    </Shot>
  </>
);
