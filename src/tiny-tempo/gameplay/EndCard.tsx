import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BODY, DISPLAY, faces, TT } from "../theme";
import { PORTRAIT } from "./layout";

type EndCardProps = {
  /** Ad seconds the name lands. */
  readonly nameAt: number;
  /** Ad seconds the call to action lands. */
  readonly ctaAt: number;
  readonly cta: string;
  readonly line: string;
};

const springAt = (t: number, at: number, stiffness = 170, damping = 12) =>
  spring({
    frame: Math.round((t - at) * PORTRAIT.fps),
    fps: PORTRAIT.fps,
    config: { damping, stiffness, mass: 0.6 },
  });

/**
 * The close: the game's icon and name over the dimmed title screen, then the
 * button. The button presses on the 120 BPM beat the game is built on.
 */
export const EndCard: React.FC<EndCardProps> = ({
  nameAt,
  ctaAt,
  cta,
  line,
}) => {
  const frame = useCurrentFrame();
  const t = frame / PORTRAIT.fps;
  if (t < nameAt - 0.3) return null;

  const scrim = interpolate(t, [nameAt - 0.3, nameAt + 0.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const icon = springAt(t, nameAt);
  const name = springAt(t, nameAt + 0.12);
  const button = springAt(t, ctaAt, 200, 11);
  const tag = springAt(t, ctaAt + 0.25);
  const beat = ((t - ctaAt) / 0.5) % 1;
  const press =
    t > ctaAt + 0.4 && beat < 0.16 ? Math.sin((beat / 0.16) * Math.PI) : 0;
  const coral = faces(TT.coral);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, ${TT.paper}fa 0%, ${TT.paper}f0 50%, ${TT.coral}e6 100%)`,
          opacity: scrim,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 430 }}>
        <Img
          src={staticFile("img/tiny-tempo-icon.jpg")}
          alt="Tiny Tempo icon"
          style={{
            width: 330,
            height: 330,
            borderRadius: 76,
            border: `12px solid ${TT.inkDeep}`,
            boxShadow: `0 18px 0 ${TT.inkDeep}`,
            objectFit: "cover",
            opacity: Math.min(1, icon * 2),
            transform: `translateY(${(1 - icon) * 140}px) scale(${0.6 + icon * 0.4}) rotate(${(1 - icon) * -10}deg)`,
          }}
        />
        <div
          style={{
            marginTop: 64,
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 150,
            lineHeight: 0.92,
            letterSpacing: "-0.03em",
            textAlign: "center",
            color: TT.cream,
            WebkitTextStroke: `16px ${TT.inkDeep}`,
            paintOrder: "stroke fill",
            textShadow: `0 12px 0 ${TT.inkDeep}`,
            opacity: Math.min(1, name * 2),
            transform: `translateY(${(1 - name) * 60}px) scale(${0.8 + name * 0.2})`,
          }}
        >
          Tiny Tempo
        </div>
        <div
          style={{
            position: "relative",
            marginTop: 96,
            width: 760,
            height: 176,
            opacity: Math.min(1, button * 2),
            transform: `translateY(${(1 - button) * 80 + press * 10}px) scale(${(0.7 + button * 0.3) * (1 - press * 0.03)})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "18px 0 0 0",
              borderRadius: 48,
              background: coral.edge,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: `${press * 12}px 0 ${18 - press * 12}px 0`,
              borderRadius: 48,
              background: coral.face,
              border: `8px solid ${TT.inkDeep}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 28,
              boxShadow: `inset 0 14px 0 ${coral.lit}`,
            }}
          >
            <svg width="62" height="70" viewBox="0 0 36 40" aria-hidden>
              <path
                d="M5 4 L32 20 L5 36 Z"
                fill={TT.cream}
                stroke={TT.inkDeep}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: 84,
                color: TT.cream,
                WebkitTextStroke: `10px ${TT.inkDeep}`,
                paintOrder: "stroke fill",
                letterSpacing: "-0.02em",
              }}
            >
              {cta}
            </span>
          </div>
        </div>
        <div
          style={{
            marginTop: 54,
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 46,
            color: TT.inkDeep,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 20}px)`,
          }}
        >
          {line}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
