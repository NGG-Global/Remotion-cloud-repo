import type { SceneDef } from "../timeline";
import { S01Intro } from "../scenes/s01_intro";
import { A02Challenge } from "../scenes/a02_challenge";
import { A03Concept } from "../scenes/a03_concept";
import { A04Format, A05Amodal } from "../scenes/a04_amodal";
import { A06Grounded } from "../scenes/a06_grounded";
import { A07Hybrid } from "../scenes/a07_hybrid";

/** Part A: 0:00–6:30 – the problem, what a concept is, the three approaches. */
export const PART_A: SceneDef[] = [
  { id: "intro", at: 0, C: S01Intro },
  { id: "challenge", at: 54.6, C: A02Challenge },
  { id: "concept", at: 84.8, C: A03Concept },
  { id: "format", at: 145.5, C: A04Format },
  { id: "amodal", at: 166.2, C: A05Amodal },
  { id: "grounded", at: 273.8, C: A06Grounded },
  { id: "hybrid", at: 355.8, C: A07Hybrid },
];
