import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { HE, MONO, MONO_ADVANCE, R } from "./theme";
import { lin, mix, pop, rise, useT, win } from "./time";

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

/** A run of code inside a Hebrew sentence. Isolated, so the sentence's
 *  direction cannot reorder its punctuation. */
export const Mono: React.FC<{
  readonly children: React.ReactNode;
  readonly color?: string;
  readonly weight?: number;
  readonly scale?: number;
}> = ({ children, color = R.blue, weight = 600, scale = 0.9 }) => (
  <span
    style={{
      fontFamily: MONO,
      direction: "ltr",
      unicodeBidi: "isolate",
      display: "inline-block",
      color,
      fontWeight: weight,
      fontSize: `${scale}em`,
      whiteSpace: "pre",
    }}
  >
    {children}
  </span>
);

/**
 * Hebrew with light markup: `code` in backticks, *emphasis* in asterisks.
 * Keeps the scene files readable; a caption is written as one string.
 */
export const Rich: React.FC<{
  readonly text: string;
  readonly em?: string;
  readonly code?: string;
}> = ({ text, em = R.amber, code = R.blue }) => {
  const parts = text.split(/(`[^`]+`|\*[^*]+\*)/g).filter((p) => p.length > 0);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`")) {
          return (
            <Mono key={i} color={code}>
              {part.slice(1, -1)}
            </Mono>
          );
        }
        if (part.startsWith("*")) {
          return (
            <span key={i} style={{ color: em }}>
              {part.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
};

/** A block of Hebrew. Direction is set here, on the container. */
export const He: React.FC<{
  readonly children: React.ReactNode;
  readonly size?: number;
  readonly weight?: number;
  readonly color?: string;
  readonly align?: "right" | "center" | "left";
  readonly style?: React.CSSProperties;
}> = ({
  children,
  size = 40,
  weight = 500,
  color = R.text,
  align = "right",
  style,
}) => (
  <div
    style={{
      direction: "rtl",
      fontFamily: HE,
      fontSize: size,
      fontWeight: weight,
      lineHeight: 1.3,
      color,
      textAlign: align,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Something that arrives at a second of the narration and stays. */
export const Enter: React.FC<{
  readonly at: number;
  /** Second at which it leaves again. */
  readonly until?: number;
  readonly dy?: number;
  readonly dx?: number;
  readonly dur?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ at, until, dy = 22, dx = 0, dur = 0.5, style, children }) => {
  const t = useT();
  const k = rise(t, at, dur);
  const out = until === undefined ? 1 : 1 - lin(t, until - 0.3, until);
  if (k * out <= 0.001) {
    return null;
  }
  return (
    <div
      style={{
        opacity: k * out,
        transform: `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

const DOTS = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="1.5" cy="1.5" r="1.5" fill="#ffffff"/></svg>`,
)}")`;

/** The stage every shot sits on. Drawn once, under all of them. */
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const k = frame / durationInFrames;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, ${R.bg} 0%, ${R.bgDeep} 100%)`,
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${mix(18, 30, k)}% ${mix(12, 22, k)}%, ${R.blue}24 0%, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(50% 50% at ${mix(88, 74, k)}% ${mix(92, 80, k)}%, ${R.violet}1c 0%, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: DOTS,
          backgroundSize: "48px 48px",
          opacity: 0.05,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(85% 75% at 50% 45%, transparent 45%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Shot furniture                                                      */
/* ------------------------------------------------------------------ */

/** Heading of a shot, top right, where a Hebrew reader starts. */
export const Headline: React.FC<{
  readonly at: number;
  readonly kicker?: string;
  readonly text: string;
  readonly size?: number;
  readonly top?: number;
  readonly width?: number;
  readonly until?: number;
}> = ({ at, kicker, text, size = 66, top = 150, width = 1700, until }) => (
  <div style={{ position: "absolute", top, right: 110, width }}>
    {kicker ? (
      <Enter at={at} dy={12} until={until}>
        <He size={34} weight={600} color={R.blue} style={{ marginBottom: 10 }}>
          <Rich text={kicker} />
        </He>
      </Enter>
    ) : null}
    <Enter at={at + (kicker ? 0.15 : 0)} until={until}>
      <He size={size} weight={800} style={{ lineHeight: 1.18 }}>
        <Rich text={text} />
      </He>
    </Enter>
  </div>
);

export type Cue = {
  readonly at: number;
  readonly text: string;
  /** Second at which the line clears, if no other line replaces it. */
  readonly until?: number;
};

/**
 * The line under the picture: the point being made right now, in a few words.
 * Not a subtitle track. Each line holds until the next one takes over.
 */
export const Captions: React.FC<{
  readonly cues: readonly Cue[];
  readonly bottom?: number;
  readonly size?: number;
}> = ({ cues, bottom = 64, size = 42 }) => {
  const t = useT();
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom,
        height: 120,
      }}
    >
      {cues.map((cue, i) => {
        const end = cue.until ?? cues[i + 1]?.at ?? Infinity;
        const k = rise(t, cue.at, 0.35);
        const out = Number.isFinite(end) ? 1 - lin(t, end - 0.25, end) : 1;
        if (k * out <= 0.001) {
          return null;
        }
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: k * out,
              transform: `translateY(${(1 - k) * 14}px)`,
            }}
          >
            <He size={size} weight={700} align="center">
              <Rich text={cue.text} />
            </He>
          </div>
        );
      })}
    </div>
  );
};

/** Opening card of a topic. */
export const SectionCard: React.FC<{
  readonly at: number;
  readonly kicker: string;
  readonly title: string;
  readonly sub?: string;
  readonly subAt?: number;
  readonly code?: string;
  readonly titleAt?: number;
}> = ({ at, kicker, title, sub, subAt, code, titleAt }) => {
  const t = useT();
  const bar = rise(t, at + 0.1, 0.8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
        }}
      >
        <Enter at={at} dy={14}>
          <He size={32} weight={600} color={R.blue} align="center">
            {kicker}
          </He>
        </Enter>
        <div
          style={{
            width: 220 * bar,
            height: 4,
            borderRadius: 2,
            background: `linear-gradient(90deg, ${R.blue}, ${R.violet})`,
          }}
        />
        <Enter at={titleAt ?? at + 0.25} dy={28}>
          <He
            size={104}
            weight={800}
            align="center"
            style={{ lineHeight: 1.1 }}
          >
            <Rich text={title} />
          </He>
        </Enter>
        {sub ? (
          <Enter at={subAt ?? at + 0.9}>
            <He size={42} weight={400} color={R.muted} align="center">
              <Rich text={sub} />
            </He>
          </Enter>
        ) : null}
        {code ? (
          <Enter at={subAt ?? at + 0.9}>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 44,
                fontWeight: 600,
                color: R.blue,
                padding: "10px 30px",
                borderRadius: 16,
                border: `1.5px solid ${R.blue}55`,
                backgroundColor: `${R.blue}14`,
              }}
            >
              {code}
            </div>
          </Enter>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** "Your turn": the narration asks the viewer to stop and try. */
export const Exercise: React.FC<{
  readonly at: number;
  readonly lead?: string;
  readonly steps: readonly { readonly at: number; readonly text: string }[];
  readonly hint?: string;
  readonly hintAt?: number;
}> = ({ at, lead = "עצרו את הסרטון ונסו בעצמכם", steps, hint, hintAt }) => {
  const t = useT();
  const frame = useCurrentFrame();
  const k = pop(t, at, 0.6);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
  const blink = Math.floor(frame / 16) % 2 === 0;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 1320,
          opacity: lin(t, at, at + 0.3),
          transform: `scale(${mix(0.94, 1, k)})`,
          backgroundColor: R.panel,
          border: `1.5px solid ${R.amber}66`,
          borderRadius: 34,
          padding: "54px 64px 50px",
          boxShadow: `0 40px 120px rgba(0,0,0,0.5), 0 0 0 ${10 * pulse}px ${R.amber}10`,
        }}
      >
        <div
          style={{
            direction: "rtl",
            display: "flex",
            alignItems: "center",
            gap: 30,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              width: 104,
              height: 104,
              borderRadius: 52,
              backgroundColor: R.amber,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              flexShrink: 0,
              transform: `scale(${1 + pulse * 0.05})`,
            }}
          >
            <div
              style={{
                width: 16,
                height: 44,
                borderRadius: 5,
                backgroundColor: R.bg,
              }}
            />
            <div
              style={{
                width: 16,
                height: 44,
                borderRadius: 5,
                backgroundColor: R.bg,
              }}
            />
          </div>
          <div>
            <He
              size={68}
              weight={800}
              color={R.amber}
              style={{ lineHeight: 1.1 }}
            >
              עכשיו תורכם
            </He>
            <He size={34} weight={400} color={R.muted} style={{ marginTop: 8 }}>
              {lead}
            </He>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {steps.map((step, i) => (
            <Enter key={i} at={step.at} dx={40} dy={0}>
              <div
                style={{
                  direction: "rtl",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 24,
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    border: `2px solid ${R.amber}`,
                    backgroundColor: `${R.amber}1a`,
                    color: R.amber,
                    fontFamily: HE,
                    fontWeight: 700,
                    fontSize: 30,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 2,
                  }}
                >
                  {i + 1}
                </div>
                <He size={44} weight={600} style={{ lineHeight: 1.35 }}>
                  <Rich text={step.text} />
                </He>
              </div>
            </Enter>
          ))}
        </div>

        <div
          style={{
            marginTop: 42,
            direction: "ltr",
            backgroundColor: R.bgDeep,
            border: `1px solid ${R.line}`,
            borderRadius: 16,
            padding: "20px 28px",
            fontFamily: MONO,
            fontSize: 34,
            color: R.faint,
            display: "flex",
            alignItems: "center",
            gap: 14,
            height: 84,
            boxSizing: "border-box",
          }}
        >
          <span style={{ color: R.blue }}>&gt;</span>
          {hint && hintAt !== undefined && t >= hintAt ? (
            <span style={{ opacity: lin(t, hintAt, hintAt + 0.4) }}>
              {hint}
            </span>
          ) : null}
          <span
            style={{
              width: 18,
              height: 38,
              backgroundColor: R.amber,
              opacity: blink ? 0.9 : 0.15,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Console                                                             */
/* ------------------------------------------------------------------ */

type Tok = { readonly text: string; readonly color: string };

const TOKEN =
  /("[^"]*"?)|(#.*)|(<-)|\b(TRUE|FALSE)\b|(\d+\.?\d*)|([A-Za-z_.][A-Za-z0-9_.]*)|(\s+)|([\s\S])/g;

/** Enough of R's grammar to colour the calls this lesson makes. */
export const tokenise = (code: string): Tok[] => {
  const out: Tok[] = [];
  for (const m of code.matchAll(TOKEN)) {
    const text = m[0];
    const rest = code.slice((m.index ?? 0) + text.length);
    let color: string = R.muted;
    if (m[1]) {
      color = R.violet;
    } else if (m[2]) {
      color = R.faint;
    } else if (m[3]) {
      color = R.rose;
    } else if (m[4]) {
      color = R.mint;
    } else if (m[5]) {
      color = R.mint;
    } else if (m[6]) {
      color = rest.startsWith("(")
        ? R.blue
        : /^\s*=/.test(rest)
          ? R.amber
          : R.text;
    }
    out.push({ text, color });
  }
  return out;
};

/** Highlighted code, cut off after `chars` characters. */
export const Code: React.FC<{
  readonly code: string;
  readonly chars?: number;
}> = ({ code, chars = Infinity }) => {
  let left = chars;
  return (
    <>
      {tokenise(code).map((tok, i) => {
        if (left <= 0) {
          return null;
        }
        const text = tok.text.slice(0, left);
        left -= tok.text.length;
        return (
          <span key={i} style={{ color: tok.color }}>
            {text}
          </span>
        );
      })}
    </>
  );
};

export type ConsoleLine =
  | {
      readonly kind: "in";
      readonly code: string;
      /** Second at which typing starts. */
      readonly at: number;
      /** Seconds the typing takes. */
      readonly dur?: number;
      /**
       * Typing in bursts: pairs of [second, characters typed by then]. For a
       * call the narrator builds one argument at a time.
       */
      readonly stops?: readonly (readonly [number, number])[];
    }
  | {
      readonly kind: "out" | "err";
      readonly text: string;
      readonly at: number;
    };

export type Mark = {
  /** Index into `lines`. */
  readonly line: number;
  /** The characters to ring. */
  readonly text: string;
  /** Which occurrence, counted from 0. */
  readonly nth?: number;
  readonly from: number;
  readonly to: number;
  readonly color?: string;
  /** Hebrew label tethered to the ring. */
  readonly label?: string;
  readonly side?: "top" | "bottom";
};

const typedChars = (line: ConsoleLine, t: number): number => {
  if (line.kind !== "in") {
    return Infinity;
  }
  if (line.stops) {
    let n = 0;
    for (let i = 0; i < line.stops.length; i++) {
      const [at, chars] = line.stops[i];
      if (t >= at) {
        n = chars;
        const next = line.stops[i + 1];
        if (next && t < next[0]) {
          n = Math.floor(mix(chars, next[1], lin(t, at, next[0])));
        }
      }
    }
    return n;
  }
  const dur = line.dur ?? Math.max(0.6, line.code.length * 0.045);
  return Math.floor(lin(t, line.at, line.at + dur) * line.code.length);
};

/**
 * An R console. Input is typed in time with the voice, output lands when the
 * narrator reads it, and any run of characters can be ringed and labelled.
 *
 * The face is monospaced, so a character's position is arithmetic: a ring is
 * placed from the column it starts at, with nothing measured in the browser.
 */
export const Console: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly lines: readonly ConsoleLine[];
  readonly marks?: readonly Mark[];
  readonly at: number;
  readonly until?: number;
  readonly fontSize?: number;
  readonly title?: string;
  /** Rows to reserve, when the panel should not size itself to its lines. */
  readonly rows?: number;
}> = ({
  x,
  y,
  width,
  lines,
  marks = [],
  at,
  until,
  fontSize = 32,
  title = "Console",
  rows,
}) => {
  const t = useT();
  const frame = useCurrentFrame();

  const cw = fontSize * MONO_ADVANCE;
  const lh = Math.round(fontSize * 1.62);
  const HEADER = 56;
  const PAD_X = 30;
  const PAD_Y = 22;

  // Flatten to rows, remembering where each line starts.
  const rowStart: number[] = [];
  let count = 0;
  for (const line of lines) {
    rowStart.push(count);
    count += (line.kind === "in" ? line.code : line.text).split("\n").length;
  }
  const totalRows = Math.max(rows ?? 0, count);
  const height = HEADER + PAD_Y * 2 + totalRows * lh;

  const enter = rise(t, at, 0.55);
  const exit = until === undefined ? 1 : 1 - lin(t, until - 0.3, until);
  if (enter * exit <= 0.001) {
    return null;
  }

  // The caret sits at the end of whatever was typed last.
  let caret: { row: number; col: number; typing: boolean } | null = {
    row: 0,
    col: 0,
    typing: false,
  };
  lines.forEach((line, i) => {
    if (line.at > t) {
      return;
    }
    if (line.kind === "in") {
      const n = typedChars(line, t);
      const typed = line.code.slice(0, n);
      const parts = typed.split("\n");
      caret = {
        row: rowStart[i] + parts.length - 1,
        col: parts[parts.length - 1].length,
        typing: n < line.code.length,
      };
    } else {
      caret = null;
    }
  });
  const caretOn = caret
    ? (caret as { typing: boolean }).typing || Math.floor(frame / 16) % 2 === 0
    : false;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * 26}px)`,
        direction: "ltr",
        backgroundColor: R.panel,
        border: `1px solid ${R.line}`,
        borderRadius: 22,
        boxShadow: "0 34px 90px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          height: HEADER,
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "0 22px",
          borderBottom: `1px solid ${R.line}`,
        }}
      >
        {[R.rose, R.amber, R.mint].map((c) => (
          <div
            key={c}
            style={{
              width: 13,
              height: 13,
              borderRadius: 7,
              backgroundColor: c,
              opacity: 0.75,
            }}
          />
        ))}
        <div
          style={{
            marginLeft: 14,
            fontFamily: MONO,
            fontSize: 20,
            fontWeight: 500,
            color: R.faint,
            letterSpacing: "0.04em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 20,
            fontWeight: 700,
            color: R.blue,
            padding: "2px 12px",
            borderRadius: 8,
            backgroundColor: `${R.blue}1c`,
          }}
        >
          R
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: PAD_X,
          top: HEADER + PAD_Y,
          fontFamily: MONO,
          fontSize,
          fontWeight: 500,
          lineHeight: `${lh}px`,
          whiteSpace: "pre",
        }}
      >
        {lines.map((line, i) => {
          if (line.at > t) {
            return null;
          }
          const top = rowStart[i] * lh;
          if (line.kind === "in") {
            const n = typedChars(line, t);
            let used = 0;
            return (
              <div key={i} style={{ position: "absolute", top, left: 0 }}>
                {line.code.split("\n").map((row, r) => {
                  const start = used;
                  used += row.length + 1;
                  if (n < start && r > 0) {
                    return null;
                  }
                  return (
                    <div key={r} style={{ height: lh }}>
                      <span style={{ color: r === 0 ? R.blue : R.faint }}>
                        {r === 0 ? "> " : "+ "}
                      </span>
                      <Code code={row} chars={Math.max(0, n - start)} />
                    </div>
                  );
                })}
              </div>
            );
          }
          const k = rise(t, line.at, 0.3);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top,
                left: 0,
                opacity: k,
                transform: `translateY(${(1 - k) * 8}px)`,
                color: line.kind === "err" ? R.rose : "#dbe2f1",
              }}
            >
              {line.text.split("\n").map((row, r) => (
                <div key={r} style={{ height: lh }}>
                  {row}
                </div>
              ))}
            </div>
          );
        })}

        {caret && caretOn ? (
          <div
            style={{
              position: "absolute",
              left: (2 + (caret as { col: number }).col) * cw,
              top: (caret as { row: number }).row * lh + lh * 0.16,
              width: cw * 0.85,
              height: lh * 0.7,
              backgroundColor: R.amber,
              opacity: 0.85,
              borderRadius: 2,
            }}
          />
        ) : null}

        {marks.map((mark, i) => {
          const k = win(t, mark.from, mark.to, 0.25);
          if (k <= 0.001) {
            return null;
          }
          const line = lines[mark.line];
          const source = line.kind === "in" ? line.code : line.text;
          let idx = -1;
          for (let n = 0; n <= (mark.nth ?? 0); n++) {
            idx = source.indexOf(mark.text, idx + 1);
          }
          if (idx < 0) {
            return null;
          }
          const before = source.slice(0, idx).split("\n");
          const row = rowStart[mark.line] + before.length - 1;
          const col =
            before[before.length - 1].length + (line.kind === "in" ? 2 : 0);
          const color = mark.color ?? R.amber;
          const w = mark.text.length * cw;
          const grow = pop(t, mark.from, 0.4);
          const above = (mark.side ?? "top") === "top";

          return (
            <div
              key={`m${i}`}
              style={{
                position: "absolute",
                left: col * cw - 7,
                top: row * lh + lh * 0.08,
                width: w + 14,
                height: lh * 0.86,
                opacity: k,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 9,
                  border: `2.5px solid ${color}`,
                  backgroundColor: `${color}22`,
                  boxShadow: `0 0 26px ${color}55`,
                  transform: `scale(${mix(1.25, 1, grow)})`,
                }}
              />
              {mark.label ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    [above ? "bottom" : "top"]: lh * 0.86 + 14,
                    transform: `translateX(-50%) translateY(${(1 - grow) * (above ? 10 : -10)}px)`,
                    whiteSpace: "nowrap",
                    direction: "rtl",
                    fontFamily: HE,
                    fontSize: 30,
                    fontWeight: 700,
                    color: R.bg,
                    backgroundColor: color,
                    borderRadius: 12,
                    padding: "6px 18px",
                    lineHeight: 1.3,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
                  }}
                >
                  {mark.label}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Function anatomy                                                    */
/* ------------------------------------------------------------------ */

export type Arg = {
  readonly name: string;
  /** What it controls, in the narrator's words. */
  readonly gloss: string;
  readonly at: number;
  readonly color?: string;
};

/**
 * A function laid out one argument per row, each with what it means beside
 * it. The row being described is lit; the ones already covered stay readable,
 * so by the end the whole signature is on screen as a summary.
 */
export const Anatomy: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly fn: string;
  readonly args: readonly Arg[];
  readonly at: number;
  /** Second at which the last argument stops being the focus. */
  readonly end: number;
  readonly fontSize?: number;
  readonly rowHeight?: number;
}> = ({ x, y, width, fn, args, at, end, fontSize = 46, rowHeight = 104 }) => {
  const t = useT();
  const enter = rise(t, at, 0.55);
  if (enter <= 0.001) {
    return null;
  }
  const cw = fontSize * MONO_ADVANCE;
  const longest = Math.max(...args.map((a) => a.name.length));
  const codeWidth = (fn.length + 1 + longest + 3 + 4) * cw + 70;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24}px)`,
        backgroundColor: R.panel,
        border: `1px solid ${R.line}`,
        borderRadius: 26,
        padding: "26px 0",
        boxShadow: "0 34px 90px rgba(0,0,0,0.45)",
      }}
    >
      {args.map((arg, i) => {
        const next = args[i + 1]?.at ?? end;
        const seen = rise(t, arg.at, 0.4);
        const live = win(t, arg.at, next + 0.25, 0.3);
        const color = arg.color ?? R.amber;
        const last = i === args.length - 1;
        return (
          <div
            key={arg.name}
            style={{
              position: "relative",
              height: rowHeight,
              display: "flex",
              alignItems: "center",
              direction: "ltr",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "6px 18px",
                borderRadius: 18,
                backgroundColor: `${color}14`,
                border: `1.5px solid ${color}55`,
                opacity: live,
              }}
            />
            <div
              style={{
                position: "relative",
                width: codeWidth,
                paddingLeft: 52,
                boxSizing: "border-box",
                fontFamily: MONO,
                fontSize,
                fontWeight: 600,
                whiteSpace: "pre",
                flexShrink: 0,
              }}
            >
              <span style={{ color: R.blue, opacity: i === 0 ? 1 : 0 }}>
                {fn}
              </span>
              <span style={{ color: R.muted, opacity: i === 0 ? 1 : 0 }}>
                (
              </span>
              <span
                style={{
                  color,
                  opacity: mix(0.28, 1, seen),
                }}
              >
                {arg.name.padEnd(longest, " ")}
              </span>
              <span style={{ color: R.muted, opacity: mix(0.28, 1, seen) }}>
                {" = "}
              </span>
              <span
                style={{
                  display: "inline-block",
                  width: cw * 2.4,
                  height: fontSize * 0.9,
                  verticalAlign: "middle",
                  borderRadius: 8,
                  border: `2px dashed ${color}`,
                  opacity: mix(0.2, 0.75, seen),
                  marginTop: -6,
                }}
              />
              <span style={{ color: R.muted }}>{last ? ")" : ","}</span>
            </div>
            <div
              style={{
                position: "relative",
                flex: 1,
                paddingRight: 56,
                paddingLeft: 20,
                opacity: seen,
                transform: `translateX(${(1 - seen) * 30}px)`,
              }}
            >
              <He size={40} weight={600}>
                <Rich text={arg.gloss} em={color} />
              </He>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Small parts                                                         */
/* ------------------------------------------------------------------ */

/** A participant, as plainly as one can be drawn. */
export const Person: React.FC<{
  readonly size: number;
  readonly color?: string;
  readonly ghost?: boolean;
}> = ({ size, color = R.muted, ghost = false }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle
      cx="20"
      cy="13"
      r="7"
      fill={ghost ? "none" : color}
      stroke={color}
      strokeWidth="2"
      strokeDasharray={ghost ? "3 3" : undefined}
    />
    <path
      d="M6 37 a14 14 0 0 1 28 0 z"
      fill={ghost ? "none" : color}
      stroke={color}
      strokeWidth="2"
      strokeDasharray={ghost ? "3 3" : undefined}
    />
  </svg>
);

/** A value, as a tile. Used for vector elements and for draws. */
export const Tile: React.FC<{
  readonly value: string;
  readonly size?: number;
  readonly color?: string;
  readonly filled?: boolean;
  readonly fontScale?: number;
  readonly style?: React.CSSProperties;
}> = ({
  value,
  size = 84,
  color = R.mint,
  filled = false,
  fontScale = 0.4,
  style,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.22,
      border: `2px solid ${color}`,
      backgroundColor: filled ? color : `${color}1c`,
      color: filled ? R.bg : color,
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: size * fontScale,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {value}
  </div>
);

/** A call quoted for reference, above a diagram that explains it. */
export const CodeStrip: React.FC<{
  readonly code: string;
  readonly at: number;
  readonly until?: number;
  readonly top?: number;
  readonly fontSize?: number;
}> = ({ code, at, until, top = 140, fontSize = 34 }) => {
  const t = useT();
  const k =
    rise(t, at, 0.5) *
    (until === undefined ? 1 : 1 - lin(t, until - 0.3, until));
  if (k <= 0.001) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: k,
      }}
    >
      <div
        style={{
          direction: "ltr",
          fontFamily: MONO,
          fontSize,
          fontWeight: 500,
          whiteSpace: "pre",
          backgroundColor: R.panel,
          border: `1px solid ${R.line}`,
          borderRadius: 16,
          padding: "14px 30px",
        }}
      >
        <span style={{ color: R.blue }}>{"> "}</span>
        <Code code={code} />
      </div>
    </div>
  );
};
