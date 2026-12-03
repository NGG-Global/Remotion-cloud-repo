// Level 10, the Grass finale, every tap on the beat: flawless tasks, groove, mastery.
const { seed } = require("./common.cjs");
module.exports = {
  seed: seed(9),
  audioSeconds: 150,
  policy: `(info) => [((info.n * 37) % 7 - 3) * 3]`,
  async run(h) {
    await h.waitFor((s) => s.scenes.includes("menu"), 30000);
    await h.free(1500);
    await h.click(560, 760);
    await h.free(2000);
    await h.click(360, 1129);
    await h.waitFor((s) => s.scenes.includes("map"), 30000);
    await h.free(3000);
    let summaryAt = null;
    await h.capture(150, {
      onFrame: async (f, s, hh) => {
        if (f === 20) await hh.click(602, 1145);
        if (s.summary && summaryAt === null) summaryAt = f;
      },
      stopAfter: (s, f) => summaryAt !== null && f > summaryAt + 300,
    });
  },
};
