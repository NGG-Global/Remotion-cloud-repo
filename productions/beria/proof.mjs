// node proof.mjs [ids,comma] : three proof frames per scene, one shared bundle and browser
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, getCompositions } from "@remotion/renderer"; import path from "path";
const root = path.resolve(import.meta.dirname, "../.."); const P = path.join(root, "productions/beria");
const only = process.argv[2]?.split(","); const at = (process.argv[3] || "0.2,0.55,0.9").split(",").map(Number);
const url = await bundle({ entryPoint: path.join(root, "src/beria/index.ts"), publicDir: path.join(P, "assets/stills"), outDir: "/tmp/claude-0/s/955919746829/scratchpad/bundle" });
const b = await openBrowser("chrome", { browserExecutable: process.env.CHROME });
const cs = (await getCompositions(url, { puppeteerInstance: b })).filter((c) => !only || only.includes(c.id));
const jobs = cs.flatMap((c) => at.map((k, i) => [c, k, i]));
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [c, k, i] = jobs.shift(); await renderStill({ composition: c, serveUrl: url, output: path.join(P, `cache/proof/${c.id}_${i}.jpg`), imageFormat: "jpeg", jpegQuality: 80, scale: 0.5, frame: Math.floor((c.durationInFrames - 1) * k), puppeteerInstance: b }); } }));
await b.close({ silent: true }); process.exit(0);
