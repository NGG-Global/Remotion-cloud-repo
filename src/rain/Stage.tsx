/**
 * The instrumental shots: who is on stage and where.
 */
import React from "react";
import { Choir } from "./band/Choir";
import { Drums } from "./band/Drums";
import { Guitar } from "./band/Guitar";
import { Keys } from "./band/Keys";
import { Buddy, ink } from "./band/parts";
import { H, W } from "./Ground";
import { backOut, decay, ramp } from "./math";
import { Palette } from "./palette";
import type { StageId } from "./shots";
import { hit, lastPitch, level } from "./song";

type StageProps = { t: number; pal: Palette; from: number; to: number };

const GuitarHero: React.FC<StageProps & { bass?: boolean }> = ({
  t,
  pal,
  bass = false,
}) => {
  const heard = lastPitch(bass ? "bass" : "lead", t, 0.6);
  const lean = Math.sin(t * 1.3) * 2.5 + decay(hit("snare", t).since, 7) * 1.5;
  return (
    <g>
      <Buddy
        kind={bass ? "cloud" : "drop"}
        x={bass ? 1040 : 1010}
        y={bass ? 560 : 540}
        t={t}
        pal={pal}
        scale={bass ? 1.25 : 1.3}
        look={[-0.8, -0.6]}
        open={heard.age < 0.15 ? 0.5 + level.other(t) * 0.5 : 0}
        r={Math.sin(t * 2.6) * 5}
        color={bass ? "#FFFFFF" : undefined}
      />
      <g
        transform={`translate(${bass ? 330 : 350},${bass ? 400 : 420}) rotate(${-13 + lean}) scale(${bass ? 1.05 : 1.12})`}
      >
        <Guitar
          t={t}
          pal={pal}
          bass={bass}
          color={bass ? pal.fills[2] : undefined}
        />
      </g>
    </g>
  );
};

/** Four panels, one per player, arriving one after the other. */
const Band: React.FC<StageProps> = ({ t, pal, from }) => {
  const gutter = 14;
  const pw = (W - gutter * 3) / 2;
  const ph = (H - gutter * 3) / 2;
  const panels: {
    x: number;
    y: number;
    color: string;
    body: React.ReactNode;
    bump: number;
  }[] = [
    {
      x: gutter,
      y: gutter,
      color: pal.fills[1],
      bump: decay(hit("kick", t).since, 9),
      body: (
        <g transform="translate(310,196) scale(0.56)">
          <Drums t={t} pal={pal} />
        </g>
      ),
    },
    {
      x: gutter * 2 + pw,
      y: gutter,
      color: pal.fills[2],
      bump: level.other(t) * 0.4,
      body: (
        <g transform="translate(200,200) rotate(-12) scale(0.62)">
          <Guitar t={t} pal={pal} />
        </g>
      ),
    },
    {
      x: gutter,
      y: gutter * 2 + ph,
      color: pal.fills[3],
      bump: level.bass(t) * 0.4,
      body: (
        <g transform="translate(170,190) rotate(-10) scale(0.58)">
          <Guitar t={t} pal={pal} bass color={pal.fills[1]} />
        </g>
      ),
    },
    {
      x: gutter * 2 + pw,
      y: gutter * 2 + ph,
      color: pal.fills[0],
      bump: decay(hit("snare", t).since, 9),
      body: (
        <g transform="translate(310,236) scale(0.5)">
          <Keys t={t} pal={pal} />
        </g>
      ),
    },
  ];
  return (
    <g>
      <rect width={W} height={H} fill={pal.ink} />
      {panels.map((p, k) => {
        const a = t - from - k * 0.4765;
        if (a < 0) return null;
        const s = backOut(a / 0.3, 1.6) * (1 + p.bump * 0.025);
        return (
          <g
            key={k}
            transform={`translate(${p.x + pw / 2},${p.y + ph / 2}) scale(${s}) translate(${-pw / 2},${-ph / 2})`}
          >
            <clipPath id={`panel-${k}`}>
              <rect width={pw} height={ph} rx={26} />
            </clipPath>
            <rect
              width={pw}
              height={ph}
              rx={26}
              fill={k === 3 ? pal.ground : p.color}
            />
            <g clipPath={`url(#panel-${k})`}>{p.body}</g>
            <rect width={pw} height={ph} rx={26} fill="none" {...ink(pal, 6)} />
          </g>
        );
      })}
    </g>
  );
};

export const Stage: React.FC<StageProps & { stage: StageId }> = (props) => {
  const { stage, t, pal, from, to } = props;
  // A slow push in over the shot, and a nudge on every backbeat.
  const push =
    1 + 0.035 * ramp(t, from, to) + 0.012 * decay(hit("snare", t).since, 8);
  const camera = `translate(${W / 2},${H / 2}) scale(${push}) translate(${-W / 2},${-H / 2})`;
  switch (stage) {
    case "drums":
      return (
        <g transform={camera}>
          <g transform="translate(640,430) scale(1.12)">
            <Drums t={t} pal={pal} />
          </g>
        </g>
      );
    case "guitar":
      return (
        <g transform={camera}>
          <GuitarHero {...props} />
        </g>
      );
    case "bass":
      return (
        <g transform={camera}>
          <GuitarHero {...props} bass />
        </g>
      );
    case "keys":
      return (
        <g transform={camera}>
          <g transform="translate(640,505) scale(1.02)">
            <Keys t={t} pal={pal} />
          </g>
        </g>
      );
    case "choir":
      return (
        <g transform={camera}>
          <g transform="translate(640,400) scale(1.5)">
            <Choir t={t} pal={pal} />
          </g>
        </g>
      );
    case "duo":
      // Guitar over keys: the lick and the chords under it.
      return (
        <g transform={camera}>
          <g transform="translate(640,548) scale(0.86)">
            <Keys t={t} pal={pal} buddy={false} />
          </g>
          <g transform="translate(330,215) rotate(-7) scale(0.8)">
            <Guitar t={t} pal={pal} />
          </g>
        </g>
      );
    case "bow": {
      // Everyone, for the last bars.
      return (
        <g transform={camera}>
          <g transform="translate(640,300) scale(0.62)">
            <Drums t={t} pal={pal} />
          </g>
          <g transform="translate(150,585) rotate(-8) scale(0.5)">
            <Guitar t={t} pal={pal} notes={false} />
          </g>
          <g transform="translate(980,600) scale(0.42)">
            <Keys t={t} pal={pal} buddy={false} />
          </g>
          <Buddy
            kind="drop"
            x={110}
            y={330}
            t={t}
            pal={pal}
            scale={0.9}
            look={[0.6, 0.3]}
            open={level.vocals(t)}
            r={Math.sin(t * 2.4) * 6}
          />
          <Buddy
            kind="sun"
            x={1160}
            y={330}
            t={t}
            pal={pal}
            scale={0.8}
            look={[-0.6, 0.3]}
            open={level.vocals(t)}
          />
        </g>
      );
    }
    case "band":
      return <Band {...props} />;
    case "empty":
      return null;
  }
};
