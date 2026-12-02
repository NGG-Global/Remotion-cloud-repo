import React from "react";

/** Line icons on a 24-unit grid. Add one by appending its path. */
const PATHS = {
  laptop: "M5 6h14v9H5zM3 18h18M10 18l.5-1h3l.5 1",
  browser: "M3 5h18v14H3zM3 9h18M6 7h.01M8.500 7h.01",
  cloud:
    "M7 18a4 4 0 0 1-.6-7.960A5.500 5.500 0 0 1 17 9.500a4.200 4.200 0 0 1 .5 8.500z",
  server: "M4 5h16v6H4zM4 13h16v6H4zM7.500 8h.01M7.500 16h.01M11 8h6M11 16h6",
  cpu: "M7 7h10v10H7zM10 10h4v4h-4zM9.500 4v3M14.500 4v3M9.500 17v3M14.500 17v3M4 9.500h3M4 14.500h3M17 9.500h3M17 14.500h3",
  ram: "M3 8h18v8H3zM6.500 11v2M10 11v2M13.500 11v2M17 11v2M6 16v2.500M10 16v2.500M14 16v2.500M18 16v2.500",
  disk: "M5 4h14v16H5zM8 4v5h8V4M8.500 15.500h7",
  folder: "M3 6.500h6l2 2h10v10.500H3z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  terminal: "M3 5h18v14H3zM7 10l3 2.500L7 15M12.500 15h4",
  globe:
    "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  user: "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4.500 20a7.500 7.500 0 0 1 15 0",
  users:
    "M9 5a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7zM2.500 19.500a6.500 6.500 0 0 1 13 0M16.500 5.500a3 3 0 0 1 0 6M18 14.500a5.500 5.500 0 0 1 3.500 5",
  package:
    "M12 3l8 4.200v9.600L12 21l-8-4.200V7.200zM4 7.200l8 4.300l8-4.300M12 11.500V21M8 5.100l8 4.300",
  wrench:
    "M14.500 6.500a4 4 0 0 0 5 5L11 20a2.100 2.100 0 0 1-3-3l8.500-8.500zM14.500 6.500l2-2",
  chart: "M4 20V5M4 20h16M8 16v-4M12 16V8M16 16v-6",
  table: "M3 5h18v14H3zM3 10h18M3 14.500h18M9 5v14M15 5v14",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7.500V12l3 2",
  check: "M5 12.500l4.500 4.500L19 7.500",
  cross: "M6 6l12 12M18 6L6 18",
  play: "M7 4.500v15l13-7.500z",
  refresh: "M19 12a7 7 0 1 1-2.100-5M19 4v4h-4",
  download: "M12 4v11M7.500 11l4.500 4.500l4.500-4.500M5 19.500h14",
  home: "M4 11l8-7l8 7M6 9.500V20h12V9.500M10 20v-5h4v5",
  pot: "M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18M9 7c0-1.500 1-1.500 1-3M14 7c0-1.500 1-1.500 1-3",
  dish: "M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6.500M10.500 6.500h3",
  note: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  key: "M8 10a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM11 12l9-6M17 8l2 2.500M14.500 9.700l1.500 2",
  book: "M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h9",
  code: "M8.500 7L4 12l4.500 5M15.500 7l4.500 5l-4.500 5M13.500 5l-3 14",
  hash: "M5 9h14M5 15h14M9.500 4L8 20M16 4l-1.500 16",
  tag: "M3 4h8l10 10l-7 7L4 11zM7.500 8.500h.01",
  drive: "M8.500 4h7L22 15l-3.500 6h-13L2 15zM8.500 4l6.500 11H2M15.500 4L9 15l-3.500 6M22 15H9",
  linux: "M9 4.500a3 3 0 0 1 6 0c0 3 3 5 3 9.500c0 3-2 5-6 5s-6-2-6-5c0-4.500 3-6.500 3-9.500zM10.500 6h.01M13.500 6h.01M11 8.500h2",
  robot: "M6 9h12v9H6zM12 9V5.500M12 5.500h.01M9.500 13h.01M14.500 13h.01M10 16h4M3.500 12v3M20.500 12v3",
  share: "M7 12a2.500 2.500 0 1 0 0 .01M17 6a2.500 2.500 0 1 0 0 .01M17 18a2.500 2.500 0 1 0 0 .01M9.200 10.900l5.600-3.400M9.200 13.100l5.600 3.400",
  repeat: "M5 9a6 6 0 0 1 6-4h5M13 2l3 3l-3 3M19 15a6 6 0 0 1-6 4H8M11 22l-3-3l3-3",
  filter: "M4 5h16l-6 7.500V19l-4-2v-4.500z",
  calc: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  brain:
    "M9 4a3 3 0 0 0-3 3a3 3 0 0 0-2 5a3 3 0 0 0 2 5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3zM15 4a3 3 0 0 1 3 3a3 3 0 0 1 2 5a3 3 0 0 1-2 5a3 3 0 0 1-6 0",
  quote: "M6 8h4v4c0 2-1 3.500-3 4M14 8h4v4c0 2-1 3.500-3 4",
  bolt: "M13 3L5 13.500h6L10 21l8-10.500h-6z",
  eye: "M2.500 12S6 5.500 12 5.500S21.500 12 21.500 12S18 18.500 12 18.500S2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5z",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  list: "M8.500 7h11M8.500 12h11M8.500 17h11M4.500 7h.01M4.500 12h.01M4.500 17h.01",
  stats: "M3 19c3 0 4-12 9-12s6 12 9 12",
  mail: "M3 6h18v12H3zM3 7l9 6.500L21 7",
  warning: "M12 4l9.500 16h-19zM12 10v4.500M12 17.500h.01",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
} as const;

export type IconName = keyof typeof PATHS;

export const Icon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
  /** 0..1, draws the icon on stroke by stroke. */
  draw?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({ name, size = 48, color = "currentColor", stroke = 1.7, draw = 1, fill = "none", style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{ flexShrink: 0, ...style }}
  >
    <path
      d={PATHS[name]}
      fill={fill}
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={draw < 1 ? 1 : undefined}
      strokeDashoffset={draw < 1 ? 1 - draw : undefined}
    />
  </svg>
);
