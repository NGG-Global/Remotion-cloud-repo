// In-page tap planner. For every target in the running plan it asks
// window.__tapPolicy(info) for tap offsets in ms (empty = let it go by), and
// returns the taps that fall inside the frame being stepped.
(() => {
  const decided = new Map(); // key -> array of absolute V ms
  const planOrdinal = new Map(); // scene:planKey -> ordinal
  let globalIndex = 0;
  window.__planInfo = [];
  window.__plan = (from, to) => {
    const game = window.__PHASER_GAME__;
    const vt = window.__vt;
    if (!game || !vt.hasCtx || typeof window.__tapPolicy !== "function")
      return [];
    const out = [];
    for (const key of ["play", "endless", "daily"]) {
      const scene = game.scene.getScene(key);
      if (!scene || !scene.sys.isActive()) continue;
      const ctl = scene.controller;
      const plan = ctl && ctl.plan;
      if (!plan || ctl.phase === "paused") continue;
      const planKey = `${key}:${plan.id}:${plan.start.toFixed(4)}`;
      if (!planOrdinal.has(planKey)) {
        planOrdinal.set(planKey, planOrdinal.size);
        window.__planInfo.push({
          key,
          planKey,
          ordinal: planOrdinal.size - 1,
          bpm: plan.bpm,
          start: plan.start,
          demo: plan.demo,
          response: plan.response,
          end: plan.end,
          targets: plan.targets.slice(),
          level: scene.spec ? scene.spec.level : null,
        });
      }
      const ordinal = planOrdinal.get(planKey);
      plan.targets.forEach((target, index) => {
        const id = `${planKey}#${index}`;
        if (!decided.has(id)) {
          const info = {
            scene: key,
            level: scene.spec ? scene.spec.level : null,
            task: ordinal,
            index,
            count: plan.targets.length,
            bpm: plan.bpm,
            n: globalIndex++,
            target,
          };
          const offsets = window.__tapPolicy(info) || [];
          decided.set(
            id,
            offsets.map((ms) => vt.ctxV0 + target * 1000 + ms),
          );
        }
        for (const at of decided.get(id))
          if (at > from && at <= to) out.push({ at, note: id });
      });
    }
    return out;
  };
})();
