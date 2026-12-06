import React from "react";
import { AbsoluteFill } from "remotion";
import { DRAWS_EQUAL, DRAWS_TEXT } from "../data/output";
import {
  Console,
  Enter,
  Exercise,
  He,
  Headline,
  Mono,
  Person,
  Tile,
} from "../kit";
import { HE, MONO, R } from "../theme";
import { lin, mix, pop, ramp, rise, Shot, useT } from "../time";

/** The ten responses R returned, in order. */
const RESPONSES = ["A", "B", "A", "A", "B", "A", "A", "A", "B", "B"] as const;

const NotOnlyNumbers: React.FC = () => {
  const t = useT();
  const flip = (i: number): number =>
    ramp(t, 304.9 + i * 0.18, 305.5 + i * 0.18);
  const numbers = ["10", "100", "7", "42"];
  const strings = ['"A"', '"B"', '"yes"', '"no"'];
  const tableIn = rise(t, 308.0, 0.6);
  const groups = ["A", "B", "B", "A", "A", "B"];

  return (
    <AbsoluteFill>
      <Headline
        at={300.5}
        text="הפונקציה `sample` אינה מוגבלת למספרים"
        top={150}
      />

      {/* Numbers turning into text values */}
      <div
        style={{
          position: "absolute",
          top: 350,
          left: 110,
          width: 900,
          display: "flex",
          gap: 24,
          direction: "ltr",
        }}
      >
        {numbers.map((n, i) => {
          const k = flip(i);
          const show = pop(t, 302.8 + i * 0.1, 0.4);
          const asText = k > 0.5;
          return (
            <div
              key={i}
              style={{
                opacity: lin(t, 302.8 + i * 0.1, 302.95 + i * 0.1),
                transform: `scale(${show}) scaleX(${Math.abs(1 - 2 * k)})`,
              }}
            >
              <Tile
                value={asText ? strings[i] : n}
                size={200}
                color={asText ? R.violet : R.mint}
                fontScale={asText ? 0.24 : 0.32}
              />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 350, right: 110, width: 720 }}>
        <Enter at={304.5}>
          <He
            size={96}
            weight={800}
            color={R.violet}
            style={{ lineHeight: 1.1 }}
          >
            מחרוזות
          </He>
        </Enter>
        <Enter at={305.9} style={{ marginTop: 14 }}>
          <He size={50} weight={500} color={R.muted}>
            כלומר, ערכים טקסטואליים
          </He>
        </Enter>
      </div>

      {/* A categorical variable: a column whose cells are labels */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 640,
          width: 1700,
          height: 250,
          opacity: tableIn,
          transform: `translateY(${(1 - tableIn) * 24}px)`,
          backgroundColor: R.panel,
          border: `1px solid ${R.line}`,
          borderRadius: 26,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            gap: 16,
            direction: "ltr",
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 44,
              fontWeight: 700,
              color: R.amber,
              marginRight: 18,
            }}
          >
            group
          </div>
          {groups.map((g, i) => {
            const at = 309.0 + i * 0.14;
            return (
              <div
                key={i}
                style={{
                  opacity: lin(t, at, at + 0.15),
                  transform: `scale(${pop(t, at, 0.4)})`,
                }}
              >
                <Tile
                  value={`"${g}"`}
                  size={112}
                  color={R.violet}
                  fontScale={0.32}
                />
              </div>
            );
          })}
        </div>
        <div
          style={{
            position: "absolute",
            right: 50,
            top: 0,
            bottom: 0,
            width: 620,
            display: "flex",
            alignItems: "center",
          }}
        >
          <He size={46} weight={700} style={{ lineHeight: 1.3, width: 620 }}>
            שימושי במיוחד כשעובדים עם משתנים{" "}
            <span style={{ color: R.violet }}>קטגוריאליים</span>
          </He>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Responses: React.FC = () => {
  const t = useT();
  const SIZE = 96;
  const STEP = 150;
  const x0 = (1920 - (9 * STEP + SIZE)) / 2;
  const rules = [
    { name: "size", gloss: "מספר הדגימות", at: 327.3 },
    { name: "prob", gloss: "ההסתברויות", at: 328.9 },
    { name: "replace", gloss: "עם החזרה או בלעדיה", at: 330.3 },
  ];

  return (
    <AbsoluteFill>
      <Headline
        at={312.0}
        until={324.3}
        text="תגובות של נבדקים שבוחרים בין אפשרות `A` לאפשרות `B`"
        top={136}
        size={52}
      />
      <Headline
        at={324.4}
        text="כל הכללים שלמדנו קודם — *עדיין תקפים*"
        top={136}
        size={52}
      />

      {/* Ten participants, and what each of them "chose" */}
      {RESPONSES.map((choice, i) => {
        const show = rise(t, 312.6 + i * 0.07, 0.4);
        const at = 324.2 + i * 0.11;
        const answered = pop(t, at, 0.4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + i * STEP,
              top: 250,
              width: SIZE,
              opacity: show,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 78,
                height: 78,
                borderRadius: 20,
                border: `2.5px ${t >= at ? "solid" : "dashed"} ${t >= at ? R.violet : R.faint}`,
                backgroundColor: t >= at ? R.violet : "transparent",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 40,
                fontWeight: 800,
                color: t >= at ? R.bg : R.faint,
                transform: `scale(${t >= at ? mix(0.7, 1, answered) : 1})`,
              }}
            >
              {t >= at ? choice : "?"}
            </div>
            <Person size={SIZE} color={R.muted} />
          </div>
        );
      })}

      <Console
        x={210}
        y={500}
        width={1500}
        fontSize={42}
        at={317.5}
        rows={3}
        lines={[
          { kind: "in", code: 'choices <- c("A", "B")', at: 319.6, dur: 1.9 },
          {
            kind: "in",
            code: "sample(x = choices, size = 10, replace = TRUE)",
            at: 322.1,
            dur: 1.6,
          },
          { kind: "out", text: DRAWS_TEXT, at: 324.1 },
        ]}
        marks={[
          {
            line: 0,
            text: 'c("A", "B")',
            from: 320.6,
            to: 322.0,
            color: R.violet,
          },
          { line: 1, text: "size = 10", from: 327.3, to: 328.8 },
          { line: 1, text: "replace = TRUE", from: 330.3, to: 332.5 },
        ]}
      />

      {/* The same three arguments as before */}
      <div
        style={{
          position: "absolute",
          top: 820,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 26,
          direction: "rtl",
        }}
      >
        {rules.map((rule) => {
          const k = pop(t, rule.at, 0.45);
          return (
            <div
              key={rule.name}
              style={{
                opacity: lin(t, rule.at, rule.at + 0.2),
                transform: `scale(${mix(0.85, 1, k)})`,
                direction: "rtl",
                display: "flex",
                alignItems: "center",
                gap: 18,
                backgroundColor: `${R.mint}14`,
                border: `2px solid ${R.mint}77`,
                borderRadius: 22,
                padding: "16px 28px",
              }}
            >
              <span
                style={{
                  fontFamily: HE,
                  fontSize: 40,
                  fontWeight: 800,
                  color: R.mint,
                }}
              >
                ✓
              </span>
              <He size={38} weight={600}>
                {rule.gloss}
              </He>
              <Mono color={R.amber} scale={1}>
                <span style={{ fontSize: 34 }}>{rule.name}</span>
              </Mono>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const OnlyDifference: React.FC = () => {
  const t = useT();
  const rows = [
    { label: "מספרים", text: DRAWS_EQUAL, color: R.mint, at: 333.0, y: 420 },
    { label: "מחרוזות", text: DRAWS_TEXT, color: R.violet, at: 335.3, y: 650 },
  ];
  return (
    <AbsoluteFill>
      <Headline
        at={332.8}
        kicker="ההבדל היחיד"
        text="במקום לקבל מספרים — נקבל *מחרוזות*"
        top={150}
      />
      {rows.map((row) => {
        const k = rise(t, row.at, 0.5);
        const dim =
          row.label === "מספרים" ? mix(1, 0.4, lin(t, 335.2, 335.7)) : 1;
        return (
          <div
            key={row.label}
            style={{
              position: "absolute",
              left: 110,
              top: row.y,
              width: 1700,
              height: 190,
              opacity: k * dim,
              transform: `translateY(${(1 - k) * 20}px)`,
              backgroundColor: R.panel,
              border: `1.5px solid ${row.color}66`,
              borderRadius: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 50px",
              boxSizing: "border-box",
              direction: "ltr",
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 46,
                fontWeight: 600,
                color: row.color,
                whiteSpace: "pre",
              }}
            >
              {row.text}
            </span>
            <He size={46} weight={700} color={row.color}>
              {row.label}
            </He>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Strings: React.FC = () => (
  <>
    <Shot from={300.3} to={311.8} name="strings-intro">
      <NotOnlyNumbers />
    </Shot>
    <Shot from={311.8} to={332.6} name="strings-example">
      <Responses />
    </Shot>
    <Shot from={332.6} to={337.8} name="strings-difference">
      <OnlyDifference />
    </Shot>
    <Shot from={337.8} to={346.3} name="strings-exercise">
      <Exercise
        at={337.9}
        lead="לצורך התרגול"
        steps={[
          { at: 338.9, text: "צרו וקטור שמכיל *חמישה שמות שונים*" },
          { at: 341.7, text: "בצעו ממנו דגימה *ללא החזרה*" },
        ]}
      />
    </Shot>
  </>
);
