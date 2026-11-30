import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { A, AnalysisProvider, B, DURATION_S, ShotDef, Shots } from "./engine";
import * as I from "./shots/act1";
import * as II from "./shots/act2";
import * as III from "./shots/act3";
import * as IV from "./shots/act4";
import * as V from "./shots/act5";
import * as VI from "./shots/act6";

/**
 * White Night — behind the scenes of an SCP episode.
 *
 * Cut to the two-part Hebrew narration (public/bts/narration-master.wav, built
 * by tools/bts-prepare.py). Shot times are narration times: `A()` for part 1,
 * `B()` for part 2. Cuts sit in the pauses of the voice.
 */
export const SHOTS: ShotDef[] = [
  // the briefing, and the stop
  { id: "open", at: 0, C: I.Open },
  { id: "reveal", at: A(10.4), C: I.Reveal },
  { id: "document", at: A(27.0), C: I.Document },
  { id: "pipeline-intro", at: A(33.2), C: I.PipelineIntro },
  { id: "clearance", at: A(42.8), C: I.Clearance },
  // the document
  { id: "wiki-home", at: A(54.3), C: II.WikiHome },
  { id: "art", at: A(65.25), C: II.ArtSpotlight },
  { id: "doc-096", at: A(70.9), C: II.Doc096 },
  { id: "read-aloud", at: A(105.5), C: II.ReadAloud },
  { id: "translate", at: A(116.3), C: II.Translate },
  { id: "who", at: A(126.95), C: II.Who },
  { id: "seated", at: A(135.9), C: II.Seated },
  { id: "example", at: A(149.9), C: II.Example },
  { id: "presence", at: A(177.9), C: II.Presence },
  { id: "interview", at: A(185.3), C: II.Interview },
  { id: "experience", at: A(199.4), C: II.Experience, dissolve: 0.6 },
  // recording
  { id: "studio", at: A(207.3), C: III.Studio },
  { id: "two-voices", at: A(247.4), C: III.TwoVoices },
  { id: "takes", at: A(254.9), C: III.Takes },
  { id: "cleanup", at: A(275.8), C: III.Cleanup },
  { id: "crowd", at: A(287.1), C: III.Crowd },
  // voice design
  { id: "vc-intro", at: B(7.3), C: IV.VCIntro },
  { id: "tts-vs-vc", at: B(19.2), C: IV.TTSvsVC },
  { id: "acting", at: B(25.6), C: IV.Acting },
  { id: "vc-diagram", at: B(35.6), C: IV.VCDiagram },
  { id: "demo", at: B(54.8), C: IV.Demo },
  { id: "cast", at: B(74.8), C: IV.Cast },
  { id: "act-it", at: B(90.35), C: IV.ActIt },
  { id: "imperfect", at: B(114.1), C: IV.Imperfect },
  { id: "seats", at: B(129.95), C: IV.Seats, dissolve: 0.5 },
  // sound design
  { id: "underground", at: B(138.3), C: V.Underground },
  { id: "devices", at: B(154.8), C: V.Devices },
  { id: "radio", at: B(177.2), C: V.RadioDemo },
  { id: "place", at: B(193.35), C: V.Place },
  { id: "rooms", at: B(205.4), C: V.Rooms },
  { id: "silence", at: B(218.1), C: V.Silence },
  { id: "lost-contact", at: B(224.8), C: V.LostContact },
  { id: "archive", at: B(245.5), C: V.Archive },
  // the edit
  { id: "edit", at: B(255.8), C: VI.Edit },
  { id: "visual", at: B(285.0), C: VI.Visual },
  { id: "mix", at: B(315.8), C: VI.Mix },
  { id: "pace", at: B(329.7), C: VI.Pace },
  { id: "made", at: B(342.45), C: VI.Made },
  // what we did, and the result
  { id: "recap", at: B(353.4), C: VI.Recap },
  { id: "result", at: B(375.3), C: VI.Result },
  { id: "community", at: B(407.5), C: VI.Community },
  { id: "timeline-end", at: B(421.8), C: VI.TimelineEnd },
  { id: "end", at: B(439.9), C: VI.End },
];

export const WhiteNightBTS: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AnalysisProvider>
      <Shots shots={SHOTS} end={DURATION_S} />
    </AnalysisProvider>
    <Audio src={staticFile("bts/narration-master.wav")} />
  </AbsoluteFill>
);

export { B };
