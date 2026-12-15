import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Check, Clock } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T } from "../ui/Text";

/**
 * 18:54–19:26. The methodological question: does motor activity while reading
 * "fight" take part in understanding (grounded access), or does the reader
 * first understand amodally and only then imagine movements? Both predict
 * activity in the same region; the order in time differs.
 * The two lanes are the paper's two alternatives drawn as a diagram.
 */

const NW = 200;
const NH = 104;

/** One box of a processing chain (SVG part). */
const Node: React.FC<{ x: number; y: number; p: number; stroke: string; dashed?: boolean; glow?: number }> = ({ x, y, p, stroke, dashed, glow = 0 }) => {
  if (p <= 0.001) return null;
  return (
    <g transform={popT(x, y, p)}>
      {glow > 0 && <rect x={-NW / 2 - 10} y={-NH / 2 - 10} width={NW + 20} height={NH + 20} rx={26} fill={stroke} opacity={0.18 * glow} />}
      <rect x={-NW / 2} y={-NH / 2} width={NW} height={NH} rx={20} fill={C.bgLift} stroke={stroke} strokeWidth={3} strokeDasharray={dashed ? "9 7" : undefined} />
    </g>
  );
};

const Arrow: React.FC<{ x1: number; x2: number; y: number; p: number; color?: string }> = ({ x1, x2, y, p, color = C.muted }) => {
  if (p <= 0.001) return null;
  const xe = lerp(x1, x2, clamp(p));
  return (
    <g>
      <line x1={x1} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={4} strokeLinecap="round" />
      {p >= 0.98 && <polygon points={`${x2},${y} ${x2 + 14},${y - 9} ${x2 + 14},${y + 9}`} fill={color} />}
    </g>
  );
};

/** Lane x positions, right to left (reading order). */
const X = [1100, 830, 560, 290];
const YA = 260;
const YB = 455;

export const C05Timing: React.FC = () => {
  const { now } = useClock();

  const title = win(now, 1134.4, 1166.0, 0.6, 0.4);

  // the observation everyone agrees on
  const obs = ramp(now, 1139.4, 1140.2, EASE.out) * (1 - ramp(now, 1143.2, 1143.9));
  const obsMotor = ramp(now, 1140.6, 1141.6);

  // lane A: grounded access
  const aLbl = ramp(now, 1143.6, 1144.3);
  const a0 = pop(now, 1143.8, 0.6);
  const a1 = pop(now, 1144.6, 0.6);
  const a2 = pop(now, 1145.6, 0.6);
  // lane B: understand first, then imagine
  const bLbl = ramp(now, 1147.0, 1147.7);
  const b0 = pop(now, 1147.2, 0.6);
  const b1 = pop(now, 1148.7, 0.6);
  const b2 = pop(now, 1150.9, 0.6);
  const b3 = pop(now, 1151.9, 0.6);

  // same region
  const same = ramp(now, 1154.5, 1155.4);
  const diff = ramp(now, 1158.5, 1159.3);
  // when?
  const when = ramp(now, 1161.7, 1162.5, EASE.out);
  const whenQ = pop(now, 1164.1, 0.7);
  const timeArrow = ramp(now, 1162.6, 1163.8);

  const pulse = 0.75 + 0.25 * Math.sin(now * 5);
  const lanesOut = ramp(now, 1165.6, 1166.2);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* observation */}
          {obs > 0 && (
            <g opacity={obs}>
              <Arrow x1={760} x2={560} y={360} p={ramp(now, 1139.9, 1140.6)} />
              <Brain x={400} y={370 + bob(now, 2, 3)} s={0.4} acts={[{ r: "motorHand", color: MOD.motor, a: obsMotor * pulse, scale: 1.1 }]} />
            </g>
          )}
          <g opacity={1 - lanesOut}>
            {/* lane A */}
            <Node x={X[0]} y={YA} p={a0} stroke={MOD.language} />
            <Arrow x1={X[0] - NW / 2 - 6} x2={X[1] + NW / 2 + 6} y={YA} p={ramp(now, 1144.3, 1144.8)} />
            <Node x={X[1]} y={YA} p={a1} stroke={MOD.motor} glow={same * pulse} />
            <Arrow x1={X[1] - NW / 2 - 6} x2={X[2] + NW / 2 + 6} y={YA} p={ramp(now, 1145.3, 1145.8)} />
            <Node x={X[2]} y={YA} p={a2} stroke={C.text} />
            {a2 > 0 && <Check x={X[2] + 70} y={YA - 30} s={0.6} o={clamp(a2)} />}
            {/* lane B */}
            <Node x={X[0]} y={YB} p={b0} stroke={MOD.language} />
            <Arrow x1={X[0] - NW / 2 - 6} x2={X[1] + NW / 2 + 6} y={YB} p={ramp(now, 1148.3, 1148.8)} />
            <Node x={X[1]} y={YB} p={b1} stroke={MOD.amodal} />
            {b1 > 0 && <Check x={X[1] + 70} y={YB - 30} s={0.6} o={clamp(b1)} c={MOD.amodal} />}
            <Arrow x1={X[1] - NW / 2 - 6} x2={X[2] + NW / 2 + 6} y={YB} p={ramp(now, 1150.5, 1151.0)} />
            <Node x={X[2]} y={YB} p={b2} stroke={MOD.motor} dashed />
            <Arrow x1={X[2] - NW / 2 - 6} x2={X[3] + NW / 2 + 6} y={YB} p={ramp(now, 1151.5, 1152.0)} />
            <Node x={X[3]} y={YB} p={b3} stroke={MOD.motor} glow={same * pulse} />
            {/* mini brains in the motor nodes */}
            {a1 > 0 && <Brain x={X[1]} y={YA - 8} s={0.13 * clamp(a1)} acts={[{ r: "motorHand", color: MOD.motor, a: 1, scale: 1.4 }]} />}
            {b3 > 0 && <Brain x={X[3]} y={YB - 8} s={0.13 * clamp(b3)} acts={[{ r: "motorHand", color: MOD.motor, a: 1, scale: 1.4 }]} />}
            {/* same region: link the two motor nodes */}
            {same > 0 && (
              <path
                d={`M ${X[1]} ${YA + NH / 2 + 4} C ${X[1]} ${YA + 130}, ${X[3]} ${YB - 130}, ${X[3]} ${YB - NH / 2 - 4}`}
                stroke={MOD.motor}
                strokeWidth={3}
                strokeDasharray="8 8"
                fill="none"
                opacity={same * 0.85}
              />
            )}
            {/* time runs right to left, like the lanes */}
            {timeArrow > 0 && (
              <g opacity={timeArrow}>
                <line x1={1180} y1={565} x2={lerp(1180, 200, timeArrow)} y2={565} stroke={C.muted} strokeWidth={3} />
                {timeArrow > 0.97 && <polygon points="186,565 202,556 202,574" fill={C.muted} />}
                <line x1={X[1]} y1={556} x2={X[1]} y2={574} stroke={MOD.motor} strokeWidth={4} />
                <line x1={X[3]} y1={556} x2={X[3]} y2={574} stroke={MOD.motor} strokeWidth={4} />
              </g>
            )}
            {when > 0 && <Clock x={640} y={630} s={0.62 * clamp(when)} t={now * 0.25} />}
          </g>
        </>
      }
    >
      <T x={640} y={70} size={30} weight={700} opacity={title * (1 - lanesOut)}>
        אחת השאלות המתודולוגיות החשובות במאמר
      </T>
      {/* observation */}
      <T x={850} y={360} size={52} weight={700} color={MOD.language} opacity={obs}>
        מאבק
      </T>
      <T x={400} y={555} size={22} color={MOD.motor} opacity={obs * obsMotor}>
        האזור המוטורי מופעל
      </T>
      <g />
      <div style={{ opacity: 1 - lanesOut }}>
        {/* lane labels */}
        <T x={1200} y={YA - 85} size={21} weight={600} anchor="right" opacity={aLbl}>
          הסבר א׳: הפעילות המוטורית תורמת להבנה עצמה
        </T>
        <T x={1200} y={YB - 85} size={21} weight={600} anchor="right" opacity={bLbl}>
          הסבר ב׳: קודם מבינים, ורק אחר כך מדמיינים תנועה
        </T>
        {/* node labels */}
        <T x={X[0]} y={YA} size={34} weight={700} color={MOD.language} opacity={clamp(a0)}>
          מאבק
        </T>
        <T x={X[1]} y={YA + 34} size={17} weight={600} color={MOD.motor} opacity={clamp(a1)}>
          פעילות מוטורית
        </T>
        <T x={X[2]} y={YA} size={22} weight={600} opacity={clamp(a2)}>
          הבנת המושג
        </T>
        <T x={X[0]} y={YB} size={34} weight={700} color={MOD.language} opacity={clamp(b0)}>
          מאבק
        </T>
        <T x={X[1]} y={YB} size={20} weight={600} color={C.text} opacity={clamp(b1)} maxW={180} lineHeight={1.2}>
          הבנה בייצוג אמודלי
        </T>
        <T x={X[2]} y={YB} size={20} weight={600} color={MOD.motor} opacity={clamp(b2)} maxW={180} lineHeight={1.2}>
          דמיון של תנועה
        </T>
        <T x={X[3]} y={YB + 34} size={17} weight={600} color={MOD.motor} opacity={clamp(b3)}>
          פעילות מוטורית
        </T>
        <Pill x={(X[1] + X[3]) / 2 + 40} y={YA + 96} text="בשני המקרים: פעילות באותו אזור" color={MOD.motor} opacity={same} size={18} />
        <T x={640} y={YB + 82} size={21} color={C.muted} opacity={diff * (1 - timeArrow)}>
          אבל אלה שני מנגנונים שונים מאוד
        </T>
        <T x={1180} y={590} size={17} color={C.muted} anchor="right" opacity={timeArrow}>
          זמן
        </T>
        <T x={X[1]} y={592} size={17} color={MOD.motor} opacity={timeArrow}>
          מוקדם
        </T>
        <T x={X[3]} y={592} size={17} color={MOD.motor} opacity={timeArrow}>
          מאוחר
        </T>
        <T x={540} y={630} size={34} weight={700} scale={Math.max(0.001, whenQ)} opacity={clamp(whenQ)}>
          מתי?
        </T>
        <T x={850} y={630} size={20} color={C.muted} opacity={when}>
          כדי להבחין ביניהם, בודקים
        </T>
      </div>
      <Note kind="illustration" text="שני ההסברים כתרשים – המחשה" opacity={aLbl * (1 - lanesOut)} />
    </Stage>
  );
};
