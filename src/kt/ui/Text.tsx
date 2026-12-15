import React from "react";
import { C, FONT } from "../theme";

const HEB = /[֐-׿]/;

export type TProps = {
  x: number;
  y: number;
  size?: number;
  weight?: number;
  color?: string;
  opacity?: number;
  /** Which point of the text box sits at (x, y). */
  anchor?: "center" | "right" | "left";
  vAnchor?: "middle" | "top" | "bottom";
  maxW?: number;
  scale?: number;
  dy?: number;
  lineHeight?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  dir?: "rtl" | "ltr";
};

/**
 * Positioned text. Hebrew runs right to left with the bidi algorithm in
 * charge of embedded Latin and numbers; a string with no Hebrew runs left to
 * right so English terms and ranges like "178 ms" read correctly.
 */
export const T: React.FC<TProps> = ({
  x,
  y,
  size = 28,
  weight = 500,
  color = C.text,
  opacity = 1,
  anchor = "center",
  vAnchor = "middle",
  maxW,
  scale = 1,
  dy = 0,
  lineHeight = 1.25,
  children,
  style,
  dir,
}) => {
  if (opacity <= 0.001) return null;
  const text = typeof children === "string" ? children : "";
  const d = dir ?? (typeof children === "string" ? (HEB.test(text) ? "rtl" : "ltr") : "rtl");
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  const ty = vAnchor === "middle" ? "-50%" : vAnchor === "bottom" ? "-100%" : "0%";
  return (
    <div
      dir={d}
      style={{
        position: "absolute",
        left: x,
        top: y + dy,
        transform: `translate(${tx}, ${ty}) scale(${scale})`,
        transformOrigin: anchor === "center" ? "50% 50%" : anchor === "right" ? "100% 50%" : "0% 50%",
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        color,
        opacity,
        lineHeight,
        textAlign: anchor === "center" ? "center" : anchor === "right" ? "right" : "left",
        whiteSpace: maxW ? "normal" : "nowrap",
        width: maxW,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A key term: Hebrew on top, the English term under it. */
export const Term: React.FC<{
  x: number;
  y: number;
  he: string;
  en?: string;
  size?: number;
  color?: string;
  enColor?: string;
  opacity?: number;
  scale?: number;
  weight?: number;
  anchor?: "center" | "right" | "left";
}> = ({ x, y, he, en, size = 34, color = C.text, enColor = C.muted, opacity = 1, scale = 1, weight = 700, anchor = "center" }) => {
  if (opacity <= 0.001) return null;
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${scale})`,
        transformOrigin: "50% 50%",
        fontFamily: FONT,
        opacity,
        textAlign: anchor === "center" ? "center" : anchor === "right" ? "right" : "left",
        whiteSpace: "nowrap",
      }}
    >
      <div dir="rtl" style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.15 }}>
        {he}
      </div>
      {en ? (
        <div dir="ltr" style={{ fontSize: size * 0.52, fontWeight: 400, color: enColor, lineHeight: 1.3, letterSpacing: 0.3 }}>
          {en}
        </div>
      ) : null}
    </div>
  );
};

/** Rounded label with a coloured dot. */
export const Pill: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  bg?: string;
  fg?: string;
  size?: number;
  opacity?: number;
  scale?: number;
  anchor?: "center" | "right" | "left";
  dot?: boolean;
}> = ({ x, y, text, color = C.text, bg = C.surface, fg = C.text, size = 20, opacity = 1, scale = 1, anchor = "center", dot = true }) => {
  if (opacity <= 0.001) return null;
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  const rtl = HEB.test(text);
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${scale})`,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 500,
        color: fg,
        background: bg,
        borderRadius: 999,
        padding: `${size * 0.3}px ${size * 0.75}px`,
        display: "flex",
        alignItems: "center",
        gap: size * 0.45,
        opacity,
        whiteSpace: "nowrap",
        border: `1.5px solid ${color}`,
      }}
    >
      {dot ? <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: 99, background: color, display: "inline-block" }} /> : null}
      {text}
    </div>
  );
};

/**
 * The marker the brief asks for: anything drawn to explain an idea rather
 * than to report a result says so.
 */
export const Note: React.FC<{
  kind: "illustration" | "paper" | "schematic" | "example";
  text?: string;
  opacity?: number;
  x?: number;
  y?: number;
}> = ({ kind, text, opacity = 1, x = 1252, y = 690 }) => {
  if (opacity <= 0.001) return null;
  const label =
    text ??
    (kind === "illustration"
      ? "המחשה תיאורטית – לא נתון אמפירי"
      : kind === "schematic"
        ? "איור סכמטי – מיקומים משוערים"
        : kind === "example"
          ? "דוגמה להמחשה"
          : "מתוך המאמר");
  const col = kind === "paper" ? "#9FE3B8" : "#C9CEE6";
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        right: 1280 - x,
        top: y,
        transform: "translateY(-50%)",
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 400,
        color: col,
        opacity: opacity * 0.9,
        background: "rgba(10,13,34,0.55)",
        border: `1px solid ${kind === "paper" ? "rgba(159,227,184,0.5)" : "rgba(201,206,230,0.35)"}`,
        borderRadius: 6,
        padding: "3px 9px",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

/** Chapter heading card used at the start of each part. */
export const Heading: React.FC<{ he: string; en?: string; num?: string; p: number; x?: number; y?: number }> = ({
  he,
  en,
  num,
  p,
  x = 640,
  y = 360,
}) => {
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translateY(${(1 - p) * 18}px)`,
        opacity: p,
        textAlign: "center",
        fontFamily: FONT,
      }}
    >
      {num ? (
        <div style={{ fontSize: 22, color: C.muted, letterSpacing: 4, fontWeight: 500, marginBottom: 8 }}>{num}</div>
      ) : null}
      <div dir="rtl" style={{ fontSize: 54, fontWeight: 700, color: C.text, lineHeight: 1.15 }}>
        {he}
      </div>
      {en ? (
        <div dir="ltr" style={{ fontSize: 24, color: C.muted, marginTop: 8, fontWeight: 400 }}>
          {en}
        </div>
      ) : null}
    </div>
  );
};
