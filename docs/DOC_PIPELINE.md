# Documentary pipeline: research, timeline, cached renders, assembly, QC

`tools/doc/` turns a narration and an edit decision list into a finished
720p24 film. The heavy lifting is FFmpeg; Remotion is used only for the shots
that need it, such as explanatory graphics and map work. Every stage writes
plain files that can be inspected, and every rendered shot is cached by
content, so revising the edit re-renders only what changed.

```
narration ─► words.json (npm run words, WhisperX)
                │
research ─► commons_search.py ─► candidates.json + contact sheet
                │
                ├─► fetch_asset.py / fetch_url.py ─► assets/raw + ledger.json (provenance)
                │
timeline.json ◄─┘  (written by a per-production builder script)
   │
   ├─► shots.py            stills, video clips, black  ─► cache/segments/p-<hash>.mp4
   ├─► render-graphics.mjs Remotion graphics            ─► cache/segments/g-<hash>.mp4
   │
   └─► assemble.py  frame-checked stream-copy join ─► one final encode (+ grain) ─► mux narration
                      │
                      └─► qc.py  format, frames, black/freeze, audio sync, contact sheets
```

## Production workspace

Keep each film in `productions/<slug>/` with `source-audio/`, `transcripts/`,
`assets/`, `scenes/`, `cache/`, `renders/` and `reports/`. The folder is
git-ignored: narration, scripts, footage and renders must not be committed,
because this repository is public.

## Research and acquisition

- `commons_search.py "<query>" --type bitmap|video --min-width 1280 --out <dir>`
  searches Wikimedia Commons for freely licensed files. It writes
  `candidates.json` (title, size, licence, author, page) and a numbered contact
  sheet for review.
- `fetch_asset.py <candidates.json> <index> <name> --ledger <ledger.json> --dir <raw dir> --use "<why>"`
  downloads one candidate. Stills come from Commons' standard thumbnail widths
  (the largest of 3840/1920/1280/960/500 that is below the original). Commons
  asks automated clients to use these sizes and refuses most requests for
  originals. Video comes from the standard transcodes. The file is verified
  with ffprobe and a ledger entry records source page, author, licence,
  retrieval time, SHA-256 and intended use.
- `fetch_url.py` does the same for a direct URL (NASA and similar), with the
  licence and author given explicitly.

All requests use a generic user agent and back off on rate limits. Sites that
refuse automated access are left alone: no bot-check or paywall workarounds.

## Timeline

A per-production script (kept in the production folder) writes
`scenes/timeline.json`:

```json
{
  "fps": 24,
  "width": 1280,
  "height": 720,
  "assets": "productions/<slug>/assets/raw",
  "out": "productions/<slug>/cache/segments",
  "graphicSources": {
    "*": ["src/doc-graphics/look.tsx", "src/doc-graphics/Graphic.tsx"],
    "network": ["src/doc-graphics/Network.tsx"]
  },
  "shots": [
    {
      "id": "s001",
      "start": 0.0,
      "end": 3.61,
      "type": "still",
      "src": "photo.jpg",
      "move": {
        "from": [0.5, 0.5, 1.0],
        "to": [0.5, 0.5, 1.07],
        "ease": "inout"
      },
      "grade": "night"
    },
    {
      "id": "s002",
      "start": 3.61,
      "end": 7.87,
      "type": "graphic",
      "scene": "network",
      "params": {}
    },
    { "id": "s003", "start": 7.87, "end": 9.0, "type": "black" },
    {
      "id": "s004",
      "start": 9.0,
      "end": 12.1,
      "type": "video",
      "src": "clip.webm",
      "in": 2.0,
      "zoom": 1.5
    }
  ]
}
```

A shot covers frames `[round(start·fps), round(end·fps))`, so consecutive
shots tile the film exactly and no drift accumulates. Cut points come from the
word timings: cut inside the pause before a line, or a few frames before a
specific word.

## Rendering

- `shots.py <timeline> [--only ids] [--jobs N]` renders stills (graded,
  vignetted, eased crop-and-zoom moves, optional `jolt` shake), video clips
  (trim, speed, crop-zoom, grade) and black holds.
- `render-graphics.mjs <timeline> --bundle <dir> [--only ids] [--concurrency N]`
  renders Remotion graphic shots with one shared browser. Build the bundle first
  with `npx remotion bundle src/index.ts --out-dir <dir>`.
  The graphic scenes live in `src/doc-graphics/` and render through the
  `DocGraphic` composition: `network` (markets, users, hubs, takedowns),
  `tor` (onion routing and a lost trace), `escrow`, `mixer`, `reveal` (e-mail,
  forum post, forum and ledger reveals) and `overlay` (night map or photograph
  with marks and routes).

Both renderers encode to one shared intermediate profile (H.264 High,
yuv420p, BT.709, 2 s closed GOP, identical time base), so segments can be
joined without re-encoding. Segments are named by a hash of everything that
affects their pixels: the shot spec, the source file's bytes, the encoder
profile, and either the renderer version (stills) or the source files behind
that graphic scene (`graphicSources`). An edit to one shot, or a fix to one
component, re-renders only the affected shots. Re-ordering the edit
re-renders nothing. The renderer refuses to run if the bundle is older than
the sources it is keyed on.

## Assembly

`assemble.py <timeline> --audio <narration> --out <film.mp4>` checks every
segment's frame count against the timeline and joins the segments with stream
copy. It then makes one final encode: x264 slow, CRF 18, bitrate capped at
10 Mb/s, with light temporal grain (`--grain 3`) added here once for the whole
film. Grain baked into each intermediate roughly triples the bitrate and is
encoded twice. The master narration is decoded once (FFmpeg honours MP3
encoder delay and padding) and muxed as AAC-LC 48 kHz. `--copy` skips the
final encode.

## Quality control

`qc.py <film> --timeline <timeline> --audio <narration> --out <dir>` reports:

- container and stream parameters against the delivery profile;
- frame count against the timeline, and duration against the narration;
- black and frozen stretches, each matched to its shot so intended holds can be told apart;
- audio sync: the film's audio is cross-correlated with the master narration at
  five points, and the offset should be 0 samples;
- contact sheets with one frame per shot in edit order, for sequence review.

## Measured on this machine (4 cores, no GPU)

Measured on a 28-minute film with 172 shots:

- Remotion graphics rendered at about 23 frames per second (three browser tabs).
- Stills rendered in about 18 minutes of wall-clock time, alongside the graphics.
- The final join and encode took about 29 minutes.

Revisions after the first full render cost seconds to a few minutes, because
only the changed shots render again.
