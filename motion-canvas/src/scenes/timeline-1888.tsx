import { Circle, Line, Node, Txt, makeScene2D } from "@motion-canvas/2d";
import {
  clamp,
  createSignal,
  easeInOutSine,
  easeOutBack,
  waitFor,
} from "@motion-canvas/core";

const TEXT = "#f7f3ec";
const MUTED = "#a79e92";
const ACCENT = "#d97757";
const SHADOW = { shadowColor: "rgba(0,0,0,0.65)", shadowBlur: 18 };

/**
 * Day of year in 1888 (a leap year), so the spacing on screen is the real
 * spacing between the dates. The canonical five murders fell on four dates;
 * two were on the night of 30 September.
 */
const EVENTS = [
  { day: 244, date: "31 Aug", place: "Buck's Row" },
  { day: 252, date: "8 Sep", place: "Hanbury Street" },
  { day: 274, date: "30 Sep", place: "Berner Street · Mitre Square" },
  { day: 314, date: "9 Nov", place: "Miller's Court" },
];

const DAY0 = 238;
const DAY1 = 320;
const X0 = -800;
const X1 = 800;
const xOf = (day: number) => X0 + ((day - DAY0) / (DAY1 - DAY0)) * (X1 - X0);
/** Where along the line (0-1) a day falls: the moment the line reaches it. */
const at = (day: number) => (day - DAY0) / (DAY1 - DAY0);

export default makeScene2D(function* (view) {
  const progress = createSignal(0);
  /** 0 to 1 over `span` of line travel after the line passes `start`. */
  const after =
    (start: number, span = 0.04) =>
    () =>
      clamp(0, 1, (progress() - start) / span);

  view.add(
    <Node y={40}>
      <Txt
        text="1888"
        x={X0}
        y={-170}
        offsetX={-1}
        fontFamily="Inter"
        fontWeight={300}
        fontSize={72}
        fill={TEXT}
        opacity={after(0, 0.08)}
        {...SHADOW}
      />
      <Line
        points={[
          [X0, 0],
          [X1, 0],
        ]}
        stroke={TEXT}
        lineWidth={3}
        lineCap="round"
        end={progress}
        {...SHADOW}
      />
      {EVENTS.map((e, i) => {
        const x = xOf(e.day);
        const appear = after(at(e.day));
        // Places alternate between two rows so close dates do not collide.
        const low = i % 2 === 1;
        const placeY = low ? 132 : 70;
        return (
          <Node x={x}>
            <Circle
              size={() => 26 * easeOutBack(appear())}
              fill={ACCENT}
              {...SHADOW}
            />
            <Txt
              text={e.date}
              y={() => -62 + 10 * (1 - appear())}
              fontFamily="Inter"
              fontWeight={600}
              fontSize={40}
              fill={TEXT}
              opacity={appear}
              {...SHADOW}
            />
            {low ? (
              <Line
                points={[
                  [0, 18],
                  [0, placeY - 24],
                ]}
                stroke={MUTED}
                lineWidth={2}
                end={appear}
              />
            ) : null}
            <Txt
              text={e.place}
              y={() => placeY + 10 * (1 - appear())}
              fontFamily="Inter"
              fontWeight={400}
              fontSize={30}
              fill={MUTED}
              opacity={appear}
              {...SHADOW}
            />
          </Node>
        );
      })}
      {EVENTS.slice(1).map((e, i) => {
        const prev = EVENTS[i];
        return (
          <Txt
            text={`${e.day - prev.day} days`}
            x={(xOf(prev.day) + xOf(e.day)) / 2}
            y={-24}
            fontFamily="Inter"
            fontWeight={400}
            fontSize={24}
            fill={MUTED}
            opacity={after(at(e.day), 0.06)}
            {...SHADOW}
          />
        );
      })}
    </Node>,
  );

  yield* progress(1, 3.4, easeInOutSine);
  yield* waitFor(1.4);
});
