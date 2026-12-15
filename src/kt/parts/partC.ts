import type { SceneDef } from "../timeline";
import { C01Logic } from "../scenes/c01_logic";
import { C02Lexical } from "../scenes/c02_lexical";
import { C03Harpaintner } from "../scenes/c03_harpaintner";

/** Part C: 14:28–20:49 – the experimental logic, the sensorimotor studies, timing. */
export const PART_C: SceneDef[] = [
  { id: "c01-logic", at: 868.2, C: C01Logic },
  { id: "c02-lexical", at: 951.4, C: C02Lexical },
  { id: "c03-harpaintner", at: 979.6, C: C03Harpaintner },
];
