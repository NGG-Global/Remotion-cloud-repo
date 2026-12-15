import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Clock, Cross, Ear, Eye, Hand, Piano, QMark, Touch } from "../art/icons";
import { EDGES, LEVELS, Model, NODES, NodeKey, modelLabelPos } from "../art/Model";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 39:14–41:08. Back to the opening question (piano vs compromise); the old
 * answer (an amodal code, or language) vs the new picture; the full model
 * returns with every channel; the question reframed (which representations,
 * how much, at which stage, in which circumstances); one conceptual system.
 * Ends on a title card with the credit.
 */

const ALL = Object.keys(NODES) as NodeKey[];
const LEVEL_X = 255;

export const E07Finale: React.FC = () => {
  const { now } = useClock();

  // ── B1: the opening question again (2354.2–2363.2)
  const b1 = win(now, 2354.3, 2363.6, 0.5, 0.6);
  const piano = pop(now, 2354.8, 0.7);
  const pIcons = [pop(now, 2355.3, 0.5), pop(now, 2355.6, 0.5), pop(now, 2355.9, 0.5)];
  const word = pop(now, 2355.6, 0.6);
  const question = ramp(now, 2356.8, 2357.6);
  const cant = [pop(now, 2360.1, 0.5), pop(now, 2360.9, 0.5), pop(now, 2361.8, 0.5)];
  const qm = pop(now, 2362.4, 0.6);

  // ── B2: the old answer (2363.2–2374.8)
  const old = win(now, 2363.4, 2375.6, 0.5, 0.6);
  const mv = ramp(now, 2363.4, 2364.8, EASE.inOut);
  const oldLabel = ramp(now, 2363.4, 2364.2);
  const code = ramp(now, 2369.4, 2370.2, EASE.out);
  const ghost = ramp(now, 2371.6, 2372.6);
  const lang = ramp(now, 2374.0, 2374.6, EASE.out);

  // ── B3+: the new picture
  const build = (lvl: number) => ramp(now, 2375.4 + lvl * 0.5, 2376.2 + lvl * 0.5, EASE.out);
  const newPic = ramp(now, 2375.0, 2375.8);
  const labelsOn = ramp(now, 2377.4, 2378.2);

  // B4: not one group (2379.5–2397)
  const g = [win(now, 2383.1, 2387.2, 0.4, 0.3), win(now, 2387.3, 2392.2, 0.3, 0.3), win(now, 2392.3, 2397.2, 0.3, 0.4)];
  const notUniform = win(now, 2379.6, 2397.2, 0.5, 0.4);
  // B5: experience beyond senses (2397.4–2411.4)
  const b5 = win(now, 2397.4, 2411.6, 0.4, 0.4);
  const senses = ramp(now, 2400.3, 2401.0);
  const thoughts = ramp(now, 2402.5, 2403.1);
  const emotions = ramp(now, 2403.5, 2404.1);
  const others = ramp(now, 2405.9, 2406.5);
  const social = ramp(now, 2407.7, 2408.3);
  // B6: flexible combination, complement not replace (2411.8–2428.1)
  const b6 = win(now, 2411.8, 2428.6, 0.4, 0.5);
  const flex = ramp(now, 2416.5, 2417.4);
  const levels = win(now, 2417.6, 2428.6, 0.6, 0.5);
  const complement = ramp(now, 2421.6, 2422.4);
  const compText = ramp(now, 2427.0, 2427.7);

  // ── B7: the question reframed (2428.6–2445.4)
  const b7 = win(now, 2428.7, 2445.6, 0.5, 0.6);
  const oldQ = ramp(now, 2429.2, 2430.0);
  const strike = ramp(now, 2434.4, 2435.2, EASE.inOut);
  const better = ramp(now, 2435.6, 2436.3);
  const parts = [pop(now, 2438.6, 0.6), pop(now, 2440.7, 0.6), pop(now, 2441.9, 0.6), pop(now, 2443.6, 0.6)];

  // ── B8–B9: one conceptual system (2445.7–end)
  const b8 = ramp(now, 2445.6, 2446.4);
  const framework = pop(now, 2446.2, 0.7);
  const concrete = pop(now, 2451.5, 0.6);
  const adjs = [ramp(now, 2456.1, 2456.6), ramp(now, 2456.9, 2457.4), ramp(now, 2457.6, 2458.1)];
  const fLang = ramp(now, 2460.7, 2461.2);
  const fBody = ramp(now, 2461.75, 2462.3);
  const fExp = ramp(now, 2462.7, 2463.4);
  const fSelf = ramp(now, 2465.9, 2466.4);
  const card = ramp(now, 2466.5, 2467.4, EASE.inOut);
  const cardText = ramp(now, 2466.8, 2467.5);

  // Model state across B2–B9.
  const modelOp = Math.max(old, newPic) * (1 - 0.8 * b7);
  const show: Partial<Record<NodeKey, number>> = {};
  const act: Partial<Record<NodeKey, number>> = {};
  const flow: Partial<Record<string, number>> = {};
  const edge: Partial<Record<string, number>> = {};
  const inNew = now >= 2375.0;
  ALL.forEach((k) => {
    if (!inNew) {
      show[k] = k === "amodal" ? code : k === "language" ? lang : 0.35 * ghost;
    } else {
      show[k] = Math.max(build(NODES[k].level), k === "amodal" ? 1 : 0, k === "language" ? 1 : 0, 0.35);
    }
  });
  if (!inNew) {
    EDGES.forEach(([a, b]) => (edge[`${a}-${b}`] = a === "amodal" && b === "language" ? Math.min(code, lang) : 0));
  }
  const pulse = (k: number) => 0.8 + 0.2 * Math.sin(now * 2.4 + k);
  const set = (k: NodeKey, v: number) => (act[k] = Math.max(act[k] ?? 0, v));
  if (!inNew) {
    set("amodal", code * 0.8);
    set("language", lang * 0.8);
  }
  // B4 groups
  set("visual", g[0]);
  set("motor", g[0]);
  set("mmL", g[0] * 0.7);
  set("mental", g[1]);
  set("emotion", g[1]);
  set("mmR", Math.max(g[1], g[2]) * 0.7);
  set("social", g[2]);
  set("language", g[2]);
  // B5 sources of experience
  set("visual", b5 * senses);
  set("motor", b5 * senses);
  set("mental", b5 * Math.max(thoughts, others));
  set("emotion", b5 * emotions);
  set("social", b5 * Math.max(social, others * 0.6));
  // B6 everything combines
  ALL.forEach((k) => set(k, b6 * flex * pulse(NODES[k].x)));
  if (b6 > 0.001) {
    EDGES.forEach(([a, b]) => (flow[`${a}-${b}`] = b6 * flex));
  }
  set("amodal", b6 * complement);
  set("language", b6 * complement);
  // B8–B9
  ALL.forEach((k) => set(k, b8 * 0.55 * pulse(NODES[k].y)));
  set("language", b8 * fLang);
  set("motor", b8 * fBody);
  set("visual", b8 * fBody);
  (["visual", "motor", "emotion", "mental", "social", "mmL", "mmR"] as NodeKey[]).forEach((k) => set(k, b8 * fExp));
  set("mental", b8 * fSelf);
  set("social", b8 * fSelf);
  if (b8 > 0.001) {
    EDGES.forEach(([a, b]) => (flow[`${a}-${b}`] = Math.max(flow[`${a}-${b}`] ?? 0, b8 * Math.max(fExp, 0.4))));
  }
  const groupOn = Math.max(...g) * notUniform;
  const b5On = b5 * Math.max(senses, thoughts, emotions, others, social);
  const dimOthers = Math.max(groupOn, b5On * (1 - flex));

  const mmL = NODES.mmL;
  const mmR = NODES.mmR;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2A3172" />

          {/* B1: piano vs compromise */}
          {b1 > 0.001 && (
            <g opacity={b1}>
              <Piano x={330} y={400} s={0.85 * clamp(piano)} c="#5A4C93" />
              {[
                (o: number) => <Eye c={MOD.sensory} s={0.5} x={200} y={250} o={o} />,
                (o: number) => <Ear c={MOD.sensory} s={0.5} x={330} y={225} o={o} />,
                (o: number) => <Hand c={MOD.motor} s={0.5} x={460} y={250} o={o} />,
              ].map((f, i) => (
                <React.Fragment key={i}>{f(clamp(pIcons[i]))}</React.Fragment>
              ))}
              {[
                (o: number) => <Eye c={MOD.sensory} s={0.46} x={820} y={470} o={o} />,
                (o: number) => <Ear c={MOD.sensory} s={0.46} x={940} y={470} o={o} />,
                (o: number) => <Touch c={MOD.sensory} s={0.46} x={1060} y={470} o={o} />,
              ].map((f, i) => (
                <g key={i}>
                  {f(clamp(cant[i]) * 0.55)}
                  <Cross s={0.5 * clamp(cant[i])} x={[820, 940, 1060][i] + 26} y={500} o={clamp(cant[i])} />
                </g>
              ))}
              <QMark x={940} y={225} s={0.9 * clamp(qm)} o={clamp(qm)} c="#FFD23F" />
            </g>
          )}

          {/* B2–B9: the model */}
          {modelOp > 0.001 && (
            <g opacity={modelOp}>
              <Model
                now={now}
                show={show}
                act={act}
                flow={flow}
                edge={inNew ? undefined : edge}
                levelLabels={[levels, levels, levels, levels]}
                dimOthers={dimOthers}
              />
              {/* the old view: a wall between the abstract code and experience */}
              {!inNew && (
                <g opacity={old * (1 - newPic)}>
                  <path d="M 262 150 C 420 140, 520 118, 630 118" fill="none" stroke={MOD.amodal} strokeWidth={3} strokeDasharray="8 7" opacity={code} />
                  <path d="M 230 184 C 280 230, 330 232, 384 232" fill="none" stroke={MOD.language} strokeWidth={3} strokeDasharray="8 7" opacity={lang} />
                </g>
              )}
              {!inNew && ghost > 0.001 && (
                <g opacity={ghost * old}>
                  <line x1={60} y1={282} x2={1220} y2={282} stroke={C.warn} strokeWidth={3} strokeDasharray="12 9" />
                </g>
              )}
              {/* concrete and abstract concepts both plug into the same system */}
              {concrete > 0.001 && (
                <g opacity={clamp(concrete)}>
                  <path d={`M 230 352 C 380 352, 480 362, ${mmL.x - 66} ${mmL.y}`} fill="none" stroke={MOD.motor} strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-now * 14} />
                  <g transform={popT(170, 360, concrete)}>
                    <Piano s={0.42} c="#5A4C93" />
                  </g>
                  <path d={`M 1060 260 C 1000 260, 960 300, ${mmR.x + 66} ${mmR.y}`} fill="none" stroke={MOD.social} strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-now * 14} />
                </g>
              )}
            </g>
          )}

          {/* B7 icons for the four parts of the question */}
          {b7 > 0.001 && (
            <g opacity={b7}>
              {[0, 1, 2, 3].map((i) => {
                const cx = [1010, 770, 510, 270][i];
                const p = parts[i];
                if (p <= 0.001) return null;
                return (
                  <g key={i} transform={popT(cx, 450, p)} opacity={clamp(p)}>
                    <rect x={-112} y={-70} width={224} height={170} rx={20} fill={C.bgLift} stroke="#D8D2FF" strokeWidth={2.5} />
                    {i === 0 &&
                      [MOD.sensory, MOD.motor, MOD.emotion, MOD.mental, MOD.social, MOD.language, MOD.amodal].map((c, j) => (
                        <circle key={j} cx={-60 + j * 20} cy={-26 + (j % 2) * 14} r={8} fill={c} />
                      ))}
                    {i === 1 &&
                      [0.8, 0.3, 0.55].map((v, j) => (
                        <g key={j}>
                          <rect x={-40 + j * 36} y={-50} width={8} height={50} rx={4} fill="#323B74" />
                          <rect x={-46 + j * 36} y={-50 + (1 - v) * 44} width={20} height={10} rx={3} fill={[MOD.sensory, MOD.mental, MOD.social][j]} />
                        </g>
                      ))}
                    {i === 2 && <Clock s={0.42} y={-24} t={(now - 2441.9) * 0.2} />}
                    {i === 3 &&
                      [0, 1, 2].map((j) => (
                        <rect key={j} x={-50 + j * 34} y={-46} width={28} height={40} rx={6} fill="none" stroke={[MOD.social, MOD.sensory, MOD.emotion][j]} strokeWidth={3} />
                      ))}
                  </g>
                );
              })}
            </g>
          )}

          {/* closing title card */}
          {card > 0.001 && <rect x={0} y={0} width={1280} height={720} fill={C.bgDeep} opacity={0.88 * card} />}
        </>
      }
    >
      {/* B1 */}
      <Term x={330} y={110} he="פסנתר" en="Piano" size={40} opacity={b1 * clamp(piano)} />
      <Term x={lerp(940, 190, mv)} y={lerp(330, 150, mv)} he="פשרה" en="Compromise" size={52} opacity={clamp(word) * Math.max(b1, old * (1 - newPic))} scale={Math.max(0.001, word) * lerp(1, 0.7, mv)} />
      <T x={640} y={620} size={28} weight={700} maxW={1000} opacity={b1 * question}>
        איך אנחנו מבינים דברים שאי אפשר לראות, לשמוע או לגעת בהם?
      </T>

      {/* B2 */}
      <Pill x={1060} y={120} text="התשובה המקובלת במשך שנים" color={C.muted} size={20} opacity={old * oldLabel} dot={false} />
      <T x={modelLabelPos("amodal").x} y={modelLabelPos("amodal").y} size={20} weight={700} color={MOD.amodal} opacity={old * code * (1 - newPic)}>
        קוד מופשט
      </T>
      <T x={modelLabelPos("language").x} y={modelLabelPos("language").y} size={20} weight={700} color={MOD.language} opacity={old * lang * (1 - newPic)}>
        או: שפה
      </T>
      <T x={1040} y={316} size={19} color={C.warn} opacity={old * ghost * (1 - newPic)}>
        בלי תלות במערכות החווייתיות
      </T>

      {/* B3+: labels on the full model */}
      {ALL.filter((k) => NODES[k].he).map((k) => {
        const p = modelLabelPos(k);
        return (
          <T key={k} x={p.x} y={p.y} size={17} weight={700} color={NODES[k].dots[0]} opacity={labelsOn * modelOp * (1 - card) * (dimOthers > 0.3 && (act[k] ?? 0) < 0.3 ? 0.35 : 1)}>
            {NODES[k].he}
          </T>
        );
      })}
      <Pill x={1060} y={120} text="קיפר וטרומפ: תמונה מורכבת יותר" color="#FFD23F" size={20} opacity={newPic * win(now, 2375.0, 2379.6, 0.5, 0.5)} />

      {/* B4 */}
      <T x={1060} y={120} size={24} weight={700} maxW={360} opacity={notUniform}>
        מושגים מופשטים אינם קבוצה אחידה
      </T>
      {["מידע חושי ומוטורי", "מצבים מנטליים ורגשות", "מידע חברתי או לשוני"].map((t, i) => (
        <T key={i} x={1060} y={180} size={21} weight={600} color={[MOD.motor, MOD.mental, MOD.social][i]} opacity={g[i] * notUniform}>
          {t}
        </T>
      ))}

      {/* B5 */}
      <T x={1060} y={120} size={24} weight={700} maxW={360} opacity={b5}>
        התנסות היא לא רק חושים ותנועה
      </T>
      <T x={1060} y={180} size={19} maxW={360} opacity={b5 * thoughts}>
        גם מחשבות, רגשות, הבנת אחרים ואינטראקציות חברתיות
      </T>

      {/* B6 */}
      <T x={1060} y={120} size={24} weight={700} maxW={360} opacity={b6 * flex}>
        משמעות = שילוב גמיש בין מערכות ורמות
      </T>
      {LEVELS.map((L, i) => (
        <T key={i} x={LEVEL_X} y={L.y} size={15} color={L.color} anchor="right" opacity={levels * (1 - b7)}>
          {L.he}
        </T>
      ))}
      <T x={1060} y={185} size={22} weight={700} color="#FFD23F" maxW={360} opacity={b6 * compText}>
        משלימות – לא מחליפות
      </T>

      {/* B7 */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 130,
          transform: "translate(-50%, -50%)",
          opacity: b7 * oldQ,
          fontFamily: FONT,
          fontSize: 38,
          fontWeight: 700,
          color: C.muted,
          whiteSpace: "nowrap",
          direction: "rtl",
        }}
      >
        התנסות <span style={{ color: "#FFD23F" }}>או</span> קוד מופשט?
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "52%",
            height: 4,
            width: `${strike * 100}%`,
            background: C.warn,
            borderRadius: 2,
          }}
        />
      </div>
      <T x={640} y={232} size={26} weight={700} color="#FFD23F" opacity={b7 * better}>
        השאלה הנכונה יותר:
      </T>
      {["אילו ייצוגים תורמים למשמעות של כל מושג?", "באיזו מידה?", "באיזה שלב של העיבוד?", "ובאילו נסיבות?"].map((t, i) => (
        <T key={i} x={[1010, 770, 510, 270][i]} y={490} size={i === 0 ? 19 : 22} weight={700} maxW={200} opacity={b7 * clamp(parts[i])}>
          {t}
        </T>
      ))}

      {/* B8–B9 */}
      <Term x={240} y={86} he="מסגרת הייצוגים המרובים" en="Multiple representation framework" size={28} opacity={b8 * clamp(framework) * (1 - card)} />
      <T x={1100} y={250} size={30} weight={700} color={MOD.social} opacity={b8 * clamp(concrete) * (1 - card)}>
        פשרה
      </T>
      <T x={170} y={430} size={18} color={C.muted} opacity={b8 * clamp(concrete) * (1 - card)}>
        מוחשי
      </T>
      <T x={1100} y={290} size={18} color={C.muted} opacity={b8 * clamp(concrete) * (1 - card)}>
        מופשט
      </T>
      {["עשירה", "גמישה", "רב-ממדית"].map((t, i) => (
        <T key={i} x={[1100, 1100, 1100][i]} y={[560, 600, 640][i] + 40} size={22} weight={700} anchor="center" opacity={b8 * adjs[i] * (1 - fLang) * (1 - card)}>
          {t}
        </T>
      ))}
      {[
        { t: "השפה שלנו", p: fLang, col: MOD.language },
        { t: "הגוף שלנו", p: fBody, col: MOD.motor },
        { t: "ההתנסויות שלנו", p: fExp, col: MOD.sensory },
        { t: "הבנת עצמנו והאחרים", p: fSelf, col: MOD.social },
      ].map((r, i) => (
        <T key={i} x={1130} y={560 + i * 34} size={19} weight={700} color={r.col} opacity={b8 * r.p * (1 - card)}>
          {r.t}
        </T>
      ))}
      <Note kind="schematic" text="סכמה של המודל, בעקבות Kiefer & Trumpp (2026)" opacity={newPic * (1 - b7) * (1 - b8)} />

      {/* title card */}
      <div
        dir="rtl"
        style={{
          position: "absolute",
          left: 640,
          top: 360,
          transform: `translate(-50%, -50%) translateY(${(1 - cardText) * 14}px)`,
          opacity: cardText,
          textAlign: "center",
          fontFamily: FONT,
          color: C.text,
          width: 1000,
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>מערכת מושגית אחת</div>
        <div style={{ fontSize: 24, color: C.muted, marginTop: 12 }}>שפה · גוף · התנסות · הבנת עצמנו והאחרים</div>
        <div dir="ltr" style={{ fontSize: 22, color: "#D8D2FF", marginTop: 36, fontWeight: 500 }}>
          Kiefer &amp; Trumpp (2026), Cortex 204, 46–65
        </div>
      </div>
    </Stage>
  );
};
