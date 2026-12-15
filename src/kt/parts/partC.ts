import type { SceneDef } from "../timeline";
import { C01Logic } from "../scenes/c01_logic";
import { C02Lexical } from "../scenes/c02_lexical";
import { C03Harpaintner } from "../scenes/c03_harpaintner";
import { C04Numbers } from "../scenes/c04_numbers";
import { C05Timing } from "../scenes/c05_timing";
import { C06Erp } from "../scenes/c06_erp";

/** Part C: 14:28–20:49 – the experimental logic, the sensorimotor studies, timing. */
export const PART_C: SceneDef[] = [
  { id: "c01-logic", at: 868.2, C: C01Logic },
  { id: "c02-lexical", at: 951.4, C: C02Lexical },
  { id: "c03-harpaintner", at: 979.6, C: C03Harpaintner },
  { id: "c04-numbers", at: 1079.4, C: C04Numbers },
  { id: "c05-timing", at: 1133.9, C: C05Timing },
  { id: "c06-erp", at: 1166.2, C: C06Erp },
];
