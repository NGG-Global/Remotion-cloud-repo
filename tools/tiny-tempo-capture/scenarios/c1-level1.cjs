// Title screen -> map -> level 1, every tap on the beat (tiny human jitter, all inside Perfect).
const { seed } = require("./common.cjs");
module.exports = {
  seed: seed(0),
  audioSeconds: 150,
  policy: `(info) => [((info.n * 37) % 7 - 3) * 3]`,
  async run(h) {
    await h.waitFor((s) => s.scenes.includes("menu"), 30000);
    await h.free(1500);
    await h.click(560, 760); // a knock on the empty bench: unlocks audio and starts the title theme
    await h.free(5000);
    let mapAt = null,
      clickedPlay = false,
      clickedDisc = false,
      summaryAt = null;
    await h.capture(120, {
      onFrame: async (f, s, hh) => {
        if (!clickedPlay && f === 75) {
          clickedPlay = true;
          await hh.click(360, 1129);
        }
        if (s.scenes.includes("map") && mapAt === null) mapAt = f;
        if (mapAt !== null && !clickedDisc && f === mapAt + 50) {
          clickedDisc = true;
          await hh.click(602, 1145);
        }
        if (s.summary && summaryAt === null) summaryAt = f;
      },
      stopAfter: (s, f) => summaryAt !== null && f > summaryAt + 180,
    });
  },
};
