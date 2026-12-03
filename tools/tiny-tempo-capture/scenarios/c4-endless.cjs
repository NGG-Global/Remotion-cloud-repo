// Endless Mode from the title screen: four acts on the beat, then three rough ones
// cost the three Groove Lives, and the run's plaque.
const { seed } = require("./common.cjs");
module.exports = {
  seed: seed(100),
  audioSeconds: 220,
  policy: `(info) => {
    const t = info.task, i = info.index;
    const j = ((info.n * 37) % 7 - 3) * 3;
    if (t < 4) return [j];
    const rough = [150, null, -140, null, null, 120, null, -160, null, null];
    const o = rough[(i + t) % rough.length];
    return o === null ? [] : [o];
  }`,
  async run(h) {
    await h.waitFor((s) => s.scenes.includes("menu"), 30000);
    await h.free(1500);
    await h.click(560, 760);
    await h.free(2000);
    await h.click(527, 1007);
    await h.free(2500);
    let overAt = null;
    await h.capture(180, {
      onFrame: async (f, s, hh) => {
        if (f === 15) await hh.click(360, 791);
        if (overAt === null && f > 60) {
          const shown = await hh.page.evaluate(() => {
            const e = window.__PHASER_GAME__.scene.getScene("endless");
            return !!(e && e.sys.isActive() && e.plaqueShown);
          });
          if (shown) {
            overAt = f;
            console.log("plaque at", f);
          }
        }
      },
      stopAfter: (s, f) => overAt !== null && f > overAt + 240,
    });
  },
};
