/**
 * Renders a Motion Canvas project to a clip the Remotion compositions can play.
 *
 * Usage (from the repo root):
 *   npm run mc:render -- <project> [--mp4] [--out <file>]
 *
 * Example:
 *   npm run mc:render -- timeline-1888
 *   -> public/motion-canvas/timeline-1888.webm (VP9 with alpha)
 *
 * How it works: Motion Canvas renders in a browser, from its editor page.
 * Opening the editor with `?render` starts a render with the settings saved in
 * the project's .meta file (frame rate, size, PNG image sequence). This script
 * starts the Vite dev server in-process, opens that URL in the Chrome Headless
 * Shell Remotion already downloads for its own renders, and waits for the
 * `remotion-bridge` plugin (src/lib/bridge.ts) to report the result over
 * Vite's HMR channel. The PNG frames are then encoded with Remotion's ffmpeg:
 *
 *   default  WebM, VP9 with alpha: transparent areas stay transparent, so the
 *            clip can sit over footage. Play it with <TransparentVideo>
 *            (src/media/AlphaVideo.tsx).
 *   --mp4    H.264, opaque, for a project that paints its own background.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { ffmpeg } from "../tools/ml/ffmpeg.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PROJECTS = path.join(HERE, "src/projects");

const args = process.argv.slice(2);
const name = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out");
const mp4 = args.includes("--mp4");
const outArg = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;
const available = fs
  .readdirSync(PROJECTS)
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.slice(0, -3));
if (!name || !available.includes(name)) {
  console.error(`Usage: npm run mc:render -- <project> [--mp4] [--out file]\nProjects: ${available.join(", ")}`);
  process.exit(1);
}
const out = path.resolve(ROOT, outArg ?? `public/motion-canvas/${name}.${mp4 ? "mp4" : "webm"}`);

const metaPath = path.join(PROJECTS, `${name}.meta`);
const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};
const fps = meta.rendering?.fps ?? 60;
if (meta.rendering?.exporter?.name && meta.rendering.exporter.name !== "@motion-canvas/core/image-sequence") {
  console.error(`${name}.meta must use the image-sequence exporter; render.mjs encodes the frames itself.`);
  process.exit(1);
}

// Remotion's browser, so there is no second browser download to manage.
const requireFromRoot = createRequire(path.join(ROOT, "package.json"));
const { ensureBrowser } = requireFromRoot("@remotion/renderer");
const browserStatus = await ensureBrowser();
if (!("path" in browserStatus)) {
  console.error(`No browser available (${browserStatus.type}). Run: npx remotion browser ensure`);
  process.exit(1);
}

// MC_DEBUG=1 keeps the frames and browser profile and logs Vite's requests.
const DEBUG = Boolean(process.env.MC_DEBUG);
const work = fs.mkdtempSync(path.join(os.tmpdir(), "mc-render-"));
const framesDir = path.join(work, "frames");
process.env.MC_OUTPUT = framesDir;

// Motion Canvas's Vite plugin resolves its project glob and output folder
// against the working directory, not the config file.
process.chdir(HERE);
const server = await createServer({
  root: HERE,
  configFile: path.join(HERE, "vite.config.ts"),
  logLevel: DEBUG ? "info" : "warn",
  clearScreen: false,
  server: { host: "127.0.0.1", port: 9100, strictPort: false, open: false },
});
await server.listen();
const base = server.resolvedUrls?.local[0];
const url = new URL(`src/projects/${name}?render`, base).href;

let browser = null;
const cleanup = async () => {
  browser?.kill("SIGKILL");
  await server.close();
  if (DEBUG) {
    console.log(`MC_DEBUG: kept ${work}`);
  } else {
    fs.rmSync(work, { recursive: true, force: true });
  }
};

const result = await new Promise((resolve) => {
  let ready = false;
  const startTimer = setTimeout(() => {
    if (!ready) {
      resolve({ ok: false, reason: "The project did not start rendering within 120 s (see errors above)." });
    }
  }, 120_000);
  const ws = server.ws;
  ws.on("remotion-bridge:ready", () => {
    ready = true;
    clearTimeout(startTimer);
    console.log("Rendering...");
  });
  ws.on("remotion-bridge:frame", ({ frame }) => process.stdout.write(`\r  frame ${frame}`));
  ws.on("remotion-bridge:log", ({ level, message, stack }) => {
    // The bridge's own use of an experimental hook is expected; see bridge.ts.
    if (message.includes("experimental editor hooks")) {
      return;
    }
    if (level === "error" || level === "warn") {
      console.error(`\n[motion-canvas ${level}] ${message}${stack ? `\n${stack}` : ""}`);
    }
  });
  ws.on("remotion-bridge:finished", ({ result: code }) => {
    clearTimeout(startTimer);
    resolve(code === 0 ? { ok: true } : { ok: false, reason: code === 2 ? "Render aborted." : "Render failed (see errors above)." });
  });

  console.log(`Opening ${url}`);
  browser = spawn(
    browserStatus.path,
    [
      "--headless",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--mute-audio",
      "--hide-scrollbars",
      `--user-data-dir=${path.join(work, "profile")}`,
      url,
    ],
    { stdio: "ignore" },
  );
  browser.on("exit", (code) => {
    if (code !== null && code !== 0) {
      resolve({ ok: false, reason: `The browser exited with code ${code}.` });
    }
  });
});

if (!result.ok) {
  console.error(`\n${result.reason}`);
  await cleanup();
  process.exit(1);
}

// The image-sequence exporter writes <output>/<project name>/000000.png...
const pngs = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(p);
    } else if (/^\d{6}\.png$/.test(entry.name)) {
      pngs.push(p);
    }
  }
};
walk(framesDir);
pngs.sort();
if (!pngs.length) {
  console.error("\nThe render finished but wrote no frames.");
  await cleanup();
  process.exit(1);
}
const seqDir = path.dirname(pngs[0]);
console.log(`\n  ${pngs.length} frames at ${fps} fps (${(pngs.length / fps).toFixed(2)} s)`);

fs.mkdirSync(path.dirname(out), { recursive: true });
console.log(`Encoding ${path.relative(ROOT, out)}...`);
const input = ["-framerate", String(fps), "-start_number", "0", "-i", path.join(seqDir, "%06d.png")];
if (mp4) {
  ffmpeg([...input, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-movflags", "+faststart", out, "-y"]);
} else {
  ffmpeg([
    ...input,
    "-c:v",
    "libvpx-vp9",
    "-pix_fmt",
    "yuva420p",
    "-crf",
    "20",
    "-b:v",
    "0",
    "-auto-alt-ref",
    "0",
    "-row-mt",
    "1",
    out,
    "-y",
  ]);
}
await cleanup();
console.log(`Wrote ${path.relative(ROOT, out)}`);
