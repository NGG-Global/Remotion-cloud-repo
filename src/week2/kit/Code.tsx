import React from "react";
import { MONO } from "../fonts";
import { NB, W2 } from "../theme";
import { fade, useT, within } from "../time";

export type Lang = "py" | "r" | "sh";

type Tok = { text: string; color: string; bold?: boolean };

const KEYWORDS = new Set([
  "import",
  "as",
  "from",
  "True",
  "False",
  "TRUE",
  "FALSE",
  "None",
  "NULL",
  "def",
  "return",
  "if",
  "else",
  "for",
  "in",
]);

/**
 * A small tokenizer, enough for the lesson's snippets: comments, strings,
 * numbers, a few keywords, and names that are being called.
 */
export const tokenize = (
  code: string,
  dark = false,
): Tok[] => {
  const c = dark
    ? {
        text: "#e8ecf6",
        comment: "#7fd69a",
        string: "#ffab91",
        number: "#8be9c8",
        keyword: "#d6a8ff",
        fn: "#ffd98a",
        bang: "#ffb86b",
        op: "#9fb0d6",
      }
    : {
        text: NB.text,
        comment: NB.comment,
        string: NB.string,
        number: NB.number,
        keyword: NB.keyword,
        fn: NB.fn,
        bang: NB.bang,
        op: "#5f6b7a",
      };
  const out: Tok[] = [];
  let i = 0;
  const push = (text: string, color: string, bold?: boolean) =>
    out.push({ text, color, bold });
  while (i < code.length) {
    const rest = code.slice(i);
    let m: RegExpMatchArray | null;
    if (rest[0] === "#") {
      push(rest, c.comment);
      break;
    }
    if (i === 0 && rest[0] === "!") {
      push(rest, c.bang, true);
      break;
    }
    if ((m = rest.match(/^("[^"]*"?|'[^']*'?)/))) {
      push(m[0], c.string);
    } else if ((m = rest.match(/^\d+(\.\d+)?/))) {
      push(m[0], c.number);
    } else if ((m = rest.match(/^[A-Za-z_][A-Za-z0-9_.]*/))) {
      const word = m[0];
      const next = rest[word.length];
      if (KEYWORDS.has(word)) push(word, c.keyword, true);
      else if (next === "(") push(word, c.fn);
      else push(word, c.text);
    } else if ((m = rest.match(/^\s+/))) {
      push(m[0], c.text);
    } else {
      push(rest[0], c.op);
      i += 1;
      continue;
    }
    i += m[0].length;
  }
  return out;
};

/** Renders one line of code, showing only its first `visible` characters. */
export const CodeLine: React.FC<{
  code: string;
  visible?: number;
  dark?: boolean;
  caret?: boolean;
}> = ({ code, visible = Infinity, dark, caret }) => {
  const toks = tokenize(code, dark);
  let used = 0;
  const shown: React.ReactNode[] = [];
  const hidden: string[] = [];
  toks.forEach((tok, k) => {
    const room = Math.max(0, visible - used);
    const a = tok.text.slice(0, room);
    const b = tok.text.slice(room);
    used += tok.text.length;
    if (a)
      shown.push(
        <span
          key={k}
          style={{ color: tok.color, fontWeight: tok.bold ? 700 : 500 }}
        >
          {a}
        </span>,
      );
    if (b) hidden.push(b);
  });
  return (
    <span style={{ whiteSpace: "pre" }}>
      {shown}
      {caret ? (
        <span
          style={{
            display: "inline-block",
            width: 0,
            outline: `1.5px solid ${dark ? "#fff" : NB.blue}`,
            height: "1.05em",
            verticalAlign: "text-bottom",
          }}
        />
      ) : null}
      <span style={{ visibility: "hidden" }}>{hidden.join("")}</span>
      {code.length === 0 ? "​" : null}
    </span>
  );
};

export type Line = {
  code: string;
  /** Second the line starts being typed. Omit for a line that is simply there. */
  at?: number;
  /** Typing duration in seconds. Defaults to a speed that suits its length. */
  dur?: number;
  /** Time windows [from, to] in which the line is highlighted. */
  hl?: [number, number][];
};

export const typeDuration = (line: Line): number =>
  line.dur ?? Math.min(1.6, Math.max(0.35, line.code.length * 0.05));

/** Number of characters of `line` typed by second `t`. */
export const typedChars = (line: Line, t: number): number => {
  if (line.at === undefined) return Infinity;
  if (t < line.at) return 0;
  const d = typeDuration(line);
  if (t >= line.at + d) return Infinity;
  return Math.floor(((t - line.at) / d) * line.code.length);
};

/**
 * A block of code whose lines type themselves in at their cue. Space for all
 * the lines is reserved from the start, so nothing below it jumps.
 */
export const CodeLines: React.FC<{
  lines: Line[];
  size?: number;
  dark?: boolean;
  numbers?: boolean;
  /** Collapse lines that have not started yet, so the block grows. */
  grow?: boolean;
  lineHeight?: number;
}> = ({ lines, size = 38, dark, numbers, grow, lineHeight = 1.55 }) => {
  const t = useT();
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: size,
        lineHeight,
        direction: "ltr",
        textAlign: "left",
      }}
    >
      {lines.map((line, k) => {
        const n = typedChars(line, t);
        if (grow && n === 0 && line.at !== undefined && t < line.at)
          return null;
        const typing = n !== Infinity && n > 0;
        const lit = (line.hl ?? []).reduce(
          (acc, [a, b]) =>
            Math.max(acc, Math.min(fade(t, a, 0.25), 1 - fade(t, b, 0.25))),
          0,
        );
        return (
          <div
            key={k}
            style={{
              position: "relative",
              marginInline: -size * 0.35,
              paddingRight: size * 0.35,
              paddingLeft: numbers ? size * 1.7 : size * 0.35,
              borderRadius: size * 0.2,
              background:
                lit > 0
                  ? `rgba(249,171,0,${(dark ? 0.26 : 0.24) * lit})`
                  : undefined,
              boxShadow:
                lit > 0
                  ? `inset ${size * 0.12}px 0 0 rgba(249,171,0,${lit})`
                  : undefined,
            }}
          >
            {numbers ? (
              <span
                style={{
                  position: "absolute",
                  left: size * 0.35,
                  color: dark ? W2.muted : NB.muted,
                  opacity: 0.6,
                  fontSize: size * 0.7,
                  top: size * 0.22,
                }}
              >
                {k + 1}
              </span>
            ) : null}
            <CodeLine
              code={line.code}
              visible={n}
              dark={dark}
              caret={typing && within(t, line.at ?? 0, (line.at ?? 0) + 99)}
            />
          </div>
        );
      })}
    </div>
  );
};

/** A dark, free-standing code card for concept scenes. */
export const CodeCard: React.FC<{
  lines: Line[];
  size?: number;
  width?: number | string;
  title?: string;
  accent?: string;
  numbers?: boolean;
  style?: React.CSSProperties;
}> = ({ lines, size = 38, width, title, accent = W2.accent, numbers, style }) => (
  <div
    style={{
      width,
      background: "#141b2e",
      border: `1.5px solid ${W2.line}`,
      borderRadius: 22,
      boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      overflow: "hidden",
      direction: "ltr",
      ...style,
    }}
  >
    {title ? (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "12px 24px",
          background: "rgba(255,255,255,0.04)",
          borderBottom: `1px solid ${W2.line}`,
          fontFamily: MONO,
          fontSize: 24,
          color: W2.muted,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            background: accent,
          }}
        />
        {title}
      </div>
    ) : null}
    <div style={{ padding: `${size * 0.55}px ${size * 0.9}px` }}>
      <CodeLines lines={lines} size={size} dark numbers={numbers} />
    </div>
  </div>
);

/** Inline code inside Hebrew text. Isolated so the bidi order stays intact. */
export const C: React.FC<{
  children: React.ReactNode;
  color?: string;
  bg?: string;
}> = ({ children, color = W2.accentSoft, bg = "rgba(255,255,255,0.08)" }) => (
  <span
    dir="ltr"
    style={{
      fontFamily: MONO,
      fontSize: "0.88em",
      fontWeight: 600,
      color,
      background: bg,
      borderRadius: "0.25em",
      padding: "0.06em 0.32em",
      unicodeBidi: "isolate",
      display: "inline-block",
      whiteSpace: "pre",
    }}
  >
    {children}
  </span>
);
