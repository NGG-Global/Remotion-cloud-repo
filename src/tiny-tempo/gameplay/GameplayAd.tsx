import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { Grain } from "../components/stage";
import { TT } from "../theme";
import { tinyTempoFonts } from "../fonts";
import { Captions, groupWords } from "./Captions";
import { EndCard } from "./EndCard";
import { GameScreen, tapsOnScreen, timeShots, type Shot } from "./GameScreen";
import { UNCAPTIONED_SHIFT } from "./layout";
import type { Word } from "./narration";
import { TapFinger, type FingerWindow } from "./TapFinger";

export type GameplayAdSpec = {
  readonly narration: string;
  readonly words: readonly Word[];
  /** False drops the captions and centres the game card in the frame. */
  readonly captions?: boolean;
  readonly captionSizes: readonly number[];
  readonly emphasis: readonly string[];
  readonly shots: readonly Shot[];
  readonly finger: readonly FingerWindow[];
  /** Ad seconds of presses the capture did not log as taps, such as a button. */
  readonly presses?: readonly number[];
  readonly end: number;
  readonly endCard: {
    readonly nameAt: number;
    readonly ctaAt: number;
    readonly cta: string;
    readonly line: string;
  };
};

// Referenced so the bundler keeps the font loads (see ../fonts.ts).
void tinyTempoFonts;

/** Game audio under the voice, and up between lines. */
const UNDER_VOICE = 0.32;
const ATTACK = 0.07;
const RELEASE = 0.32;

const makeDuck =
  (words: readonly Word[]) =>
  (t: number): number => {
    let gap = Infinity;
    for (const [, start, end] of words) {
      if (t >= start - ATTACK && t <= end) return UNDER_VOICE;
      if (t > end) gap = Math.min(gap, (t - end) / RELEASE);
      else gap = Math.min(gap, (start - ATTACK - t) / ATTACK);
    }
    const p = Math.min(1, gap);
    const eased = p * p * (3 - 2 * p);
    return UNDER_VOICE + (1 - UNDER_VOICE) * eased;
  };

/**
 * A portrait gameplay ad: the voice-over on top, the captured game in a card,
 * the thumb that played it, captions, and the close.
 */
export const GameplayAd: React.FC<{ readonly spec: GameplayAdSpec }> = ({
  spec,
}) => {
  const shots = useMemo(() => timeShots(spec.shots, spec.end), [spec]);
  const taps = useMemo(() => tapsOnScreen(shots), [shots]);
  const presses = useMemo(
    () => [...taps, ...(spec.presses ?? [])].sort((a, b) => a - b),
    [taps, spec],
  );
  const groups = useMemo(
    () => groupWords(spec.words, spec.captionSizes),
    [spec],
  );
  const emphasis = useMemo(() => new Set(spec.emphasis), [spec]);
  const duck = useMemo(() => makeDuck(spec.words), [spec]);
  const captioned = spec.captions ?? true;

  return (
    <AbsoluteFill style={{ backgroundColor: TT.coral }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 8%, ${TT.coralLit} 0%, ${TT.coral} 40%, ${TT.coralDeep} 100%)`,
        }}
      />
      <Grain opacity={0.1} />
      <AbsoluteFill
        style={{
          transform: captioned
            ? undefined
            : `translateY(${UNCAPTIONED_SHIFT}px)`,
        }}
      >
        <GameScreen shots={shots} taps={taps} duck={duck} />
        <TapFinger taps={presses} windows={spec.finger} />
      </AbsoluteFill>
      <EndCard {...spec.endCard} />
      {captioned ? <Captions groups={groups} emphasis={emphasis} /> : null}
      <Audio src={staticFile(spec.narration)} />
    </AbsoluteFill>
  );
};
