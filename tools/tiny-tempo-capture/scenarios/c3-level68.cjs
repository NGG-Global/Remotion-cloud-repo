// Map scroll into Swamp, then level 68 (DJ scratch, up to 148 BPM): a clean start, a
// sloppy sixteenth task, recovery, then it falls apart; fail, and Try again.
const { seed } = require("./common.cjs");
module.exports = {
  seed: seed(67),
  audioSeconds: 220,
  policy: `(info) => {
    const t = info.task, i = info.index;
    const j = ((info.n * 37) % 7 - 3) * 3;
    const pick = (list) => { const o = list[i % list.length]; return o === null ? [] : [o]; };
    if (t === 1) return pick([92, -104, null, 112, -88, 150, 84, -98]);
    if (t === 5) return pick([18, 96, -150, null, 118, null, -92, null, 140, null]);
    if (t === 6 || t === 7) return pick([170, null, null, -160, null, 150, null, null, null, null]);
    return [j];
  }`,
  async run(h) {
    await h.waitFor((s) => s.scenes.includes("menu"), 30000);
    await h.free(1500);
    await h.click(560, 760);
    await h.free(2000);
    await h.click(360, 1129);
    await h.waitFor((s) => s.scenes.includes("map"), 30000);
    await h.free(3000);
    // Scroll the road back toward Garden before filming the climb up to the frontier.
    for (let k = 0; k < 4; k++) {
      await h.page.mouse.move(360, 300);
      await h.page.mouse.down();
      for (let y = 300; y <= 1100; y += 40) {
        await h.page.mouse.move(360, y);
        await h.page.waitForTimeout(16);
      }
      await h.page.mouse.up();
      await h.free(600);
    }
    await h.free(1500);
    let summaryAt = null,
      retried = false,
      dragging = false;
    await h.capture(200, {
      onFrame: async (f, s, hh) => {
        // Three slow climbs up the road.
        for (const start of [10, 60, 110]) {
          if (f === start) {
            await hh.page.mouse.move(360, 1100);
            await hh.page.mouse.down();
            dragging = true;
          }
          if (dragging && f > start && f <= start + 36)
            await hh.page.mouse.move(360, 1100 - (f - start) * 22);
          if (f === start + 37) {
            await hh.page.mouse.up();
            dragging = false;
          }
        }
        if (f === 190) await hh.click(602, 1145);
        if (s.summary && summaryAt === null) summaryAt = f;
        if (summaryAt !== null && !retried && f === summaryAt + 170) {
          retried = true;
          const r = await hh.page.evaluate(() => {
            const p = window.__PHASER_GAME__.scene.getScene("play");
            const a = p.actionRect;
            return {
              x: a.centerX,
              y: a.centerY,
              w: a.width,
              label: p.actionCaption,
            };
          });
          console.log("action button", JSON.stringify(r));
          await hh.click(r.x / 1.5, r.y / 1.5);
        }
      },
      stopAfter: (s, f) => retried && f > summaryAt + 170 + 270,
    });
  },
};
