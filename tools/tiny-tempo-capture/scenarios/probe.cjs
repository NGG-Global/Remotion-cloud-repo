const { seed } = require("./common.cjs");
module.exports = {
  seed: seed(0),
  async run(h) {
    await h.waitFor((s) => s.scenes.includes("menu"), 30000);
    await h.free(2500);
    await h.shot("menu");
    await h.click(360, 1129);
    await h.free(6000);
    await h.shot("map1");
    await h.free(4000);
    await h.shot("after-play");
  },
};
