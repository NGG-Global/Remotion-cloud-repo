import motionCanvasPlugin from "@motion-canvas/vite-plugin";
import { defineConfig } from "vite";

// The plugin is published as CommonJS (`exports.default = ...`). Imported from
// an ES module config, the default export arrives wrapped one level deeper.
const motionCanvas =
  (motionCanvasPlugin as unknown as { default?: typeof motionCanvasPlugin })
    .default ?? motionCanvasPlugin;

/**
 * Every file in src/projects/ is a Motion Canvas project. `npm run dev` opens
 * the editor on all of them; `npm run mc:render -- <name>` (from the repo
 * root) renders one to public/motion-canvas/<name>.webm for Remotion.
 *
 * MC_OUTPUT is set by render.mjs so each render writes its frames to a fresh
 * temporary folder; the editor's own renders go to ./output.
 */
export default defineConfig({
  plugins: [
    motionCanvas({
      project: ["./src/projects/*.ts"],
      output: process.env.MC_OUTPUT ?? "./output",
    }),
  ],
  server: {
    // The scenes load the repo's self-hosted fonts from ../public/fonts.
    fs: { allow: [".."] },
  },
  // Pre-bundled at startup. Otherwise Vite discovers them on the first page
  // load and reloads the page halfway through, which aborts a headless render.
  optimizeDeps: {
    include: [
      "@motion-canvas/ui",
      "@motion-canvas/core",
      "@motion-canvas/2d",
      "@motion-canvas/2d/lib/jsx-dev-runtime",
    ],
  },
});
