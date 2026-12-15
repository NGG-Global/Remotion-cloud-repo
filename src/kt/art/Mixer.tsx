import React from "react";
import { clamp } from "../engine/time";
import { C, MOD, MOD_LABEL, type ModKey } from "../theme";

/**
 * The mixing desk metaphor: one channel per kind of information, a fader
 * per channel. Levels are an illustration of relative weighting, never data,
 * and every scene that shows the desk carries that note.
 */

export const MIX_CHANNELS: ModKey[] = ["sensory", "motor", "emotion", "mental", "social", "language"];

export type Levels = Partial<Record<ModKey, number>>;

export const Mixer: React.FC<{
  x: number;
  y: number;
  s?: number;
  levels: Levels;
  show?: Partial<Record<ModKey, number>>;
  now: number;
  opacity?: number;
  channels?: ModKey[];
}> = ({ x, y, s = 1, levels, show = {}, now, opacity = 1, channels = MIX_CHANNELS }) => {
  if (opacity <= 0.001) return null;
  const n = channels.length;
  const cw = 96;
  const W = n * cw + 60;
  const top = -170;
  const slotTop = -110;
  const slotH = 200;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <rect x={-W / 2} y={top} width={W} height={380} rx={26} fill="#1B2148" stroke="#323B74" strokeWidth={3} />
      <rect x={-W / 2 + 14} y={top + 12} width={W - 28} height={30} rx={8} fill="#0D1130" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={-W / 2 + 34 + i * 18} cy={top + 27} r={4} fill={i < 3 ? "#4FD88B" : "#323B74"} />
      ))}
      {channels.map((k, i) => {
        // Mixer channels read right to left, like the Hebrew labels under them.
        const cx = W / 2 - 30 - cw / 2 - i * cw;
        const v = clamp(show[k] ?? 1);
        const lv = clamp(levels[k] ?? 0);
        const col = MOD[k];
        const knobY = slotTop + slotH - lv * slotH;
        const meter = lv * (0.92 + 0.08 * Math.sin(now * 9 + i * 1.7));
        return (
          <g key={k} opacity={v} transform={`translate(${cx} 0)`}>
            {/* meter */}
            <rect x={-30} y={slotTop} width={9} height={slotH} rx={4} fill="#0D1130" />
            <rect x={-30} y={slotTop + slotH * (1 - meter)} width={9} height={slotH * meter} rx={4} fill={col} opacity={0.9} />
            {/* fader slot */}
            <rect x={-5} y={slotTop} width={10} height={slotH} rx={5} fill="#0D1130" />
            <rect x={-5} y={knobY} width={10} height={slotTop + slotH - knobY} rx={5} fill={col} opacity={0.55} />
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <line key={t} x1={12} y1={slotTop + slotH * t} x2={22} y2={slotTop + slotH * t} stroke="#3C4682" strokeWidth={2} />
            ))}
            <rect x={-24} y={knobY - 13} width={48} height={26} rx={7} fill="#E9E6F5" />
            <rect x={-24} y={knobY - 2} width={48} height={4} fill={col} />
            {/* knob at top */}
            <circle cx={0} cy={slotTop - 26} r={13} fill="#2A3266" stroke={col} strokeWidth={3} />
            <line x1={0} y1={slotTop - 26} x2={Math.sin(lv * 4 - 2) * 10} y2={slotTop - 26 - Math.cos(lv * 4 - 2) * 10} stroke={col} strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** HTML labels under the mixer channels. */
export const MixerLabels: React.FC<{ x: number; y: number; s?: number; show?: Partial<Record<ModKey, number>>; channels?: ModKey[]; levels?: Levels }> = ({
  x,
  y,
  s = 1,
  show = {},
  channels = MIX_CHANNELS,
}) => {
  const n = channels.length;
  const cw = 96;
  const W = n * cw + 60;
  return (
    <>
      {channels.map((k, i) => {
        const v = clamp(show[k] ?? 1);
        if (v <= 0.001) return null;
        const cx = x + (W / 2 - 30 - cw / 2 - i * cw) * s;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: cx,
              top: y + 128 * s,
              transform: "translate(-50%, 0)",
              textAlign: "center",
              opacity: v,
              fontFamily: "Rubik",
              whiteSpace: "nowrap",
            }}
          >
            <div dir="rtl" style={{ fontSize: 19 * s, fontWeight: 700, color: MOD[k] }}>
              {MOD_LABEL[k].he}
            </div>
            <div style={{ fontSize: 12 * s, color: C.muted }}>{MOD_LABEL[k].en}</div>
          </div>
        );
      })}
    </>
  );
};
