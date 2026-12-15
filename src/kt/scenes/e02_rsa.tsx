import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { DotCluster, SimMatrix } from "../art/e_shapes";
import { Doc, QMark } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, hash, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 31:29–32:57. Representational similarity analysis (Ulrich et al., 2025):
 * a similarity structure from a language model next to one from brain
 * activity patterns; where they line up, language and experience-based
 * representations are linked. Matrix values and concept names are
 * illustrative; the scene says so.
 */

const LANG = [
  [1, 0.82, 0.3, 0.2, 0.52],
  [0.82, 1, 0.36, 0.26, 0.56],
  [0.3, 0.36, 1, 0.76, 0.22],
  [0.2, 0.26, 0.76, 1, 0.32],
  [0.52, 0.56, 0.22, 0.32, 1],
];
const NEURAL = [
  [1, 0.7, 0.36, 0.16, 0.44],
  [0.7, 1, 0.3, 0.3, 0.6],
  [0.36, 0.3, 1, 0.66, 0.26],
  [0.16, 0.3, 0.66, 1, 0.2],
  [0.44, 0.6, 0.26, 0.2, 1],
];
const WORDS = ["קשב", "תפיסה", "זיכרון", "למידה", "חשיבה"];
const CELL = 46;
const LX = 300; // neural matrix (left)
const RX = 750; // language matrix (right)
const MY = 250;
const HI: [number, number][] = [
  [0, 1],
  [1, 0],
  [2, 3],
  [3, 2],
];

export const E02Rsa: React.FC = () => {
  const { now } = useClock();

  const ask = win(now, 1889.0, 1891.6, 0.3, 0.4);
  const termP = pop(now, 1896.0, 0.7);
  const termUp = ramp(now, 1900.0, 1901.0);
  const frames = ramp(now, 1902.2, 1903.4, EASE.out);
  const out = ramp(now, 1938.8, 1939.8);

  // Language model side.
  const corpus = pop(now, 1904.8, 0.6) * (1 - out);
  const langFill = ramp(now, 1909.2, 1913.6, EASE.linear);
  // Brain side.
  const brainIn = pop(now, 1914.9, 0.6) * (1 - out);
  const neuralFill = ramp(now, 1918.5, 1922.6, EASE.linear);
  const voxelPhase = Math.floor((now - 1915) * 2.2) % 5;

  // Compare.
  const compare = ramp(now, 1922.8, 1924.2);
  const hi = win(now, 1923.6, 1939.6, 0.4, 0.5);
  const agree = ramp(now, 1930.2, 1932.4);

  // Finding.
  const found = ramp(now, 1939.5, 1940.5);
  const vis = pop(now, 1947.0, 0.6);
  const mot = pop(now, 1947.6, 0.6);
  const amod = pop(now, 1949.5, 0.6);
  const support = pop(now, 1950.4, 0.6);
  const caveat = pop(now, 1954.1, 0.6);
  const findOut = ramp(now, 1961.4, 1962.4);

  // The broader point: two roads into one concept.
  const roads = ramp(now, 1962.2, 1963.4) * (1 - ramp(now, 1977.6, 1978.4));
  const langRoad = ramp(now, 1969.1, 1972.0);

  const cx = (i: number) => i * CELL + CELL / 2;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2B3168" />
          <g transform={popT(640, 360, pop(now, 1889.1, 0.5))} opacity={ask}>
            <QMark s={2.4} c={C.text} c2={C.surface2} />
          </g>
          {/* matrices */}
          <g opacity={frames * (1 - out)}>
            <g transform={`translate(${lerp(0, 60, compare)} 0)`}>
              <SimMatrix x={LX} y={MY} cell={CELL} vals={NEURAL} color={MOD.sensory} p={Math.max(0.02, neuralFill)} highlight={hi} hiCells={HI} />
            </g>
            <g transform={`translate(${lerp(0, -60, compare)} 0)`}>
              <SimMatrix x={RX} y={MY} cell={CELL} vals={LANG} color={MOD.language} p={Math.max(0.02, langFill)} highlight={hi} hiCells={HI} />
            </g>
            {/* links between matching cells */}
            {hi > 0.01 &&
              HI.filter(([i, j]) => i < j).map(([i, j], k) => (
                <path
                  key={k}
                  d={`M ${LX + 60 + cx(j)} ${MY + cx(i)} C ${(LX + RX) / 2 + 60} ${MY - 60 - k * 30} ${(LX + RX) / 2 - 60} ${MY - 60 - k * 30} ${RX - 60 + cx(j)} ${MY + cx(i)}`}
                  stroke="#fff"
                  strokeWidth={2.5}
                  strokeDasharray="6 6"
                  fill="none"
                  opacity={hi * 0.8}
                />
              ))}
          </g>
          {/* corpus and word2vec */}
          {corpus > 0.001 && (
            <g opacity={clamp(corpus) * (1 - compare * 0.6)}>
              <g transform={popT(RX + 40, 150, corpus)}>
                <Doc s={0.8} />
              </g>
              {[0, 1, 2, 3].map((i) => {
                const k = ramp(now, 1907.0 + i * 0.45, 1908.2 + i * 0.45);
                return <rect key={i} x={RX + 100} y={120 + i * 18} width={lerp(0, 90 - i * 14, k)} height={10} rx={5} fill={MOD.language} opacity={0.9} />;
              })}
            </g>
          )}
          {brainIn > 0.001 && (
            <g opacity={clamp(brainIn) * (1 - compare * 0.6)}>
              <Brain x={LX + 115} y={150} s={0.2} acts={[{ r: "visual", color: MOD.sensory, a: 0.8 }, { r: "motorHand", color: MOD.motor, a: 0.8 }]} />
              {/* voxel pattern per concept, cycling */}
              <g transform={`translate(${LX - 30} 112)`}>
                {Array.from({ length: 9 }).map((_, i) => (
                  <rect key={i} x={(i % 3) * 18} y={Math.floor(i / 3) * 18} width={16} height={16} rx={3} fill={MOD.sensory} opacity={0.15 + 0.85 * hash(i * 3 + voxelPhase * 17)} />
                ))}
              </g>
            </g>
          )}

          {/* finding: where the match was found */}
          {found * (1 - findOut) > 0.001 && (
            <g opacity={found * (1 - findOut)}>
              <Brain
                x={420}
                y={420}
                s={0.42}
                acts={[
                  { r: "visual", color: MOD.sensory, a: clamp(vis) },
                  { r: "motorHand", color: MOD.motor, a: clamp(mot) },
                ]}
              />
            </g>
          )}

          {/* two roads into one concept */}
          {roads > 0.001 && (
            <g opacity={roads}>
              <path d="M 1010 250 C 880 250 820 360 700 360" stroke={MOD.language} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d="M 270 250 C 400 250 460 360 580 360" stroke={MOD.motor} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d="M 270 470 C 400 470 460 360 580 360" stroke={MOD.sensory} strokeWidth={8} strokeLinecap="round" fill="none" />
              {langRoad > 0.01 && (
                <>
                  <path
                    d="M 1010 250 C 880 250 820 360 700 360"
                    stroke="#fff"
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray="4 30"
                    strokeDashoffset={-now * 60}
                    fill="none"
                    opacity={langRoad}
                  />
                  <path d="M 700 360 C 640 420 560 470 420 520" stroke={MOD.language} strokeWidth={4} strokeDasharray="8 8" fill="none" opacity={langRoad} />
                  <DotCluster x={380} y={560} colors={[MOD.sensory, MOD.motor, MOD.sensory, MOD.motor, MOD.sensory]} p={langRoad} now={now} s={0.8} />
                </>
              )}
              <circle cx={640} cy={360} r={62 + Math.sin(now * 2) * 3} fill={C.bgLift} stroke="#D8D2FF" strokeWidth={4} />
              <circle cx={640} cy={360} r={18} fill={MOD.language} opacity={0.9} />
              <circle cx={620} cy={340} r={12} fill={MOD.motor} />
              <circle cx={662} cy={344} r={12} fill={MOD.sensory} />
              <circle cx={630} cy={384} r={10} fill={MOD.emotion} />
              <circle cx={662} cy={378} r={10} fill={MOD.social} />
            </g>
          )}
        </>
      }
    >
      <Term x={640} y={lerp(380, 60, termUp)} he="ניתוח דמיון ייצוגי" en="Representational Similarity Analysis (RSA)" size={lerp(54, 32, termUp)} opacity={clamp(termP) * (1 - ramp(now, 1961.6, 1962.4))} scale={Math.max(0.001, termP)} />
      <Pill x={640} y={lerp(470, 118, termUp)} text="Ulrich et al., 2025" color={C.muted} size={16} opacity={ramp(now, 1892.2, 1893.0) * (1 - ramp(now, 1961.6, 1962.4))} dot={false} />
      <T x={640} y={MY - 30} size={20} color={C.muted} opacity={frames * (1 - out) * (1 - compare)}>
        להשוות בין מבני דמיון
      </T>
      {/* concept labels shared by both matrices */}
      {WORDS.map((w, i) => (
        <T key={i} x={640} y={MY + cx(i)} size={19} weight={500} color={C.text} opacity={frames * (1 - out) * (1 - compare)}>
          {w}
        </T>
      ))}
      <T x={RX + CELL * 2.5} y={MY + CELL * 5 + 34} size={20} weight={600} color={MOD.language} opacity={frames * (1 - out) * ramp(now, 1906.6, 1907.4)}>
        דמיון לפי מודל שפה (word2vec)
      </T>
      <T x={LX + CELL * 2.5} y={MY + CELL * 5 + 34} size={20} weight={600} color={MOD.sensory} opacity={frames * (1 - out) * ramp(now, 1915.7, 1916.5)}>
        דמיון בדפוסי פעילות (fMRI)
      </T>
      <T x={640} y={MY + CELL * 2.5} size={64} weight={700} color="#fff" opacity={hi * ramp(now, 1924.2, 1925.0)}>
        ≈
      </T>
      <T x={640} y={MY + CELL * 5 + 90} size={24} weight={600} color={C.text} opacity={agree * (1 - out)}>
        מבנה דמיון דומה ← קשר בין ייצוגי שפה לייצוגים חווייתיים
      </T>
      <Pill x={940} y={300} text="נמצאה התאמה" color="#9FE3B8" size={22} opacity={found * (1 - findOut)} dot={false} />
      <Pill x={940} y={360} text="אזורי ראייה" color={MOD.sensory} size={20} opacity={clamp(vis) * (1 - findOut)} />
      <Pill x={940} y={408} text="אזורי תנועה" color={MOD.motor} size={20} opacity={clamp(mot) * (1 - findOut)} />
      <Pill x={940} y={456} text="ולצידם אזורים אמודליים" color={MOD.amodal} size={20} opacity={clamp(amod) * (1 - findOut)} />
      <Pill x={640} y={600} text="תומך: מנגנון אפשרי של עיגון עקיף" color="#9FE3B8" size={21} opacity={clamp(support) * (1 - findOut)} />
      <Pill x={640} y={650} text="לא מוכיח: שהייצוגים נוצרו משפה בלבד" color={C.warn} size={21} opacity={clamp(caveat) * (1 - findOut)} />
      <T x={1060} y={210} size={22} weight={700} color={MOD.language} opacity={roads}>
        שפה
      </T>
      <T x={230} y={210} size={22} weight={700} color={MOD.motor} opacity={roads}>
        התנסות
      </T>
      <T x={640} y={460} size={22} weight={600} color={C.text} opacity={roads}>
        מושג
      </T>
      <T x={640} y={150} size={26} weight={600} color={C.text} opacity={roads * ramp(now, 1963.4, 1964.4)}>
        לא צריך לבחור: שפה או התנסות
      </T>
      <T x={380} y={630} size={18} color={C.muted} opacity={roads * langRoad} maxW={300}>
        השפה מחברת מושגים חדשים למערכות החווייתיות
      </T>
      <Note kind="illustration" text="המחשה – מושגים וערכים לדוגמה, לא נתוני המחקר" opacity={frames * (1 - out)} />
      <Note kind="schematic" opacity={found * (1 - findOut)} />
      <Note kind="illustration" opacity={roads} />
    </Stage>
  );
};

