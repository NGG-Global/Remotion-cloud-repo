import type { SceneDef } from "../timeline";
import { E01Indirect } from "../scenes/e01_indirect";
import { E02Rsa } from "../scenes/e02_rsa";
import { E03Causal } from "../scenes/e03_causal";
import { E04Lesions } from "../scenes/e04_lesions";
import { E05Dmn } from "../scenes/e05_dmn";

/** Part E: 30:24–41:08 – indirect grounding, RSA, causality, lesions, DMN, open questions, finale. */
export const PART_E: SceneDef[] = [
  { id: "e-indirect", at: 1824.5, C: E01Indirect },
  { id: "e-rsa", at: 1888.9, C: E02Rsa },
  { id: "e-causal", at: 1977.7, C: E03Causal },
  { id: "e-lesions", at: 2098.2, C: E04Lesions },
  { id: "e-dmn", at: 2187.7, C: E05Dmn },
];
