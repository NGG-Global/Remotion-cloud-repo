import React from "react";
import { clamp } from "../engine/time";
import { C, FONT } from "../theme";

/**
 * The eight questions the brief asks for every empirical study, as a card
 * that fills in row by row while the narration walks through the study.
 *
 * Pass `rows` with the reveal level of each (0..1) and an `active` index to
 * highlight the row being narrated.
 */

export const STUDY_Q = [
  "מה רצו לבדוק?",
  "ההשערה",
  "מה עשו המשתתפים?",
  "אילו תנאים הושוו?",
  "מה נמדד?",
  "מה נמצא?",
  "מה זה אומר לתיאוריה?",
  "מה עוד אי אפשר להסיק?",
] as const;

export type StudyRow = { q: number; text: string; p: number };

export const StudyCard: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  title: string;
  cite: string;
  rows: StudyRow[];
  active?: number;
  opacity?: number;
  accent?: string;
  size?: number;
}> = ({ x = 1250, y = 40, w = 430, title, cite, rows, active = -1, opacity = 1, accent = C.text, size = 17 }) => {
  if (opacity <= 0.001) return null;
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        right: 1280 - x,
        top: y,
        width: w,
        opacity,
        fontFamily: FONT,
        background: "rgba(16,20,48,0.88)",
        border: `1.5px solid ${C.line}`,
        borderRadius: 18,
        padding: "14px 18px 12px",
        color: C.text,
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 700, color: accent, lineHeight: 1.2 }}>{title}</div>
      <div dir="ltr" style={{ fontSize: 13, color: C.muted, marginTop: 2, marginBottom: 8, textAlign: "right" }}>
        {cite}
      </div>
      {rows.map((r, i) => {
        const p = clamp(r.p);
        if (p <= 0.001) return null;
        const on = active === i;
        return (
          <div
            key={i}
            style={{
              opacity: p * (active >= 0 && !on ? 0.62 : 1),
              transform: `translateX(${(1 - p) * -14}px)`,
              borderRight: `4px solid ${on ? accent : "transparent"}`,
              paddingRight: 9,
              marginBottom: 7,
            }}
          >
            <div style={{ fontSize: size * 0.78, color: C.muted, fontWeight: 500 }}>{STUDY_Q[r.q]}</div>
            <div style={{ fontSize: size, fontWeight: on ? 600 : 400, lineHeight: 1.28 }}>{r.text}</div>
          </div>
        );
      })}
    </div>
  );
};
