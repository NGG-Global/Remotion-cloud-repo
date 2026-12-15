import React from "react";
import { clamp } from "../engine/time";
import { C } from "../theme";
import { Monitor } from "./icons";

/**
 * Experiment screens. The lexical decision trial is drawn as a monitor that
 * steps through fixation → letter string → response; the go/no-go rule
 * (press only for non-words, so critical words carry no button press) is
 * shown by a button that lights only on the non-word trials.
 */

export type Trial = { at: number; text: string; word: boolean; color?: string };

/** Which trial is on screen at `now`, and how far into it. */
export const trialAt = (now: number, trials: Trial[], dur = 1.6): { t: Trial | null; k: number } => {
  for (let i = trials.length - 1; i >= 0; i--) {
    if (now >= trials[i].at) {
      const k = (now - trials[i].at) / dur;
      return k <= 1 ? { t: trials[i], k } : { t: null, k: 0 };
    }
  }
  return { t: null, k: 0 };
};

export const LexScreen: React.FC<{
  x: number;
  y: number;
  s?: number;
  now: number;
  trials: Trial[];
  dur?: number;
  showButton?: number;
  goOn?: "nonword" | "word" | "both";
  opacity?: number;
}> = ({ x, y, s = 1, now, trials, dur = 1.6, showButton = 1, goOn = "nonword", opacity = 1 }) => {
  if (opacity <= 0.001) return null;
  const { t, k } = trialAt(now, trials, dur);
  const fix = t === null || k < 0.18;
  const pressed = t !== null && k > 0.45 && k < 0.8 && (goOn === "both" || (goOn === "nonword" ? !t.word : t.word));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <Monitor w={300} h={180} />
      {fix ? (
        <g stroke={C.text} strokeWidth={4}>
          <line x1={-12} y1={0} x2={12} y2={0} />
          <line x1={0} y1={-12} x2={0} y2={12} />
        </g>
      ) : null}
      {showButton > 0 && (
        <g transform="translate(0 185)" opacity={clamp(showButton)}>
          <rect x={-70} y={-18} width={140} height={44} rx={12} fill="#2B3366" />
          <circle cx={0} cy={2} r={15} fill={pressed ? "#FFD23F" : "#4A5390"} />
          {pressed && <circle cx={0} cy={2} r={26} fill="#FFD23F" opacity={0.25} />}
        </g>
      )}
    </g>
  );
};

/** HTML for the letter string on a LexScreen placed at (x, y, s). */
export const LexText: React.FC<{ x: number; y: number; s?: number; now: number; trials: Trial[]; dur?: number; opacity?: number }> = ({
  x,
  y,
  s = 1,
  now,
  trials,
  dur = 1.6,
  opacity = 1,
}) => {
  const { t, k } = trialAt(now, trials, dur);
  if (!t || k < 0.18 || opacity <= 0.001) return null;
  return (
    <div
      dir="rtl"
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%, -50%)",
        fontFamily: "Rubik",
        fontSize: 40 * s,
        fontWeight: 600,
        color: t.color ?? C.text,
        opacity: opacity * clamp((k - 0.18) * 8),
      }}
    >
      {t.text}
    </div>
  );
};
