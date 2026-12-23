// node anim.mjs [ids] : render animated scenes to scenes/anim/<id>.mp4, skipping those already done
import { bundle } from "@remotion/bundler"; import { renderMedia, getCompositions } from "@remotion/renderer"; import path from "path"; import fs from "fs";
const root = path.resolve(import.meta.dirname, "../.."), P = path.join(root, "productions/beria"), out = path.join(P, "scenes/anim"); fs.mkdirSync(out, { recursive: true });
const only = process.argv[2]?.split(","), browserExecutable = process.env.CHROME;
const url = await bundle({ entryPoint: path.join(root, "src/beria/index.ts"), publicDir: path.join(P, "assets/stills"), outDir: "/tmp/claude-0/s/955919746829/scratchpad/bundle-render" });
for (const c of await getCompositions(url, { browserExecutable })) {
  const f = path.join(out, `${c.id}.mp4`); if (only ? !only.includes(c.id) : fs.existsSync(f)) continue;
  const t = Date.now(); await renderMedia({ composition: c, serveUrl: url, codec: "h264", crf: 14, x264Preset: "fast", jpegQuality: 95, muted: true, concurrency: 4, outputLocation: f + ".tmp.mp4", browserExecutable });
  fs.renameSync(f + ".tmp.mp4", f); console.log("ok", c.id, c.durationInFrames, ((Date.now() - t) / 1000).toFixed(0) + "s");
}
console.log("ANIM DONE"); process.exit(0);
