import React from "react";
import { AbsoluteFill } from "remotion";
import { A, Cam, camAt, EASE_OUT, FULL, ramp, useAnalysis, useT } from "../engine";
import { Browser, Premiere, PR, R096, SCP_096 } from "../kit/Apps";
import { Pipeline } from "../kit/Graphics";
import { Grain, StageBg, Vignette } from "../kit/Look";
import { Room, SPOT } from "../kit/Room";
import { episodeClips } from "./episode";

/* The briefing, as the audience would get it. */

const OPEN_KEYS = [
  { t: 0, x: 836, y: 470, w: 1672 },
  { t: A(10.4), x: 826, y: 372, w: 1180 },
];

export const Open: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Room view={camAt(T, OPEN_KEYS, EASE_OUT)} T={T} state={{ flicker: 0.7, grade: 0.7 }} />
      <Vignette strength={0.5} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/**
 * "Wait — let's stop here." The picture freezes, drains, and turns out to be
 * the program monitor of an edit; then the edit is taken apart layer by layer
 * as the narration lists what is not there yet.
 */
export const Reveal: React.FC = () => {
  const T = useT();
  const d = useAnalysis();
  const frozen = A(10.4);
  const drain = ramp(T, A(10.45), A(11.1));
  const pull = camAt(T, [
    { t: A(11.35), x: PR.monitor.x + PR.monitor.w / 2, y: PR.monitor.y + PR.monitor.h / 2, w: PR.monitor.w },
    { t: A(13.4), x: 960, y: 540, w: 1920 },
    { t: A(22.4), x: 960, y: 540, w: 1920 },
    { t: A(27.25), x: 1400, y: 360, w: 1180 },
  ]);
  const gone = {
    narration: ramp(T, A(17.1), A(17.7)),
    music: ramp(T, A(19.6), A(20.2)),
    dialogue: ramp(T, A(20.5), A(21.1)),
    graphics: ramp(T, A(21.4), A(22.0)),
    videos: ramp(T, A(22.0), A(22.6)),
    images: ramp(T, A(23.4), A(24.4)),
  };
  const clips = episodeClips(d, (layer) => 1 - gone[layer]);
  const roomView = camAt(frozen, OPEN_KEYS, EASE_OUT);
  const program = (
    <div style={{ width: 1920, height: 1080, transform: `scale(${PR.monitor.w / 1920})`, transformOrigin: "0 0", opacity: 1 - gone.images }}>
      <Room view={roomView} T={frozen} state={{ flicker: 0, grade: 0.7, mono: 0.75 * drain }} />
    </div>
  );
  const inMonitor = T >= A(11.35);
  return (
    <AbsoluteFill>
      {inMonitor ? (
        <Premiere view={pull} clips={clips} playhead={frozen} program={program} />
      ) : (
        <>
          <Room view={roomView} T={frozen} state={{ flicker: 0, grade: 0.7, mono: 0.75 * drain }} />
          <Vignette strength={0.5} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* "All we have is a document. English text on a white page, on a website." */

export const Document: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(27.25), x: 1000, y: 318, w: 620 },
    { t: A(29.6), x: 1030, y: 330, w: 760 },
    { t: A(32.4), x: 960, y: 540, w: 1920 },
  ]);
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={view}>
        <Browser src={SCP_096.src} pageW={SCP_096.w} pageH={SCP_096.h} x={260} y={60} w={1400} h={960} scroll={0} />
      </Cam>
    </AbsoluteFill>
  );
};

/* Five questions, laid out as the production they describe. */

export const PipelineIntro: React.FC = () => {
  const T = useT();
  const lit = [
    ramp(T, A(33.6), A(34.2)),
    ramp(T, A(34.8), A(35.4)),
    ramp(T, A(38.4), A(39.0)),
    ramp(T, A(36.1), A(36.7)),
    ramp(T, A(39.6), A(40.2)),
    ramp(T, A(40.8), A(41.4)),
  ];
  const link = [0, 1, 2, 3, 4].map((i) => ramp(T, A(34.4) + i * 1.5, A(35.4) + i * 1.5));
  const appear = ramp(T, A(33.4), A(34.0));
  return (
    <AbsoluteFill>
      <StageBg />
      <Cam view={camAt(T, [{ t: A(33.4), x: 960, y: 540, w: 2050 }, { t: A(42.9), x: 960, y: 540, w: 1900 }])}>
        <Pipeline lit={lit} link={link} appear={appear} />
      </Cam>
    </AbsoluteFill>
  );
};

/* "…and for once, you don't need clearance to watch it." */

export const Clearance: React.FC = () => {
  const T = useT();
  const view = camAt(T, [
    { t: A(42.9), x: 760, y: 440, w: 1520 },
    { t: A(49.8), x: 360, y: 340, w: 960 },
    { t: A(54.5), x: 250, y: 340, w: 760 },
  ]);
  return (
    <AbsoluteFill>
      <Room view={view} T={T} state={{ flicker: 0.5, grade: 0.7, green: ramp(T, A(51.9), A(52.15)) }} />
      <Vignette strength={0.55} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

export { FULL, R096, SPOT };
