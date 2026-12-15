import React from "react";
import { useClock, Stage } from "../engine/scene";
import { Brain } from "../art/Brain";
import { Person, blinkAt } from "../art/Person";
import { C, MOD } from "../theme";
import { Note, Term, T } from "../ui/Text";

export const DevSheet: React.FC = () => {
  const { now } = useClock();
  return (
    <Stage
      svg={
        <>
          <Brain x={330} y={250} s={0.5} acts={[{ r: "visual", color: MOD.sensory, a: 1 }, { r: "motorHand", color: MOD.motor, a: 1 }, { r: "atl", color: MOD.amodal, a: 1 }, { r: "insula", color: MOD.emotion, a: 1 }, { r: "tpj", color: MOD.mental, a: 1 }]} />
          <Brain x={930} y={250} s={0.5} view="medial" acts={[{ r: "precuneus", color: MOD.mental, a: 1 }, { r: "mpfc", color: MOD.mental, a: 1 }, { r: "acc", color: MOD.social, a: 1 }]} />
          <Person x={200} y={680} body="#5B6CD8" expr="happy" blink={blinkAt(now, 1)} armR={120} elbowR={30} />
          <Person x={360} y={680} body="#E0567A" skin={C.skin[2]} hairStyle="long" expr="think" face={-1} glasses />
          <Person x={520} y={680} body="#2FAF7A" skin={C.skin[3]} hairStyle="curly" expr="surprise" armL={150} armR={150} />
          <Person x={680} y={680} body="#F0A030" skin={C.skin[1]} hairStyle="bun" expr="sad" face={1} />
          <Person x={840} y={680} body="#7A5BD8" skin={C.skin[4]} hairStyle="pony" expr="talk" mouth={0.8} />
        </>
      }
    >
      <Term x={640} y={500} he="מושגים מופשטים" en="Abstract concepts" />
      <T x={1000} y={560} size={26}>{"מ-178 ms אחרי הופעת המילה."}</T>
      <Note kind="schematic" />
    </Stage>
  );
};
