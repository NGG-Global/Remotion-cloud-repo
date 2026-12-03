// Drives the real game on a virtual clock and records frames + game audio.
// Usage: node driver.cjs <scenario.cjs> <outDir> [--probe]
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const scenario = require(path.resolve(process.argv[2]));
const outDir = path.resolve(process.argv[3]);
const probe = process.argv.includes("--probe");
fs.mkdirSync(outDir, { recursive: true });
const FPS = 30;

(async () => {
  const browser = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 720, height: 1280 },
    deviceScaleFactor: 1.5,
  });
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(`[page ${m.type()}]`, m.text().slice(0, 240));
  });
  page.on("pageerror", (e) =>
    console.log("[pageerror]", e.message.slice(0, 300)),
  );

  await page.addInitScript(
    ({ seed, seconds }) => {
      window.__AUDIO_SECONDS = seconds;
      if (!sessionStorage.getItem("__seeded")) {
        localStorage.clear();
        for (const [k, v] of Object.entries(seed))
          localStorage.setItem(
            k,
            typeof v === "string" ? v : JSON.stringify(v),
          );
        sessionStorage.setItem("__seeded", "1");
      }
    },
    { seed: scenario.seed || {}, seconds: scenario.audioSeconds || 240 },
  );
  await page.addInitScript({
    path: path.join(__dirname, "browser", "shim.js"),
  });
  await page.addInitScript({
    path: path.join(__dirname, "browser", "planner.js"),
  });
  if (scenario.policy)
    await page.addInitScript(`window.__tapPolicy = ${scenario.policy};`);

  const cdp = await context.newCDPSession(page);
  let ffmpeg = null;
  let frameIndex = 0;
  const frames = [];
  let captureStartV = null;
  let shotIndex = 0;

  const state = () =>
    page.evaluate(() => {
      const game = window.__PHASER_GAME__;
      const scenes = game
        ? game.scene.getScenes(true).map((s) => s.sys.settings.key)
        : [];
      const play = game?.scene.getScene("play");
      const endless = game?.scene.getScene("endless");
      const ctl =
        (scenes.includes("play") && play?.controller) ||
        (scenes.includes("endless") && endless?.controller) ||
        null;
      return {
        V: window.__vt.V,
        ctx: window.__vt.hasCtx ? window.__vt.ctxNow() : null,
        scenes,
        level: scenes.includes("play") ? (play?.spec?.level ?? null) : null,
        phase: ctl?.phase ?? null,
        planId: ctl?.plan?.id ?? null,
        bpm: ctl?.plan?.bpm ?? null,
        summary: scenes.includes("play") ? !!play?.summaryShown : null,
      };
    });

  const helpers = {
    page,
    state,
    async free(ms) {
      await page.evaluate(() => window.__vt.setFree(true));
      await page.waitForTimeout(ms);
    },
    async shot(name) {
      const file = path.join(
        outDir,
        `${String(++shotIndex).padStart(2, "0")}-${name}.png`,
      );
      await page.evaluate(() => window.__vt.setFree(false));
      await page.screenshot({ path: file });
      console.log("shot", file, JSON.stringify(await state()));
    },
    async click(x, y) {
      await page.mouse.click(x, y);
    },
    async waitFor(pred, timeoutMs = 30000) {
      const start = Date.now();
      await page.evaluate(() => window.__vt.setFree(true));
      while (Date.now() - start < timeoutMs) {
        const s = await state();
        if (pred(s)) return s;
        await page.waitForTimeout(100);
      }
      throw new Error("waitFor timed out: " + JSON.stringify(await state()));
    },
    // Step the virtual clock frame by frame, capturing each one.
    async capture(seconds, opts = {}) {
      await page.evaluate(() => window.__vt.setFree(false));
      if (!ffmpeg && !probe) {
        ffmpeg = spawn(
          "ffmpeg",
          [
            "-v",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            String(FPS),
            "-c:v",
            "mjpeg",
            "-i",
            "-",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "12",
            "-pix_fmt",
            "yuv420p",
            path.join(outDir, "video.mp4"),
          ],
          { stdio: ["pipe", "inherit", "inherit"] },
        );
      }
      const total = Math.round(seconds * FPS);
      for (let k = 0; k < total; k++) {
        const V = await page.evaluate(
          (dt) => window.__vt.frame(dt),
          1000 / FPS,
        );
        if (captureStartV === null) captureStartV = V;
        const s = await state();
        frames.push({ f: frameIndex, t: +(frameIndex / FPS).toFixed(4), ...s });
        if (!probe) {
          const { data } = await cdp.send("Page.captureScreenshot", {
            format: "jpeg",
            quality: 94,
          });
          const buf = Buffer.from(data, "base64");
          if (!ffmpeg.stdin.write(buf))
            await new Promise((r) => ffmpeg.stdin.once("drain", r));
        } else if (k % (opts.probeEvery || 15) === 0) {
          await page.screenshot({
            path: path.join(
              outDir,
              `p${String(frameIndex).padStart(5, "0")}.jpg`,
            ),
            type: "jpeg",
            quality: 70,
          });
        }
        if (opts.onFrame) await opts.onFrame(frameIndex, s, helpers);
        frameIndex++;
        if (frameIndex % 150 === 0)
          console.log(`frame ${frameIndex}`, JSON.stringify(s));
        if (opts.until && opts.until(s)) break;
        if (opts.stopAfter && opts.stopAfter(s, frameIndex)) break;
      }
    },
  };

  try {
    await page.goto(scenario.url || "http://localhost:5173/");
    await scenario.run(helpers);
  } catch (e) {
    console.log("scenario error", e.message);
  }

  if (ffmpeg) {
    ffmpeg.stdin.end();
    await new Promise((r) => ffmpeg.on("close", r));
  }
  const ctxV0 = await page.evaluate(() => window.__vt.ctxV0);
  const taps = await page.evaluate(() => window.__tapLog || []);
  fs.writeFileSync(
    path.join(outDir, "frames.json"),
    JSON.stringify(
      {
        fps: FPS,
        captureStartV,
        ctxV0,
        audioOffsetSec:
          captureStartV === null ? null : (captureStartV - ctxV0) / 1000,
        taps,
        frames,
      },
      null,
      1,
    ),
  );

  if (!probe && captureStartV !== null && scenario.audio !== false) {
    console.log("rendering audio...");
    const info = await page.evaluate(() => window.__vt.renderAudio());
    const chunks = [];
    const size = 4 * 1024 * 1024;
    for (let off = 0; off < info.bytes; off += size)
      chunks.push(
        Buffer.from(
          await page.evaluate(
            ([o, s]) => window.__vt.pcmChunk(o, s),
            [off, size],
          ),
          "base64",
        ),
      );
    const pcm = Buffer.concat(chunks);
    const header = Buffer.alloc(44);
    header.write("RIFF", 0);
    header.writeUInt32LE(36 + pcm.length, 4);
    header.write("WAVE", 8);
    header.write("fmt ", 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(2, 22);
    header.writeUInt32LE(info.sampleRate, 24);
    header.writeUInt32LE(info.sampleRate * 4, 28);
    header.writeUInt16LE(4, 32);
    header.writeUInt16LE(16, 34);
    header.write("data", 36);
    header.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(
      path.join(outDir, "session.wav"),
      Buffer.concat([header, pcm]),
    );
    console.log("audio written", info);
  }
  await browser.close();
})();
