import React from "react";
import { HE, MONO, R } from "./theme";
import { lin, mix, rise, useT } from "./time";

/** The lesson's sections, with the second each one starts. */
export const SECTIONS = [
  { label: "seq()", code: true, from: 63.5 },
  { label: "sample()", code: true, from: 156.5 },
  { label: "מחרוזות", code: false, from: 300.3 },
  { label: "rnorm()", code: true, from: 346.3 },
  { label: "runif()", code: true, from: 446.7 },
  { label: "ברנולי", code: false, from: 520.6 },
] as const;

const END = 567.95;

/**
 * The strip along the top: where in the lesson this is, and what is left.
 *
 * It stays put across every cut, so a viewer who pauses to try an exercise
 * and comes back can see at a glance which function they are on.
 */
export const Chrome: React.FC = () => {
  const t = useT();
  const show =
    rise(t, SECTIONS[0].from + 4.4, 0.8) * (1 - lin(t, END - 1.2, END - 0.6));
  if (show <= 0.001) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 104,
        opacity: show,
        transform: `translateY(${(1 - show) * -20}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 60px",
        boxSizing: "border-box",
        direction: "ltr",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {SECTIONS.map((section, i) => {
          const end = SECTIONS[i + 1]?.from ?? END;
          const live =
            lin(t, section.from, section.from + 0.5) *
            (1 - lin(t, end, end + 0.5));
          const done = lin(t, end, end + 0.5);
          const progress = lin(t, section.from, end);
          return (
            <div
              key={section.label}
              style={{
                position: "relative",
                height: 52,
                padding: "0 22px",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                fontFamily: section.code ? MONO : HE,
                fontSize: section.code ? 26 : 28,
                fontWeight: 600,
                color: live > 0.5 ? R.text : done > 0.5 ? R.muted : R.faint,
                backgroundColor: `rgba(110,168,255,${0.18 * live})`,
                border: `1.5px solid rgba(110,168,255,${mix(0.0, 0.75, live)})`,
                boxShadow: `inset 0 0 0 1px rgba(255,255,255,${0.07 * (1 - live)})`,
                overflow: "hidden",
              }}
            >
              {section.label}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  height: 4,
                  width: `${(live > 0 ? progress : done) * 100}%`,
                  backgroundColor: done > 0.5 ? R.faint : R.blue,
                  opacity: live > 0 || done > 0 ? 1 : 0,
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          direction: "rtl",
          fontFamily: HE,
          fontSize: 28,
          fontWeight: 500,
          color: R.faint,
          letterSpacing: "0.02em",
        }}
      >
        יסודות התכנות בפסיכולוגיה · שבוע 3
      </div>
    </div>
  );
};
