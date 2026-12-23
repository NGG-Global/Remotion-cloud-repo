import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, Cam, Lines, R, Stage, lin, mix, ramp, useDur, useT } from "./kit";
import { BeringArt } from "./maps";

const PW = 430,
  PH = 590;
/** A photographic texture filling its parent (an <Img>, so a frame never renders before it has loaded). */
const Texture: React.FC<{ src: string }> = ({ src }) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
    }}
  />
);
const Paper: React.FC = () => (
  <div style={{ position: "absolute", width: PW, height: PH }}>
    <Texture src="tx_paper.jpg" />
  </div>
);
const Wood: React.FC = () => (
  <Img
    src={staticFile("tx_wood.jpg")}
    style={{
      position: "absolute",
      width: 1600,
      height: 900,
      left: -160,
      top: -90,
    }}
  />
);

/** The text page facing the entry. */
const TextPage: React.FC<{ seed: string }> = ({ seed }) => (
  <svg width={PW} height={PH} style={{ position: "absolute" }}>
    <Lines x={42} y={52} w={164} n={39} seed={`${seed}a`} />
    <Lines x={224} y={52} w={164} n={39} seed={`${seed}b`} />
  </svg>
);

/** Original entry: the portrait plate from the 1950 volume. */
const Entry: React.FC = () => (
  <>
    <Paper />
    <div
      style={{
        position: "absolute",
        left: 52,
        top: 44,
        width: PW - 104,
        height: PH - 132,
        padding: 5,
        background: "#efe6cf",
        boxShadow: "0 0 0 1px #6b5e48",
      }}
    >
      <Img
        src={staticFile("beria2.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 20%",
          filter: "sepia(.35) contrast(.95)",
        }}
      />
    </div>
    <svg width={PW} height={PH} style={{ position: "absolute" }}>
      <Lines x={130} y={PH - 66} w={170} n={2} seed="cap" />
    </svg>
  </>
);

const Bering: React.FC = () => (
  <>
    <Paper />
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 44,
        width: PW - 80,
        height: 300,
        overflow: "hidden",
        boxShadow: "0 0 0 1.5px #4a4234",
      }}
    >
      <svg
        viewBox="180 0 860 720"
        width={PW - 80}
        height={300}
        preserveAspectRatio="xMidYMid slice"
      >
        <BeringArt />
      </svg>
    </div>
    <svg width={PW} height={PH} style={{ position: "absolute" }}>
      <Lines x={40} y={368} w={166} n={14} seed="ba" />
      <Lines x={224} y={368} w={166} n={14} seed="bb" />
    </svg>
  </>
);

const gutter = (side: "l" | "r"): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  background: `linear-gradient(${side === "l" ? 270 : 90}deg, rgba(20,12,4,.62), rgba(20,12,4,.16) 9%, transparent 24%, transparent 90%, rgba(20,12,4,.16))`,
});

/** Open volume seen from above. `cut` slices the page, `lift` removes it, `insert` seats the replacement. */
const OpenBook: React.FC<{
  cut?: number;
  lift?: number;
  insert?: number;
  scale?: number;
  x?: number;
  y?: number;
  rot?: number;
  half?: boolean;
}> = ({
  cut = 0,
  lift = 0,
  insert = 0,
  scale = 1,
  x = 0,
  y = 0,
  rot = 0,
  half,
}) => (
  <div
    style={{
      position: "absolute",
      left: 640,
      top: 360,
      transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(${scale})`,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: half ? -10 : -PW - 16,
        top: -PH / 2 - 12,
        width: half ? PW + 26 : PW * 2 + 32,
        height: PH + 24,
        background: "#4b1712",
        borderRadius: 5,
        boxShadow: "0 26px 60px rgba(0,0,0,.75)",
      }}
    />
    {[6, 4, 2].map((o) => (
      <div
        key={o}
        style={{
          position: "absolute",
          left: half ? 0 : -PW - o,
          top: -PH / 2 - o / 2,
          width: half ? PW + o : PW * 2 + o * 2,
          height: PH + o,
          background: "#b9ab88",
          boxShadow: "0 0 0 1px #8b7d5e",
        }}
      />
    ))}
    {!half && (
      <div
        style={{
          position: "absolute",
          left: -PW,
          top: -PH / 2,
          width: PW,
          height: PH,
        }}
      >
        <Paper />
        <TextPage seed="L" />
        <div style={gutter("l")} />
      </div>
    )}
    <div
      style={{
        position: "absolute",
        left: 0,
        top: -PH / 2,
        width: PW,
        height: PH,
      }}
    >
      <Paper />
      <TextPage seed="R" />
      <div style={gutter("r")} />
      {/* what is left of the page along the binding */}
      {lift > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 25,
            height: PH,

            boxShadow: "3px 0 6px rgba(0,0,0,.45)",
            clipPath: `polygon(0 0,${Array.from({ length: 24 }, (_, i) => `${78 + R(`j${i}`) * 22}% ${(i / 23) * 100}%`).join(",")},0 100%)`,
          }}
        >
          <Texture src="tx_paper.jpg" />
        </div>
      )}
    </div>
    {insert > 0 && (
      <div
        style={{
          position: "absolute",
          left: 14,
          top: -PH / 2,
          width: PW,
          height: PH,
          transform: `translate(${mix(760, 0, insert)}px,${mix(120, 0, insert)}px) rotate(${mix(13, 0.5, insert)}deg)`,
          boxShadow: `0 ${mix(26, 3, insert)}px ${mix(50, 8, insert)}px rgba(0,0,0,.5)`,
        }}
      >
        <Bering />
      </div>
    )}
    {lift < 1 && (
      <div
        style={{
          position: "absolute",
          left: lift > 0 ? 22 : 0,
          top: -PH / 2,
          width: PW,
          height: PH,
          transform: `translate(${lift * lift * 900}px,${-lift * 210}px) rotate(${lift * 21}deg) scale(${1 + lift * 0.18})`,
          boxShadow:
            lift > 0
              ? `0 ${20 + lift * 50}px ${30 + lift * 60}px rgba(0,0,0,.5)`
              : undefined,
        }}
      >
        <Entry />
        {lift === 0 && <div style={gutter("r")} />}
        {cut > 0 && lift === 0 && (
          <div
            style={{
              position: "absolute",
              left: 22,
              top: 0,
              width: 2.4,
              height: PH * cut,
              background: "#1a0f08",
              boxShadow: "2px 0 5px rgba(0,0,0,.6)",
            }}
          />
        )}
      </div>
    )}
    {cut > 0 && lift < 0.12 && (
      <svg
        width={300}
        height={460}
        style={{
          position: "absolute",
          left: 22,
          top: -PH / 2 + PH * cut - 8,
          overflow: "visible",
          opacity: 1 - lin(lift, 0, 0.1),
          filter: "drop-shadow(10px 14px 9px rgba(0,0,0,.55))",
        }}
      >
        <defs>
          <linearGradient id="bl" x1="0" x2="1">
            <stop offset="0" stopColor="#e9e6df" />
            <stop offset=".5" stopColor="#8f8d88" />
            <stop offset="1" stopColor="#c9c6bf" />
          </linearGradient>
        </defs>
        <g transform="rotate(-27)">
          <path d="M0,0 L17,34 L17,120 L0,120Z" fill="url(#bl)" />
          <path
            d="M-5,112 L23,112 L27,430 L-9,430Z"
            fill="#241a13"
            stroke="#5a4634"
          />
          <circle cx={9} cy={140} r={3.4} fill="#a88b5c" />
          <circle cx={9} cy={176} r={3.4} fill="#a88b5c" />
        </g>
      </svg>
    )}
  </div>
);

const Spine: React.FC<{ x: number; i: number; dy?: number; pull?: number }> = ({
  x,
  i,
  dy = 0,
  pull = 0,
}) => (
  <g transform={`translate(${x},${dy}) scale(${1 + pull * 0.1})`}>
    <rect
      width={70}
      height={420}
      rx={5}
      fill={["#4d1813", "#521a14", "#48150f"][i % 3]}
    />
    <rect width={70} height={420} rx={5} fill="url(#sp)" />
    {[46, 60, 300, 314].map((y) => (
      <rect
        key={y}
        x={3}
        y={y}
        width={64}
        height={y % 4 ? 2 : 4}
        fill="#b8904c"
        opacity={0.8}
      />
    ))}
    <rect x={15} y={92} width={40} height={6} fill="#b8904c" opacity={0.75} />
    <rect x={20} y={106} width={30} height={4} fill="#b8904c" opacity={0.6} />
    <path
      d="M35,344 l5,11 12,1 -9,8 3,12 -11,-6 -11,6 3,-12 -9,-8 12,-1Z"
      fill="#b8904c"
      opacity={0.8}
    />
  </g>
);

/** Identical volumes in identical homes; then the letter arrives. */
export const Shelf: React.FC = () => {
  const t = useT();
  if (t >= 6) return <Envelope t={t - 6} />;
  const pull = ramp(t, 2.6, 5.2);
  return (
    <Stage vignette={0.8}>
      <Cam from={1.05} to={1.24} origin="56% 50%" x={[60, -30]}>
        <svg viewBox="0 0 1280 720" width={1280} height={720}>
          <defs>
            <linearGradient id="sp" x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity=".6" />
              <stop offset=".3" stopColor="#fff" stopOpacity=".09" />
              <stop offset=".6" stopColor="#000" stopOpacity=".1" />
              <stop offset="1" stopColor="#000" stopOpacity=".7" />
            </linearGradient>
            <radialGradient id="lamp" cx=".56" cy=".42" r=".55">
              <stop offset="0" stopColor="#ffcf8a" stopOpacity=".15" />
              <stop offset="1" stopColor="#000" stopOpacity=".55" />
            </radialGradient>
          </defs>
          <rect x={-100} y={-50} width={1500} height={900} fill="#100c09" />
          {Array.from({ length: 20 }, (_, i) =>
            i === 10 ? null : <Spine key={i} i={i} x={-60 + i * 72} dy={150} />,
          )}
          <rect x={-100} y={570} width={1500} height={34} fill="#2b1d14" />
          <rect x={-100} y={570} width={1500} height={4} fill="#4d3523" />
          <rect x={-100} y={100} width={1500} height={26} fill="#1d130d" />
          <rect x={660} y={150} width={70} height={420} fill="#050302" />
          <g
            style={{
              filter: `drop-shadow(0 ${pull * 24}px ${pull * 18}px rgba(0,0,0,.8))`,
            }}
          >
            <Spine i={1} x={660 - pull * 4} dy={150 + pull * 30} pull={pull} />
          </g>
          <rect x={-100} y={-50} width={1500} height={900} fill="url(#lamp)" />
        </svg>
      </Cam>
    </Stage>
  );
};

const Envelope: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, 0, 0.9);
  const open = ramp(t, 1.3, 2.4);
  return (
    <Stage vignette={0.75}>
      <Wood />
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 390,
          transform: `translate(${mix(-900, 0, k)}px,${mix(220, 0, k)}px) rotate(${mix(-26, -4, k)}deg) scale(${mix(1.12, 1.18, lin(t, 0, 3))})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -225,
            top: mix(-140, -262, open),
            width: 450,
            height: 270,

            boxShadow: "0 3px 10px rgba(0,0,0,.4)",
          }}
        >
          <Texture src="tx_paper.jpg" />
          <svg width={450} height={270} style={{ position: "absolute" }}>
            <Lines x={44} y={36} w={360} n={8} gap={16} seed="let" />
          </svg>
        </div>
        <svg
          width={520}
          height={320}
          style={{
            position: "absolute",
            left: -260,
            top: -150,
            filter: "drop-shadow(0 18px 20px rgba(0,0,0,.6))",
          }}
        >
          <path
            d="M0,0 L520,0 L520,320 L0,320Z"
            fill="#a8936a"
            opacity={open > 0.02 ? 0 : 1}
          />
          <path d="M0,8 L260,190 L520,8 L520,320 L0,320Z" fill="#b7a279" />
          <path
            d="M0,320 L225,150 L295,150 L520,320Z"
            fill="#c2ae85"
            stroke="#8c7850"
            strokeWidth={1.2}
          />
          <path
            d={`M0,8 L260,${mix(196, -150, open)} L520,8Z`}
            fill={open > 0.5 ? "#8f7b53" : "#bda97f"}
            stroke="#8c7850"
            strokeWidth={1.2}
            opacity={open > 0.5 ? 0 : 1}
          />
          {open < 0.3 && (
            <circle
              cx={260}
              cy={178}
              r={24}
              fill={C.red}
              opacity={1 - open * 3}
            />
          )}
        </svg>
      </div>
    </Stage>
  );
};

/** 0-8.2 s: the page is cut out and a new one takes its place. */
export const CutPage: React.FC<{ slow?: number }> = ({ slow = 1 }) => {
  const t = useT() / slow;
  return (
    <Stage vignette={0.7}>
      <Wood />
      <OpenBook
        cut={ramp(t, 0.9, 3.7)}
        lift={ramp(t, 4.0, 5.7) ** 1}
        insert={ramp(t, 5.5, 7.2)}
        scale={mix(1.16, 1.3, lin(t, 0, 8.2))}
        x={mix(-110, -190, lin(t, 0, 8.2))}
        rot={-2.2}
      />
    </Stage>
  );
};

/** Close on the replacement: harmless geography. */
export const BeringPage: React.FC = () => {
  const k = lin(useT(), 0, useDur());
  return (
    <Stage vignette={0.45}>
      <AbsoluteFill
        style={{
          transform: `rotate(${mix(-3, -1, k)}deg) scale(${mix(1.35, 1.12, k)}) translate(${mix(70, -20, k)}px,${mix(-20, 10, k)}px)`,
        }}
      >
        <svg viewBox="0 0 1280 720" width={1280} height={720}>
          <BeringArt />
        </svg>
        <AbsoluteFill
          style={{
            mixBlendMode: "multiply",
            opacity: 0.8,
          }}
        >
          <Texture src="tx_wide.jpg" />
        </AbsoluteFill>
      </AbsoluteFill>
    </Stage>
  );
};

/** The original page, close, as light passes across it. */
export const OldPage: React.FC = () => {
  const k = lin(useT(), 0, useDur());
  return (
    <Stage vignette={0.8}>
      <Wood />
      <OpenBook
        scale={mix(1.5, 2.05, k)}
        x={mix(-250, -430, k)}
        y={mix(60, 150, k)}
        rot={mix(-3, -1, k)}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, rgba(0,0,0,.72) ${mix(-30, 0, k)}%, transparent ${mix(20, 45, k)}%, transparent ${mix(60, 95, k)}%, rgba(0,0,0,.7) ${mix(100, 135, k)}%)`,
        }}
      />
    </Stage>
  );
};

/** The finished swap, then the cover comes down. */
export const CloseBook: React.FC = () => {
  const t = useT();
  const c = ramp(t, 2.6, 5.4);
  return (
    <Stage vignette={0.85}>
      <Wood />
      <AbsoluteFill style={{ transform: `translateX(${mix(0, -215, c)}px)` }}>
        <OpenBook
          lift={1}
          insert={1}
          scale={mix(1.12, 1.0, lin(t, 0, useDur()))}
          rot={-1.5}
          half={c > 0.001}
        />
        <div style={{ position: "absolute", inset: 0, perspective: 2200 }}>
          <div
            style={{
              position: "absolute",
              left: 640,
              top: 360 - PH / 2 - 12,
              width: PW + 16,
              height: PH + 24,
              transformOrigin: "0% 50%",
              transform: `rotate(-1.5deg) rotateY(${mix(-180, 0, c)}deg)`,
              background: "#4b1712",
              opacity: c > 0.001 ? 1 : 0,
              boxShadow: "0 20px 60px rgba(0,0,0,.7)",
              borderRadius: 4,
            }}
          >
            {c <= 0.5 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 12,
                  width: PW,
                  height: PH,
                  transform: "scaleX(-1)",
                }}
              >
                <Paper />
                <TextPage seed="L" />
                <div style={gutter("l")} />
              </div>
            )}
            {c > 0.5 && (
              <svg width={PW + 16} height={PH + 24}>
                <rect
                  x={20}
                  y={20}
                  width={PW - 24}
                  height={PH - 16}
                  fill="none"
                  stroke="#b8904c"
                  strokeWidth={2.5}
                  opacity={0.75}
                />
                <path
                  transform={`translate(${PW / 2 - 40},210) scale(3.2)`}
                  d="M15,0 l5,11 12,1 -9,8 3,12 -11,-6 -11,6 3,-12 -9,-8 12,-1Z"
                  fill="#b8904c"
                  opacity={0.85}
                />
              </svg>
            )}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: "#000",
          opacity: lin(t, useDur() - 0.8, useDur()) * 0.75,
        }}
      />
    </Stage>
  );
};
