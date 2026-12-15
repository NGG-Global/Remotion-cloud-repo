import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { DotCluster, MoonScene } from "../art/e_shapes";
import { Hand } from "../art/icons";
import { Person, blinkAt, talk } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 30:24–31:29. Indirect grounding: a moon walk we never had, built from
 * jumping, weight, movement and gravity we did have, through language. Then
 * the proposed mechanism: a mapping from language to modal representations
 * learned on concepts known both ways, reused for language-only concepts.
 */

const BX = 560;
const BY = 140;
const BW = 650;
const BH = 330;

const PAIRS = [
  { he: "קפיצה", colors: [MOD.motor, MOD.sensory, MOD.motor, MOD.motor, MOD.sensory], at: 1875.2 },
  { he: "תפוח", colors: [MOD.sensory, MOD.sensory, MOD.motor, MOD.sensory, MOD.sensory], at: 1876.5 },
  { he: "ריקוד", colors: [MOD.motor, MOD.emotion, MOD.sensory, MOD.motor, MOD.social], at: 1877.6 },
];

export const E01Indirect: React.FC = () => {
  const { now } = useClock();

  // Direct experience, the assumption so far.
  const direct = win(now, 1824.6, 1834.0, 0.6, 0.8);
  const termP = pop(now, 1833.5, 0.7);
  const termUp = ramp(now, 1836.6, 1837.6);

  // Moon thought experiment.
  const moonOut = ramp(now, 1868.6, 1869.6);
  const people = ramp(now, 1836.9, 1837.8, EASE.out) * (1 - moonOut);
  const bubble = pop(now, 1838.4, 0.8) * (1 - moonOut);
  const speech = ramp(now, 1841.4, 1841.9, EASE.out);
  const gravP = win(now, 1842.3, 1852.0, 0.4, 0.6);
  const grav = lerp(1, 0.35, ramp(now, 1842.6, 1843.8));
  const jump = ramp(now, 1844.6, 1847.4, EASE.inOut);
  const float = ramp(now, 1847.8, 1849.0);

  const chips = [
    { he: "קפיצה", col: MOD.motor, at: 1855.7, hx: 300, hy: 175 },
    { he: "משקל", col: MOD.sensory, at: 1856.9, hx: 410, hy: 150 },
    { he: "תנועה", col: MOD.motor, at: 1857.85, hx: 300, hy: 235 },
    { he: "כבידה", col: MOD.sensory, at: 1858.5, hx: 410, hy: 210 },
  ];
  const into = ramp(now, 1859.4, 1860.8);
  const notDirect = win(now, 1861.6, 1869.0, 0.4, 0.5);
  const link = win(now, 1863.8, 1869.0, 0.4, 0.5);

  // Mapping diagram.
  const diag = ramp(now, 1869.2, 1870.2);
  const mapArrow = pop(now, 1880.5, 0.7);
  const newWord = pop(now, 1882.4, 0.6);
  const through = ramp(now, 1883.0, 1884.6);
  const predicted = pop(now, 1884.6, 0.7);
  const onlyLang = win(now, 1887.6, 1890, 0.4, 0.3);

  // Listener head (Person at 430,660 s .85) is about (430, 497).
  const headX = 430;
  const headY = 497;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2B3168" />
          {/* direct experience recap */}
          {direct > 0.001 && (
            <g opacity={direct} transform="translate(110 40)">
              <Person x={420} y={620} s={1} body="#5B6CD8" face={1} armR={70} elbowR={-10} blink={blinkAt(now, 3)} expr="focus" />
              <g transform={popT(560, 430, pop(now, 1826, 0.6))}>
                <circle r={54} fill={C.bgLift} stroke={MOD.motor} strokeWidth={3} />
                <Hand c={MOD.motor} s={0.7} />
              </g>
              <line x1={620} y1={430} x2={lerp(620, 790, ramp(now, 1826.6, 1828.4))} y2={430} stroke={MOD.motor} strokeWidth={5} strokeDasharray="10 8" />
              <DotCluster x={860} y={430} colors={[MOD.motor, MOD.sensory, MOD.motor, MOD.sensory, MOD.motor]} p={pop(now, 1828.4, 0.6)} now={now} s={1.2} />
            </g>
          )}

          {/* moon: storyteller and listener */}
          {people > 0.001 && (
            <g opacity={people}>
              <Person x={170} y={660} s={0.85} body="#E0567A" skin={C.skin[2]} hairStyle="long" face={1} expr="talk" mouth={talk(now, 1841.4, 1852.2, 3)} blink={blinkAt(now, 5)} armR={lerp(10, 60, speech)} elbowR={20} />
              <Person x={headX} y={660} s={0.85} body="#5B6CD8" face={1} expr={float > 0.5 ? "happy" : "think"} blink={blinkAt(now, 7)} />
            </g>
          )}
          {/* speech: language, in the language colour */}
          {speech * (1 - moonOut) > 0.001 && (
            <g opacity={speech * (1 - moonOut)}>
              <path d="M 150 430 L 170 470 L 190 430 Z" fill={C.bgLift} stroke={MOD.language} strokeWidth={3} />
              <rect x={60} y={300} width={220} height={130} rx={22} fill={C.bgLift} stroke={MOD.language} strokeWidth={3} />
              <path d="M 150 431 L 170 466 L 190 431" fill={C.bgLift} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={88} y={330 + i * 30} width={lerp(0, 160 - i * 30, ramp(now, 1841.8 + i * 2.4, 1843.6 + i * 2.4))} height={12} rx={6} fill={MOD.language} opacity={0.85} />
              ))}
            </g>
          )}
          {/* language flows into the listener's imagination */}
          {link > 0.001 && (
            <path d={`M 280 330 C 380 280 460 300 ${BX} 300`} stroke={MOD.language} strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-now * 40} fill="none" opacity={link} />
          )}

          {/* the imagined moon walk */}
          {bubble > 0.001 && (
            <g opacity={clamp(bubble * 1.4)} transform={`translate(${BX + BW / 2} ${BY + BH / 2}) scale(${0.75 + 0.25 * clamp(bubble)}) translate(${-(BX + BW / 2)} ${-(BY + BH / 2)})`}>
              <circle cx={headX + 40} cy={headY - 40} r={7} fill={C.text} />
              <circle cx={headX + 80} cy={headY - 80} r={12} fill={C.text} />
              <defs>
                <clipPath id="e01moon">
                  <rect x={BX} y={BY} width={BW} height={BH} rx={36} />
                </clipPath>
              </defs>
              <rect x={BX - 6} y={BY - 6} width={BW + 12} height={BH + 12} rx={40} fill={C.text} />
              <g clipPath="url(#e01moon)">
                <g transform={`translate(${BX} ${BY})`}>
                  <MoonScene w={BW} h={BH} now={now} jump={jump} grav={grav} gravP={gravP} float={float} />
                </g>
              </g>
              {notDirect > 0.001 && <rect x={BX} y={BY} width={BW} height={BH} rx={36} fill="none" stroke={C.warn} strokeWidth={5} strokeDasharray="14 10" opacity={notDirect} />}
            </g>
          )}

          {/* existing knowledge chips */}
          {chips.map((c, i) => {
            const k = pop(now, c.at, 0.5);
            if (k <= 0.001 || moonOut >= 1) return null;
            const tx = BX + 120 + i * 140;
            const ty = BY + BH - 34;
            const x = lerp(c.hx, tx, into);
            const y = lerp(c.hy, ty, into);
            return (
              <g key={i} opacity={(1 - moonOut) * clamp(k)}>
                {into < 0.05 && <line x1={headX} y1={headY - 40} x2={x} y2={y} stroke={c.col} strokeWidth={2} strokeDasharray="4 6" opacity={0.6} />}
                <g transform={popT(x, y + bob(now, i, 2), k * lerp(1, 0.8, into))}>
                  <rect x={-52} y={-20} width={104} height={40} rx={20} fill={C.bgDeep} stroke={c.col} strokeWidth={3} />
                </g>
              </g>
            );
          })}

          {/* mapping diagram */}
          {diag > 0.001 && (
            <g opacity={diag}>
              {PAIRS.map((pr, i) => {
                const k = pop(now, pr.at, 0.6);
                const y = 230 + i * 95;
                const lk = ramp(now, pr.at + 0.3, pr.at + 1.1);
                return (
                  <g key={i} opacity={clamp(k)}>
                    <line x1={890} y1={y} x2={lerp(890, 400, lk)} y2={y} stroke="#AEB5D8" strokeWidth={3} />
                    <DotCluster x={330} y={y} colors={pr.colors} p={lk} now={now} s={0.9} />
                  </g>
                );
              })}
              {/* learned mapping */}
              {mapArrow > 0.001 && (
                <g transform={popT(645, 520, mapArrow)}>
                  <rect x={-150} y={-34} width={300} height={68} rx={34} fill={C.bgLift} stroke="#D8D2FF" strokeWidth={3} />
                  <path d="M 120 0 L -110 0" stroke={MOD.language} strokeWidth={6} strokeLinecap="round" />
                  <path d="M -96 -14 L -122 0 L -96 14 Z" fill="#D8D2FF" />
                </g>
              )}
              {/* a concept learned from language alone */}
              {newWord > 0.001 && (
                <g>
                  <path d="M 885 620 L 800 520 L 490 520 L 400 620" stroke={MOD.language} strokeWidth={4} strokeDasharray="10 8" fill="none" opacity={clamp(newWord) * 0.8} />
                  {through > 0.02 && through < 0.98 && (() => {
                    const pts: [number, number][] = [[885, 620], [800, 520], [490, 520], [400, 620]];
                    const segs = [131, 310, 134];
                    let d = through * 575;
                    let i = 0;
                    while (i < 2 && d > segs[i]) { d -= segs[i]; i++; }
                    const k = Math.min(1, d / segs[i]);
                    const cx = lerp(pts[i][0], pts[i + 1][0], k);
                    const cy = lerp(pts[i][1], pts[i + 1][1], k);
                    return <circle cx={cx} cy={cy} r={12} fill={i === 1 ? "#D8D2FF" : MOD.language} />;
                  })()}
                  <DotCluster x={330} y={620} colors={[MOD.motor, MOD.sensory, MOD.motor, MOD.sensory, MOD.motor]} p={predicted} dashed now={now} s={0.9} />
                </g>
              )}
            </g>
          )}
        </>
      }
    >
      <Pill x={670} y={370} text="התנסות ישירה" color={MOD.motor} opacity={direct * ramp(now, 1828.6, 1829.4)} size={22} />
      <Term x={640} y={lerp(300, 60, termUp)} he="עיגון עקיף" en="Indirect grounding" size={lerp(62, 34, termUp)} opacity={clamp(termP)} scale={Math.max(0.001, termP)} />
      <T x={BX + BW / 2} y={BY + 32} size={22} color={C.ink} weight={600} opacity={win(now, 1838.6, 1842.2, 0.4, 0.4) * (1 - moonOut)}>
        הליכה על הירח
      </T>
      <T x={BX + BW - 150} y={BY + 34} size={19} color="#9ED8F5" opacity={gravP * (1 - moonOut)}>
        כבידה חלשה יותר
      </T>
      {chips.map((c, i) => {
        const k = pop(now, c.at, 0.5);
        if (k <= 0.001 || moonOut >= 1) return null;
        const tx = BX + 120 + i * 140;
        const ty = BY + BH - 34;
        return (
          <T key={i} x={lerp(c.hx, tx, into)} y={lerp(c.hy, ty, into) + bob(now, i, 2)} size={20} weight={600} color={c.col} opacity={(1 - moonOut) * clamp(k)} scale={Math.max(0.001, clamp(k) * lerp(1, 0.8, into))}>
            {c.he}
          </T>
        );
      })}
      <T x={360} y={115} size={20} color={C.muted} opacity={win(now, 1852.8, 1859.6, 0.4, 0.4)}>
        ידע שכבר קיים אצלכם
      </T>
      <Pill x={BX + BW / 2} y={BY + BH + 30} text="לא נחווה ישירות – נבנה משפה ומהתנסויות קודמות" color={C.warn} opacity={notDirect} size={19} />

      {/* mapping diagram labels */}
      <T x={950} y={150} size={24} weight={700} color={MOD.language} opacity={diag}>
        ייצוג לשוני
      </T>
      <T x={330} y={150} size={24} weight={700} color="#D8D2FF" opacity={diag}>
        ייצוג מודלי
      </T>
      {PAIRS.map((pr, i) => {
        const k = pop(now, pr.at, 0.6);
        return <Pill key={i} x={950} y={230 + i * 95} text={pr.he} color={MOD.language} opacity={diag * clamp(k)} scale={Math.max(0.001, k)} size={22} dot={false} />;
      })}
      <T x={640} y={195} size={19} color={C.muted} opacity={diag * ramp(now, 1877.4, 1878.4)}>
        מושגים שנלמדו גם דרך השפה וגם דרך ההתנסות
      </T>
      <T x={645} y={472} size={20} weight={600} color="#D8D2FF" opacity={diag * clamp(mapArrow)}>
        מיפוי נלמד
      </T>
      <Pill x={950} y={620} text="הליכה על הירח" color={MOD.language} opacity={diag * clamp(newWord)} scale={Math.max(0.001, newWord)} size={22} dot={false} />
      <T x={950} y={666} size={17} color={MOD.language} opacity={onlyLang}>
        נלמד משפה בלבד
      </T>
      <T x={330} y={672} size={17} color={C.muted} opacity={diag * clamp(predicted)}>
        ייצוג חווייתי משוחזר
      </T>
      <Note kind="illustration" opacity={ramp(now, 1837, 1838)} />
    </Stage>
  );
};
