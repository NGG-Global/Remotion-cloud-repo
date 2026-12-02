import React from "react";
import { HE, MONO } from "../fonts";
import { NB, W2 } from "../theme";
import { fade, pulse, ramp, useT } from "../time";
import { CodeLines, Lang, Line } from "./Code";

/**
 * A schematic Google Colab notebook, drawn rather than screenshotted, so the
 * code, the clicks and the output can all be timed to the narration.
 *
 * It is a teaching sketch of the interface, not a pixel copy: the menu and
 * button names are the ones the lesson mentions.
 */

export type Out =
  | { at: number; text: string; error?: boolean }
  | {
      at: number;
      table: { cols: string[]; rows: string[][]; index?: string[] };
    };

export type Cell = {
  kind?: "code" | "text";
  lines?: Line[];
  /** Text-cell content. A leading "# " makes it a heading. */
  md?: string;
  /** Second the cell is added. Omit for a cell that is there from the start. */
  at?: number;
  /** Second the run button is pressed. */
  run?: number;
  out?: Out[];
  /** Execution counter shown once the cell has run. */
  count?: number | string;
  /** Windows in which the cell is outlined as the one being discussed. */
  focus?: [number, number][];
  /** Set false to run without drawing the mouse pointer. */
  pointer?: boolean;
};

export type MenuCue = {
  name: string;
  items: string[];
  open: number;
  close: number;
  pick?: string;
  pickAt?: number;
};

export type FilesCue = {
  open: number;
  close?: number;
  items: { name: string; at?: number; dir?: boolean }[];
  /** Second the refresh button is clicked. */
  refresh?: number;
  /** The three-dot menu of one file: opened at `at`, Download clicked at `pick`. */
  menu?: { on: string; at: number; pick: number; close?: number };
};

const MENUS = ["File", "Edit", "View", "Insert", "Runtime", "Tools", "Help"];

export const Pointer: React.FC<{ size?: number; click?: number }> = ({
  size = 34,
  click = 0,
}) => (
  <div style={{ position: "relative", width: size, height: size }}>
    {click > 0 ? (
      <div
        style={{
          position: "absolute",
          left: -size * 0.55,
          top: -size * 0.55,
          width: size * 1.3,
          height: size * 1.3,
          borderRadius: "50%",
          border: `${size * 0.09}px solid ${W2.accent}`,
          opacity: click,
          transform: `scale(${0.5 + (1 - click) * 0.9})`,
        }}
      />
    ) : null}
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M4 2.5 L4 19 L8.6 14.9 L11.6 21.6 L14.4 20.3 L11.5 13.8 L17.6 13.5 Z"
        fill="#111827"
        stroke="#ffffff"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

/** A pointer that glides in to a spot, clicks at `at`, and leaves. */
export const ClickHere: React.FC<{
  at: number;
  size?: number;
  from?: [number, number];
  style?: React.CSSProperties;
}> = ({ at, size = 34, from = [70, 56], style }) => {
  const t = useT();
  if (t < at - 0.9 || t > at + 0.9) return null;
  const k = fade(t, at - 0.9, 0.7);
  const leave = fade(t, at + 0.5, 0.35);
  return (
    <div
      style={{
        position: "absolute",
        zIndex: 30,
        pointerEvents: "none",
        opacity: Math.min(1, k * 1.6) * (1 - leave),
        transform: `translate(${(1 - k) * from[0]}px, ${(1 - k) * from[1]}px)`,
        ...style,
      }}
    >
      <Pointer size={size} click={pulse(t, at, 0.5)} />
    </div>
  );
};

const ColabMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 36 24">
    <path
      d="M15.2 16.6a6.6 6.6 0 1 1 0-9.2"
      fill="none"
      stroke="#e8710a"
      strokeWidth={4.2}
      strokeLinecap="round"
    />
    <circle
      cx={25}
      cy={12}
      r={6.6}
      fill="none"
      stroke={W2.accent}
      strokeWidth={4.2}
    />
  </svg>
);

const estimateOut = (o: Out, size: number): number => {
  if ("table" in o) return (o.table.rows.length + 1) * size * 1.6 + size * 0.7;
  return o.text.split("\n").length * size * 0.92 * 1.5 + size * 0.5;
};

const OutView: React.FC<{ o: Out; size: number }> = ({ o, size }) => {
  if ("table" in o) {
    const { cols, rows, index } = o.table;
    const cell: React.CSSProperties = {
      padding: `${size * 0.16}px ${size * 0.6}px`,
      textAlign: "right",
      height: size * 1.6,
      lineHeight: 1.2,
      boxSizing: "border-box",
    };
    return (
      <table
        style={{
          borderCollapse: "collapse",
          fontFamily: MONO,
          fontSize: size * 0.86,
          color: NB.outText,
          marginTop: size * 0.2,
        }}
      >
        <thead>
          <tr style={{ borderBottom: `2px solid ${NB.border}` }}>
            {index ? <th style={cell} /> : null}
            {cols.map((c) => (
              <th key={c} style={{ ...cell, fontWeight: 800 }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ background: i % 2 ? NB.cell : "#fff" }}>
              {index ? (
                <td style={{ ...cell, fontWeight: 800 }}>{index[i]}</td>
              ) : null}
              {r.map((v, j) => (
                <td key={j} style={cell}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: size * 0.92,
        lineHeight: 1.5,
        whiteSpace: "pre",
        color: o.error ? NB.errorText : NB.outText,
        background: o.error ? NB.errorBg : undefined,
        borderRadius: size * 0.2,
        padding: o.error ? `0 ${size * 0.4}px` : 0,
        fontWeight: o.error ? 600 : 500,
      }}
    >
      {o.text}
    </div>
  );
};

const CellView: React.FC<{ cell: Cell; size: number }> = ({ cell, size }) => {
  const t = useT();
  const gutter = size * 1.9;
  const appear = cell.at === undefined ? 1 : fade(t, cell.at, 0.35);
  if (appear <= 0) return null;
  const focus = (cell.focus ?? []).reduce(
    (acc, [a, b]) =>
      Math.max(acc, Math.min(fade(t, a, 0.25), 1 - fade(t, b, 0.25))),
    0,
  );

  if (cell.kind === "text") {
    const heading = cell.md?.startsWith("# ");
    return (
      <div
        style={{
          opacity: appear,
          marginLeft: gutter,
          padding: `${size * 0.25}px ${size * 0.6}px`,
          borderRadius: size * 0.25,
          outline:
            focus > 0 ? `3px solid rgba(249,171,0,${focus})` : undefined,
          fontFamily: HE,
          fontSize: heading ? size * 1.15 : size * 0.9,
          fontWeight: heading ? 700 : 400,
          color: NB.text,
          direction: "ltr",
          textAlign: "left",
        }}
      >
        {heading ? cell.md?.slice(2) : cell.md}
      </div>
    );
  }

  const lines = cell.lines ?? [];
  const ran = cell.run !== undefined && t >= cell.run;
  const running = cell.run !== undefined && t >= cell.run && t < cell.run + 0.4;
  const press = cell.run === undefined ? 0 : pulse(t, cell.run - 0.05, 0.4);
  const codeH = lines.length * size * 1.55 + size * 0.7;
  return (
    <div style={{ opacity: appear, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div
          style={{
            width: gutter,
            flexShrink: 0,
            display: "flex",
            justifyContent: "center",
            paddingTop: size * 0.42,
            position: "relative",
          }}
        >
          {ran && !running ? (
            <span
              style={{
                fontFamily: MONO,
                fontSize: size * 0.62,
                color: NB.muted,
                lineHeight: `${size * 1.15}px`,
              }}
            >
              [{cell.count ?? " "}]
            </span>
          ) : (
            <div
              style={{
                width: size * 1.15,
                height: size * 1.15,
                borderRadius: "50%",
                background: running ? NB.blue : "#3c4043",
                transform: `scale(${1 - press * 0.14})`,
                boxShadow:
                  press > 0
                    ? `0 0 0 ${press * size * 0.3}px rgba(26,115,232,0.28)`
                    : undefined,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {running ? (
                <div
                  style={{
                    width: size * 0.36,
                    height: size * 0.36,
                    background: "#fff",
                    borderRadius: 3,
                  }}
                />
              ) : (
                <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
                  <path d="M7 4.5v15l13-7.5z" fill="#fff" />
                </svg>
              )}
            </div>
          )}
          {cell.run !== undefined && cell.pointer !== false ? (
            <ClickHere
              at={cell.run}
              size={size * 0.95}
              style={{ left: gutter * 0.5, top: size * 0.95 }}
            />
          ) : null}
        </div>
        <div
          style={{
            flex: 1,
            minHeight: codeH,
            boxSizing: "border-box",
            background: focus > 0 ? NB.cellActive : NB.cell,
            border: `1.5px solid ${NB.border}`,
            outline:
              focus > 0 ? `3px solid rgba(249,171,0,${focus})` : undefined,
            borderRadius: size * 0.28,
            padding: `${size * 0.35}px ${size * 0.7}px`,
          }}
        >
          <CodeLines lines={lines} size={size} />
        </div>
      </div>
      {(cell.out ?? []).map((o, k) => {
        const k1 = fade(t, o.at, 0.3);
        if (k1 <= 0) return null;
        return (
          <div
            key={k}
            style={{
              marginLeft: gutter + size * 0.7,
              height: estimateOut(o, size) * k1,
              opacity: ramp(t, o.at + 0.05, o.at + 0.3),
              overflow: "hidden",
              paddingTop: size * 0.22 * k1,
              direction: "ltr",
              textAlign: "left",
            }}
          >
            <OutView o={o} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const FilesPanel: React.FC<{ files: FilesCue; size: number }> = ({
  files,
  size,
}) => {
  const t = useT();
  const open =
    fade(t, files.open, 0.35) *
    (files.close === undefined ? 1 : 1 - fade(t, files.close, 0.3));
  if (open <= 0) return null;
  const row = size * 1.5;
  const spin =
    files.refresh === undefined ? 0 : ramp(t, files.refresh, files.refresh + 0.6);
  return (
    <div
      style={{
        width: size * 9.2 * open,
        opacity: open,
        overflow: open < 1 ? "hidden" : "visible",
        position: "relative",
        zIndex: 6,
        borderRight: `1.5px solid ${NB.border}`,
        background: "#fff",
        flexShrink: 0,
      }}
    >
      <div style={{ width: size * 9.2, padding: `${size * 0.4}px ${size * 0.5}px` }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: HE,
            fontSize: size * 0.82,
            fontWeight: 600,
            color: NB.text,
            marginBottom: size * 0.3,
          }}
        >
          Files
          <div style={{ position: "relative", display: "flex" }}>
            <svg
              width={size * 0.95}
              height={size * 0.95}
              viewBox="0 0 24 24"
              style={{ transform: `rotate(${spin * 360}deg)` }}
            >
              <path
                d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"
                fill="none"
                stroke={spin > 0 && spin < 1 ? NB.blue : NB.muted}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {files.refresh !== undefined ? (
              <ClickHere
                at={files.refresh}
                size={size * 0.95}
                style={{ left: size * 0.4, top: size * 0.5 }}
              />
            ) : null}
          </div>
        </div>
        {files.items.map((f) => {
          const a = f.at === undefined ? 1 : fade(t, f.at, 0.4);
          if (a <= 0) return null;
          const m = files.menu && files.menu.on === f.name ? files.menu : null;
          const menuOpen = m
            ? fade(t, m.at, 0.25) *
              (1 - fade(t, m.close ?? m.pick + 0.6, 0.25))
            : 0;
          const fresh = f.at === undefined ? 0 : 1 - fade(t, f.at + 0.6, 1.2);
          return (
            <div
              key={f.name}
              style={{
                position: "relative",
                height: row,
                display: "flex",
                alignItems: "center",
                gap: size * 0.3,
                opacity: a,
                borderRadius: size * 0.2,
                paddingInline: size * 0.2,
                background:
                  menuOpen > 0
                    ? NB.cellActive
                    : fresh > 0
                      ? `rgba(249,171,0,${fresh * 0.25})`
                      : undefined,
                fontFamily: MONO,
                fontSize: size * 0.72,
                color: NB.text,
              }}
            >
              <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 24 24">
                {f.dir ? (
                  <path
                    d="M3 6.5h6l2 2h10v10.5H3z"
                    fill="#9aa0a6"
                    stroke="#80868b"
                    strokeWidth={1}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M6 3h8l4 4v14H6z M14 3v4h4"
                    fill="#e8f0fe"
                    stroke={NB.blue}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              <span style={{ flex: 1 }}>{f.name}</span>
              {m ? (
                <>
                  <span
                    style={{
                      fontWeight: 800,
                      color: NB.muted,
                      fontSize: size * 0.9,
                      opacity: fade(t, m.at - 1.2, 0.3),
                    }}
                  >
                    ⋮
                  </span>
                  <ClickHere
                    at={m.at}
                    size={size * 0.95}
                    style={{ right: -size * 0.2, top: row * 0.5 }}
                  />
                  {menuOpen > 0 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: size * 5.2,
                        top: row * 0.9,
                        zIndex: 20,
                        opacity: menuOpen,
                        background: "#fff",
                        border: `1.5px solid ${NB.border}`,
                        borderRadius: size * 0.25,
                        boxShadow: "0 10px 30px rgba(0,0,0,0.22)",
                        padding: `${size * 0.2}px 0`,
                        fontFamily: HE,
                        fontSize: size * 0.72,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {["Download", "Rename file", "Delete file"].map((label) => (
                        <div
                          key={label}
                          style={{
                            padding: `${size * 0.16}px ${size * 0.7}px`,
                            background:
                              label === "Download" && t > m.pick - 0.7
                                ? "#e8f0fe"
                                : undefined,
                            color:
                              label === "Download" && t > m.pick - 0.7
                                ? NB.blue
                                : NB.text,
                            fontWeight: label === "Download" ? 700 : 400,
                          }}
                        >
                          {label}
                        </div>
                      ))}
                      <ClickHere
                        at={m.pick}
                        size={size * 0.95}
                        style={{ left: size * 3.4, top: size * 0.7 }}
                      />
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Notebook: React.FC<{
  lang: Lang;
  name: string;
  cells: Cell[];
  size?: number;
  width?: number;
  height?: number;
  /** Header only, no menu row or toolbar. For small side-by-side notebooks. */
  compact?: boolean;
  menus?: MenuCue[];
  files?: FilesCue;
  /** Second the runtime connects. Before it the toolbar shows "Connect". */
  connectAt?: number;
  style?: React.CSSProperties;
}> = ({
  lang,
  name,
  cells,
  size = 34,
  width = 1180,
  height,
  compact,
  menus = [],
  files,
  connectAt,
  style,
}) => {
  const t = useT();
  const badge = lang === "r" ? W2.r : W2.pyBlue;
  const connected = connectAt === undefined || t >= connectAt + 1.1;
  const connecting =
    connectAt !== undefined && t >= connectAt && t < connectAt + 1.1;
  const railOn = files && t >= files.open - 1.0;
  return (
    <div
      style={{
        width,
        height,
        background: NB.window,
        borderRadius: size * 0.55,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08)",
        overflow: "hidden",
        direction: "ltr",
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* Title row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: size * 0.4,
          padding: `${size * 0.32}px ${size * 0.6}px ${compact ? size * 0.32 : size * 0.1}px`,
          background: NB.chrome,
          borderBottom: compact ? `1.5px solid ${NB.border}` : undefined,
        }}
      >
        <ColabMark size={size * 0.95} />
        <span
          style={{
            fontFamily: HE,
            fontSize: size * 0.82,
            fontWeight: 500,
            color: NB.text,
            flex: 1,
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontFamily: MONO,
            fontSize: size * 0.6,
            fontWeight: 800,
            color: "#fff",
            background: badge,
            borderRadius: size * 0.2,
            padding: `${size * 0.08}px ${size * 0.4}px`,
          }}
        >
          {lang === "r" ? "R" : "Python 3"}
        </span>
      </div>

      {compact ? null : (
        <>
          {/* Menu row */}
          <div
            style={{
              display: "flex",
              gap: size * 0.75,
              padding: `${size * 0.05}px ${size * 0.7}px ${size * 0.2}px`,
              background: NB.chrome,
              fontFamily: HE,
              fontSize: size * 0.66,
              color: NB.muted,
              position: "relative",
              zIndex: 10,
            }}
          >
            {MENUS.map((label) => {
              const cue = menus.find(
                (m) => m.name === label && t >= m.open - 1.0 && t < m.close + 0.3,
              );
              const open = cue
                ? fade(t, cue.open, 0.2) * (1 - fade(t, cue.close, 0.2))
                : 0;
              const idx = cue?.pick ? cue.items.indexOf(cue.pick) : -1;
              const itemH = size * 1.25;
              return (
                <div key={label} style={{ position: "relative" }}>
                  <span
                    style={{
                      color: open > 0 ? NB.blue : NB.muted,
                      fontWeight: open > 0 ? 700 : 400,
                      background: open > 0 ? "#e8f0fe" : undefined,
                      borderRadius: size * 0.15,
                      padding: `${size * 0.05}px ${size * 0.2}px`,
                      margin: `0 ${-size * 0.2}px`,
                    }}
                  >
                    {label}
                  </span>
                  {cue ? (
                    <ClickHere
                      at={cue.open}
                      size={size * 0.95}
                      style={{ left: size * 0.5, top: size * 0.5 }}
                    />
                  ) : null}
                  {cue && open > 0 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: -size * 0.3,
                        top: size * 1.05,
                        opacity: open,
                        transform: `translateY(${(1 - open) * -8}px)`,
                        background: "#fff",
                        border: `1.5px solid ${NB.border}`,
                        borderRadius: size * 0.25,
                        boxShadow: "0 16px 40px rgba(0,0,0,0.25)",
                        padding: `${size * 0.25}px 0`,
                        whiteSpace: "nowrap",
                        fontSize: size * 0.72,
                        color: NB.text,
                      }}
                    >
                      {cue.items.map((item, i) => {
                        const hot =
                          item === cue.pick &&
                          cue.pickAt !== undefined &&
                          t > cue.pickAt - 0.7;
                        return item === "-" ? (
                          <div
                            key={i}
                            style={{
                              height: 1.5,
                              background: NB.border,
                              margin: `${size * 0.15}px 0`,
                            }}
                          />
                        ) : (
                          <div
                            key={i}
                            style={{
                              height: itemH,
                              display: "flex",
                              alignItems: "center",
                              padding: `0 ${size * 0.9}px`,
                              background: hot ? "#e8f0fe" : undefined,
                              color: hot ? NB.blue : NB.text,
                              fontWeight: item === cue.pick ? 700 : 400,
                            }}
                          >
                            {item}
                          </div>
                        );
                      })}
                      {idx >= 0 && cue.pickAt !== undefined ? (
                        <ClickHere
                          at={cue.pickAt}
                          size={size * 0.95}
                          style={{
                            left: size * 4.5,
                            top:
                              size * 0.25 +
                              cue.items
                                .slice(0, idx)
                                .reduce(
                                  (h, it) =>
                                    h + (it === "-" ? size * 0.3 + 1.5 : itemH),
                                  0,
                                ) +
                              itemH * 0.5,
                          }}
                        />
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: size * 0.7,
              padding: `${size * 0.22}px ${size * 0.7}px`,
              borderTop: `1.5px solid ${NB.border}`,
              borderBottom: `1.5px solid ${NB.border}`,
              fontFamily: HE,
              fontSize: size * 0.66,
              fontWeight: 600,
              color: NB.text,
            }}
          >
            <span>+ Code</span>
            <span>+ Text</span>
            <span style={{ flex: 1 }} />
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: size * 0.3,
                color: connected ? NB.comment : connecting ? NB.blue : NB.muted,
                fontWeight: 600,
              }}
            >
              {connected ? (
                <>
                  <span style={{ fontWeight: 800 }}>✓</span>
                  <span style={{ color: NB.muted, fontWeight: 500 }}>RAM</span>
                  <Meter size={size} fill={0.28} />
                  <span style={{ color: NB.muted, fontWeight: 500 }}>Disk</span>
                  <Meter size={size} fill={0.42} />
                </>
              ) : connecting ? (
                "Connecting…"
              ) : (
                "Connect"
              )}
            </span>
          </div>
        </>
      )}

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {files ? (
          <div
            style={{
              width: size * 1.5,
              flexShrink: 0,
              borderRight: `1.5px solid ${NB.border}`,
              background: NB.chrome,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: size * 0.55,
              paddingTop: size * 0.5,
              position: "relative",
            }}
          >
            {["toc", "find", "vars", "files"].map((k) => (
              <RailIcon
                key={k}
                kind={k}
                size={size * 0.85}
                active={k === "files" && !!railOn && t >= files.open}
              />
            ))}
            <ClickHere
              at={files.open}
              size={size * 0.95}
              style={{ left: size * 0.75, top: size * 0.5 + 3 * size * 1.4 + size * 0.4 }}
            />
          </div>
        ) : null}
        {files ? <FilesPanel files={files} size={size} /> : null}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: `${size * 0.6}px ${size * 0.7}px ${size * 0.7}px ${size * 0.15}px`,
            display: "flex",
            flexDirection: "column",
            gap: size * 0.45,
          }}
        >
          {cells.map((cell, k) => (
            <CellView key={k} cell={cell} size={size} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Meter: React.FC<{ size: number; fill: number }> = ({ size, fill }) => (
  <span
    style={{
      display: "inline-block",
      width: size * 1.3,
      height: size * 0.34,
      border: `1.5px solid ${NB.muted}`,
      borderRadius: 3,
      position: "relative",
    }}
  >
    <span
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: `${fill * 100}%`,
        background: NB.comment,
      }}
    />
  </span>
);

const RailIcon: React.FC<{ kind: string; size: number; active: boolean }> = ({
  kind,
  size,
  active,
}) => {
  const stroke = active ? NB.blue : "#80868b";
  const d: Record<string, string> = {
    toc: "M5 7h14M5 12h14M5 17h9",
    find: "M11 5a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM16 16l4 4",
    vars: "M8 5c-2 0-2 2-2 3.5S5 12 4 12c1 0 2 1.5 2 3.500S6 19 8 19M16 5c2 0 2 2 2 3.5s1 3.500 2 3.500c-1 0-2 1.500-2 3.500s0 3.500-2 3.500",
    files: "M3 6.500h6l2 2h10v10.500H3z",
  };
  return (
    <div
      style={{
        width: size * 1.35,
        height: size * 1.35,
        borderRadius: size * 0.3,
        background: active ? "#e8f0fe" : undefined,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          d={d[kind]}
          fill="none"
          stroke={stroke}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
