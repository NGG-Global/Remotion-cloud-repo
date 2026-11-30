import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { noise, Stage, View } from "../engine";

/**
 * The briefing room (public/bts/briefing-room.jpg, 1672×941) as a set: the
 * projector, the lamp on the lectern, the access light by the door and the
 * ceiling lights can each be driven per frame.
 */
export const ROOM = { src: "bts/briefing-room.jpg", w: 1672, h: 941 } as const;

/** Places in the room, in image pixels. */
export const SPOT = {
  wide: { x: 836, y: 470, w: 1672 },
  screen: { x: 828, y: 320, w: 760 },
  screenRect: { x: 557, y: 148, w: 543, h: 344 },
  figure: { x: 724, y: 322, w: 330 },
  lectern: { x: 790, y: 520, w: 760 },
  lamp: { x: 762, y: 471 },
  door: { x: 190, y: 330, w: 640 },
  led: { x: 219, y: 345 },
  whiteboard: { x: 1292, y: 378, w: 560 },
  cabinets: { x: 1470, y: 470, w: 560 },
  seats: { x: 836, y: 760, w: 1100 },
  projector: { x: 818, y: 48 },
} as const;

const SCREEN_CLIP = `polygon(${SPOT.screenRect.x}px ${SPOT.screenRect.y}px, ${
  SPOT.screenRect.x + SPOT.screenRect.w
}px ${SPOT.screenRect.y}px, ${SPOT.screenRect.x + SPOT.screenRect.w}px ${
  SPOT.screenRect.y + SPOT.screenRect.h
}px, ${SPOT.screenRect.x}px ${SPOT.screenRect.y + SPOT.screenRect.h}px)`;

export type RoomState = {
  /** Projector: 1 on, 0 off. */
  projector?: number;
  /** Projector flicker amount. */
  flicker?: number;
  /** Lamp on the lectern, 0..1. */
  lamp?: number;
  /** Access light: 0 red, 1 green. */
  green?: number;
  /** Room lights: 1 as photographed, 0 dark (the screen still glows). */
  lights?: number;
  /** Colour treatment: 0 as photographed, 1 the finished grade. */
  grade?: number;
  /** Desaturate, 0..1. */
  mono?: number;
  /** The red access light, drawn above the darkness so it survives lights-out. */
  redLed?: number;
};

export const Room: React.FC<{
  readonly view: View;
  readonly T: number;
  readonly state?: RoomState;
  readonly screen?: React.ReactNode;
  readonly children?: React.ReactNode;
}> = ({ view, T, state = {}, screen, children }) => {
  const {
    projector = 1,
    flicker = 0.5,
    lamp = 0,
    green = 0,
    lights = 1,
    grade = 0.6,
    mono = 0,
    redLed = 0,
  } = state;
  const flick =
    1 -
    flicker *
      (0.05 * noise(T * 9, 1) + (noise(T * 1.3, 2) > 0.86 ? 0.25 * noise(T * 31, 3) : 0));
  const sr = SPOT.screenRect;
  const filter = `saturate(${(1 - mono) * (1 - 0.25 * grade)}) contrast(${1 + 0.08 * grade})`;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Stage view={view} w={ROOM.w} h={ROOM.h} src={ROOM.src} imgStyle={{ filter }}>
        {/* the projected image itself, with flicker */}
        <div
          style={{
            position: "absolute",
            left: sr.x,
            top: sr.y,
            width: sr.w,
            height: sr.h,
            background: "#dfe6ee",
            mixBlendMode: "multiply",
            opacity: (1 - flick) * projector,
          }}
        />
        {screen ? (
          <div style={{ position: "absolute", left: sr.x, top: sr.y, width: sr.w, height: sr.h, overflow: "hidden" }}>
            {screen}
          </div>
        ) : null}
        {/* projector off: the screen goes to an unlit grey */}
        <div
          style={{
            position: "absolute",
            left: sr.x - 6,
            top: sr.y - 6,
            width: sr.w + 12,
            height: sr.h + 12,
            background: "#2a2c2f",
            opacity: (1 - projector) * 0.92,
          }}
        />
        {/* projector beam */}
        <svg
          width={ROOM.w}
          height={ROOM.h}
          style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", opacity: 0.18 * projector * flick }}
        >
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cfd8e2" stopOpacity={0.9} />
              <stop offset="1" stopColor="#cfd8e2" stopOpacity={0} />
            </linearGradient>
          </defs>
          <polygon
            points={`${SPOT.projector.x - 14},${SPOT.projector.y + 20} ${SPOT.projector.x + 14},${SPOT.projector.y + 20} ${
              sr.x + sr.w
            },${sr.y + sr.h} ${sr.x},${sr.y + sr.h}`}
            fill="url(#beam)"
          />
        </svg>
        {/* lamp on the lectern */}
        <div
          style={{
            position: "absolute",
            left: SPOT.lamp.x - 220,
            top: SPOT.lamp.y - 160,
            width: 440,
            height: 360,
            background:
              "radial-gradient(ellipse 50% 50% at 50% 40%, rgba(255,196,120,0.55) 0%, rgba(255,170,90,0.18) 35%, rgba(255,160,80,0) 70%)",
            mixBlendMode: "screen",
            opacity: lamp * (0.92 + 0.08 * noise(T * 6, 5)),
          }}
        />
        {/* access light by the door */}
        <div
          style={{
            position: "absolute",
            left: SPOT.led.x - 30,
            top: SPOT.led.y - 30,
            width: 60,
            height: 60,
            borderRadius: 30,
            background: "radial-gradient(circle, rgba(70,255,140,0.95) 0%, rgba(40,220,110,0.35) 30%, rgba(0,0,0,0) 70%)",
            mixBlendMode: "screen",
            opacity: green,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: SPOT.led.x - 9,
            top: SPOT.led.y - 20,
            width: 18,
            height: 40,
            borderRadius: 4,
            background: "#1a1d1b",
            opacity: green * 0.85,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: SPOT.led.x - 5,
            top: SPOT.led.y - 6,
            width: 10,
            height: 12,
            borderRadius: 3,
            background: "#5dffa0",
            boxShadow: "0 0 12px 4px rgba(80,255,150,0.7)",
            opacity: green,
          }}
        />
        {/* room lights down; the projected screen keeps its own light */}
        {lights < 1 ? (
          <>
            <div style={{ position: "absolute", inset: 0, background: "#000", opacity: (1 - lights) * 0.94 }} />
            <Img
              src={staticFile(ROOM.src)}
              style={{ maxWidth: "none",
                position: "absolute",
                left: 0,
                top: 0,
                width: ROOM.w,
                height: ROOM.h,
                clipPath: SCREEN_CLIP,
                filter,
                opacity: projector * (1 - lights) * flick * 0.9,
              }}
            />
          </>
        ) : null}
        {redLed > 0 ? (
          <div
            style={{
              position: "absolute",
              left: SPOT.led.x - 26,
              top: SPOT.led.y - 26,
              width: 52,
              height: 52,
              borderRadius: 26,
              background: "radial-gradient(circle, rgba(255,60,40,0.95) 0%, rgba(255,40,30,0.3) 28%, rgba(0,0,0,0) 70%)",
              opacity: redLed,
            }}
          />
        ) : null}
        {children}
      </Stage>
      {/* grade: lift the blacks toward blue-steel, warm the highlights a touch */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(40,60,80,0.18), rgba(10,12,16,0.25))",
          mixBlendMode: "soft-light",
          opacity: grade,
        }}
      />
    </AbsoluteFill>
  );
};
