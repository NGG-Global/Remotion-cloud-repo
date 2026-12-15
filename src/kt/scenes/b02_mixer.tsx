import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Mixer, MixerLabels, MIX_CHANNELS, type Levels } from "../art/Mixer";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, keys, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD, type ModKey } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 8:02–9:29. The multiple representation framework, and the mixing desk:
 * one channel per kind of information. Fitness pushes the motor fader,
 * expectation the mental-state fader, friendship the social one, theory the
 * linguistic one; friendship then shows that a concept uses many channels at
 * once. Levels are illustrative only.
 */

const MX = 640;
const MY = 372;
const CW = 96;
const NCH = MIX_CHANNELS.length;
const MW = NCH * CW + 60;
const chX = (i: number) => MX + (MW / 2 - 30 - CW / 2 - i * CW);

type Preset = { at: number; he: string; en: string; lv: Levels; lead?: ModKey; leadAt?: number };

const PRESETS: Preset[] = [
  { at: 527.6, he: "כושר גופני", en: "Fitness", lv: { sensory: 0.5, motor: 0.92, emotion: 0.3, mental: 0.15, social: 0.2, language: 0.3 }, lead: "motor", leadAt: 528.85 },
  { at: 534.0, he: "ציפייה", en: "Expectation", lv: { sensory: 0.15, motor: 0.12, emotion: 0.5, mental: 0.9, social: 0.25, language: 0.35 }, lead: "mental", leadAt: 535.1 },
  { at: 540.4, he: "חברות", en: "Friendship", lv: { sensory: 0.2, motor: 0.2, emotion: 0.45, mental: 0.3, social: 0.9, language: 0.3 }, lead: "social", leadAt: 541.5 },
  { at: 546.3, he: "תיאוריה", en: "Theory", lv: { sensory: 0.1, motor: 0.08, emotion: 0.1, mental: 0.3, social: 0.12, language: 0.92 }, lead: "language", leadAt: 547.2 },
];

/** Friendship, many channels at once (552–569). */
const FRIEND_MULTI: { k: ModKey; at: number; v: number }[] = [
  { k: "emotion", at: 558.9, v: 0.75 },
  { k: "motor", at: 559.5, v: 0.55 },
  { k: "language", at: 561.7, v: 0.6 },
  { k: "mental", at: 562.6, v: 0.65 },
];

export const B02Mixer: React.FC = () => {
  const { now } = useClock();

  // Phase A: the framework's name, and what it rejects.
  const title = pop(now, 483.5, 0.7);
  const titleUp = ramp(now, 490.3, 491.3);
  const notOne = [
    { at: 494.8, he: "מקום אחד במוח" },
    { at: 496.4, he: "פורמט אחד" },
  ];
  const notOut = ramp(now, 497.6, 498.4);

  // Phase B: systems appear as coloured tracks.
  const tracks: { k: ModKey; at: number }[] = [
    { k: "sensory", at: 503.9 },
    { k: "motor", at: 507.8 },
    { k: "emotion", at: 512.4 },
    { k: "mental", at: 514.1 },
    { k: "social", at: 515.9 },
    { k: "language", at: 517.5 },
  ];
  const showK: Partial<Record<ModKey, number>> = {};
  for (const tr of tracks) showK[tr.k] = ramp(now, tr.at, tr.at + 0.5);
  const amodalIn = ramp(now, 518.4, 519.2);
  const desk = ramp(now, 522.3, 523.6, EASE.out);
  const sensEx = win(now, 505.1, 507.6, 0.3, 0.4);
  const motEx = win(now, 508.9, 511.0, 0.3, 0.4);

  // Phase C/D: fader levels.
  const base: Levels = { sensory: 0.5, motor: 0.5, emotion: 0.5, mental: 0.5, social: 0.5, language: 0.5 };
  const levels: Levels = {};
  for (const k of MIX_CHANNELS) {
    const track: [number, number][] = [[523.6, base[k] ?? 0.5]];
    for (const p of PRESETS) {
      track.push([p.at, track[track.length - 1][1]]);
      track.push([p.at + 0.9, p.lv[k] ?? 0]);
    }
    // friendship again, then many channels up
    const fr = PRESETS[2].lv[k] ?? 0;
    track.push([556.6, track[track.length - 1][1]]);
    track.push([557.5, fr]);
    const m = FRIEND_MULTI.find((f) => f.k === k);
    if (m) {
      track.push([m.at, fr]);
      track.push([m.at + 0.7, m.v]);
    }
    levels[k] = keys(now, track);
  }

  const preset = [...PRESETS].reverse().find((p) => now >= p.at - 0.1);
  const friendAgain = now >= 556.6;
  const shownName = friendAgain ? PRESETS[2] : preset;
  const nameKey = friendAgain ? "f2" : preset?.he ?? "";
  const nameIn = friendAgain ? pop(now, 557.3, 0.5) : preset ? pop(now, preset.at, 0.5) : 0;
  const lead = !friendAgain && preset && preset.lead && preset.leadAt !== undefined ? { k: preset.lead, a: ramp(now, preset.leadAt, preset.leadAt + 0.4) } : null;
  const notExcl = win(now, 552.3, 556.5, 0.4, 0.4);
  const relative = ramp(now, 565.0, 565.8);
  const amodalLv = 0.5 + 0.03 * Math.sin(now * 2);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* Phase A: one place, one format – crossed out */}
          {notOne.map((n, i) => {
            const k = pop(now, n.at, 0.5);
            if (k <= 0) return null;
            const x = 760 - i * 240;
            const cross = ramp(now, n.at + 0.45, n.at + 0.85);
            return (
              <g key={i} opacity={1 - notOut} transform={`translate(${x} 360) scale(${Math.max(0.001, k)})`}>
                <rect x={-105} y={-40} width={210} height={80} rx={20} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                <line x1={-90} y1={-30} x2={-90 + 180 * cross} y2={-30 + 60 * cross} stroke={C.warn} strokeWidth={6} strokeLinecap="round" />
                <line x1={90} y1={-30} x2={90 - 180 * cross} y2={-30 + 60 * cross} stroke={C.warn} strokeWidth={6} strokeLinecap="round" />
              </g>
            );
          })}

          {/* Phase B: tracks before they become a desk */}
          {tracks.map((tr, i) => {
            const v = showK[tr.k] ?? 0;
            if (v <= 0.001 || desk >= 1) return null;
            const idx = MIX_CHANNELS.indexOf(tr.k);
            const x = chX(idx);
            return (
              <g key={tr.k} opacity={v * (1 - desk)} transform={`translate(${x} ${MY - 30 + bob(now, i, 4)})`}>
                <rect x={-34} y={-135 * v} width={68} height={270 * v} rx={34} fill={MOD[tr.k]} opacity={0.18} />
                <rect x={-34} y={-135 * v} width={68} height={270 * v} rx={34} fill="none" stroke={MOD[tr.k]} strokeWidth={3} />
                <circle cx={0} cy={0} r={18 * v} fill={MOD[tr.k]} />
              </g>
            );
          })}
          {/* amodal: the master section that integrates every channel */}
          {amodalIn > 0 && (
            <g opacity={amodalIn} transform={`translate(${MX - MW / 2 - 70} ${MY})`}>
              <rect x={-52} y={-170} width={104} height={380} rx={22} fill="#1B2148" stroke={MOD.amodal} strokeWidth={3} strokeDasharray={desk > 0.5 ? undefined : "8 6"} />
              <rect x={-6} y={-110} width={12} height={200} rx={6} fill="#0D1130" />
              <rect x={-6} y={-110 + 200 * (1 - amodalLv * desk)} width={12} height={200 * amodalLv * desk} rx={6} fill={MOD.amodal} opacity={0.6} />
              <rect x={-28} y={-110 + 200 * (1 - (desk > 0 ? amodalLv : 0.5)) - 13} width={56} height={26} rx={7} fill="#E9E6F5" opacity={desk} />
              {MIX_CHANNELS.map((k, i) => (
                <line key={k} x1={52} y1={-60 + i * 22} x2={70} y2={-60 + i * 22} stroke={MOD[k]} strokeWidth={4} opacity={0.6 * desk} />
              ))}
            </g>
          )}
          {/* the desk */}
          <Mixer x={MX} y={MY} levels={desk > 0 ? levels : base} show={showK} now={now} opacity={desk} />
          {/* lead channel highlight */}
          {lead && lead.a > 0 && (
            <g opacity={lead.a}>
              <rect x={chX(MIX_CHANNELS.indexOf(lead.k)) - 44} y={MY - 160} width={88} height={330} rx={20} fill="none" stroke={MOD[lead.k]} strokeWidth={4} />
              <rect x={chX(MIX_CHANNELS.indexOf(lead.k)) - 44} y={MY - 160} width={88} height={330} rx={20} fill={MOD[lead.k]} opacity={0.08} />
            </g>
          )}
          {/* friendship: every channel that rose gets a ring */}
          {FRIEND_MULTI.map((f) => {
            const a = ramp(now, f.at, f.at + 0.4) * (1 - ramp(now, 568.6, 569.2));
            if (a <= 0) return null;
            return <rect key={f.k} x={chX(MIX_CHANNELS.indexOf(f.k)) - 44} y={MY - 160} width={88} height={330} rx={20} fill="none" stroke={MOD[f.k]} strokeWidth={3} opacity={a * 0.8} />;
          })}
        </>
      }
    >
      <Term
        x={640}
        y={lerp(330, 62, titleUp)}
        he="מסגרת הייצוגים המרובים"
        en="Multiple representation framework"
        size={lerp(56, 38, titleUp)}
        scale={Math.max(0.001, title)}
        opacity={clamp(title)}
      />
      {notOne.map((n, i) => (
        <T key={i} x={760 - i * 240} y={360} size={24} weight={600} opacity={clamp(pop(now, n.at, 0.5)) * (1 - notOut)}>
          {n.he}
        </T>
      ))}
      <T x={640} y={140} size={24} color={C.muted} opacity={win(now, 497.7, 503.6, 0.4, 0.4)}>
        תרומה משולבת של כמה מערכות ייצוג
      </T>
      {/* examples while channels appear */}
      <T x={chX(0)} y={MY - 200} size={20} color={MOD.sensory} opacity={sensEx}>
        מראה, צליל
      </T>
      <T x={chX(1)} y={MY - 200} size={20} color={MOD.motor} opacity={motEx}>
        תנועות, פעולות
      </T>
      <MixerLabels x={MX} y={MY} show={showK} />
      <div
        style={{
          position: "absolute",
          left: MX - MW / 2 - 70,
          top: MY + 128,
          transform: "translate(-50%, 0)",
          textAlign: "center",
          opacity: amodalIn,
          fontFamily: "Rubik",
          whiteSpace: "nowrap",
        }}
      >
        <div dir="rtl" style={{ fontSize: 19, fontWeight: 700, color: MOD.amodal }}>
          אמודלי
        </div>
        <div style={{ fontSize: 12, color: C.muted }}>Amodal</div>
      </div>
      {/* the metaphor line */}
      <T x={640} y={140} size={26} weight={600} opacity={win(now, 520.2, 527.2, 0.4, 0.4)}>
        המשמעות של מושג כמיקסר מוזיקלי
      </T>
      {/* concept on the display */}
      {shownName && now >= 527.4 && (
        <div
          key={nameKey}
          style={{
            position: "absolute",
            left: 640,
            top: 140,
            transform: `translate(-50%, -50%) scale(${Math.max(0.001, nameIn)})`,
            fontFamily: "Rubik",
            textAlign: "center",
            opacity: clamp(nameIn) * (1 - ramp(now, 568.6, 569.2)),
            background: "#0D1130",
            border: `2px solid ${C.line}`,
            borderRadius: 14,
            padding: "6px 26px",
          }}
        >
          <div dir="rtl" style={{ fontSize: 34, fontWeight: 700, color: C.text }}>
            {shownName.he}
          </div>
          <div style={{ fontSize: 15, color: C.muted }}>{shownName.en}</div>
        </div>
      )}
      <T x={640} y={640} size={22} color={C.text} opacity={notExcl}>
        אף מושג לא שייך באופן בלעדי לערוץ אחד
      </T>
      <Term x={640} y={640} he="משקל יחסי" en="Relative weighting" size={30} opacity={relative * (1 - ramp(now, 568.6, 569.2))} />
      <Note kind="illustration" opacity={desk} />
    </Stage>
  );
};
