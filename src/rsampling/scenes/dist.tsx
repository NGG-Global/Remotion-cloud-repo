import React from "react";
import { R } from "../theme";

/** A plot area: where it sits, and which values its x axis spans. */
export type Plot = {
  readonly x: number;
  /** Baseline, in canvas pixels. */
  readonly y: number;
  readonly w: number;
  /** Height given to the peak of a standard normal curve. */
  readonly h: number;
  readonly min: number;
  readonly max: number;
};

export const plotX = (plot: Plot, v: number): number =>
  plot.x + ((v - plot.min) / (plot.max - plot.min)) * plot.w;

const PEAK = 1 / Math.sqrt(2 * Math.PI);

export const normalPdf = (v: number, mean: number, sd: number): number =>
  Math.exp(-0.5 * ((v - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

/** Density to pixels. Scaled so a standard normal peaks at `plot.h`, which
 *  keeps areas comparable: a wider curve is drawn lower, as it should be. */
export const plotY = (plot: Plot, density: number): number =>
  plot.y - (density / PEAK) * plot.h;

/** SVG path of a density over part of the axis. */
export const densityPath = (
  plot: Plot,
  pdf: (v: number) => number,
  from = plot.min,
  to = plot.max,
  closed = false,
): string => {
  const STEPS = 160;
  let d = "";
  for (let i = 0; i <= STEPS; i++) {
    const v = from + ((to - from) * i) / STEPS;
    d += `${i === 0 ? "M" : "L"}${plotX(plot, v).toFixed(1)} ${plotY(plot, pdf(v)).toFixed(1)} `;
  }
  if (closed) {
    d += `L${plotX(plot, to).toFixed(1)} ${plot.y} L${plotX(plot, from).toFixed(1)} ${plot.y} Z`;
  }
  return d;
};

/** The x axis of a plot, with numerals at the given values. */
export const Axis: React.FC<{
  readonly plot: Plot;
  readonly ticks: readonly number[];
  readonly opacity?: number;
  readonly fontSize?: number;
  readonly format?: (v: number) => string;
}> = ({
  plot,
  ticks,
  opacity = 1,
  fontSize = 30,
  format = (v) => String(v),
}) => (
  <g opacity={opacity}>
    <line
      x1={plot.x - 20}
      x2={plot.x + plot.w + 20}
      y1={plot.y}
      y2={plot.y}
      stroke={R.lineHi}
      strokeWidth={3}
      strokeLinecap="round"
    />
    {ticks.map((v) => (
      <g key={v}>
        <line
          x1={plotX(plot, v)}
          x2={plotX(plot, v)}
          y1={plot.y}
          y2={plot.y + 12}
          stroke={R.faint}
          strokeWidth={3}
        />
        <text
          x={plotX(plot, v)}
          y={plot.y + 20 + fontSize}
          textAnchor="middle"
          fontFamily="JetBrains Mono"
          fontSize={fontSize}
          fontWeight={600}
          fill={R.muted}
        >
          {format(v)}
        </text>
      </g>
    ))}
  </g>
);

/**
 * Where each value of a sample sits when the sample is stacked into columns:
 * one dot per observation, so the picture is the data and not a summary of it.
 */
export const stackDots = (
  values: readonly number[],
  binWidth: number,
): { v: number; bin: number; level: number; index: number }[] => {
  const counts = new Map<number, number>();
  return values.map((v, index) => {
    const bin = Math.round(v / binWidth);
    const level = counts.get(bin) ?? 0;
    counts.set(bin, level + 1);
    return { v, bin, level, index };
  });
};
