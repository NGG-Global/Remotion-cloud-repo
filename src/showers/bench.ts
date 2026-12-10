import { getInputProps } from "remotion";

/** Render-cost switches, set through input props `{ bench: {...} }`. Development only. */
type Bench = { noLightmap?: boolean; noGrain?: boolean; noBlocks?: boolean; noPeople?: boolean; noBlend?: boolean };
const props = getInputProps() as { bench?: Bench };
export const BENCH: Bench = props.bench ?? {};
