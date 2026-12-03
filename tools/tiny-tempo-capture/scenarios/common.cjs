const TEACH = {
  seen: true,
  replayTip: true,
  offbeat: true,
  lastOffbeat: true,
  longPhrase: true,
  triplet: true,
  sixteenth: true,
  scrapbook: true,
  hintScrapbook: true,
  hintSettings: true,
  hintEndless: true,
  hintReminder: true,
  puckObjectives: true,
  puckEndless: true,
  puckStore: true,
};
function save(cleared, accuracy = () => 96) {
  const best = {};
  for (let l = 1; l <= cleared; l++) best[l] = accuracy(l);
  return { version: 1, unlocked: cleared + 1, best };
}
function seed(cleared, extra = {}) {
  return {
    "small-acts.progress.v1": save(cleared),
    "small-acts.teach.v1": TEACH,
    "small-acts.tutorial.v1": "complete",
    ...extra,
  };
}
module.exports = { TEACH, save, seed };
