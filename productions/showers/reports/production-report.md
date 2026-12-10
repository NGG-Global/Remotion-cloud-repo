# The Showers: production report

## Deliverable

| Item | Value |
| --- | --- |
| File | `out/showers-720p.mp4` (render output, kept out of git) |
| Composition | `ShowersFilm` in `src/Root.tsx`, 1920×1080 at 24 fps, rendered at 2/3 scale |
| Video | H.264 High@4.0, 1280×720, 24 fps, yuv420p, BT.709 (tv range), CRF 22 capped at 7 Mb/s, 2 s keyframe interval |
| Size | 1.57 GB (about 7.2 Mb/s overall) |
| Audio | AAC-LC, 48 kHz, stereo, 192 kb/s, made from the original narration with its timing unchanged |
| Length | 29:00 (video 1,739.583 s, 41,750 frames; audio 1,739.546 s, the length of the original narration) |
| On-screen text | None: no titles, captions, lower thirds, credits, logos or calls to action |

A compact copy, `out/showers-720p-send.mp4`, was sent in the session because the file-delivery limit is about 400 MiB. It is 342 MiB, made with two-pass H.264 at 1.55 Mb/s plus AAC 96 kb/s, and has the same length and sync. The higher-bitrate file above remains the one to upload to YouTube. The Google Drive connector accepts only about 7 MB, so only this report was uploaded to the Drive folder "The Showers - סרטון".

## Source and provenance

- **Narration:** the MP3 supplied in this session (`showers_.mp3`): mono, 44.1 kHz, 128 kb/s, 1,739.546 s. Its SHA-256 is `6717517772a6a2547af5f3b78eae61b30597863e21a5d3a5cf2942087f2b8ba2`. The repository copy at `public/audio/showers-narration.mp3` is byte-identical. The narration was not cut, shortened, re-timed or processed. It was only re-encoded to AAC for the final file.
- **Transcription:** whisper-large-v3 through the Groq API, in Hebrew, with word timestamps. Three short stretches (426–444 s, 861–876 s and 1,289–1,313 s) were transcribed again on their own to correct dropped words. The narration audio was sent to that service for this step only. Outputs are in `productions/showers/transcripts/`:
  - `showers.segments.txt`: timed segments.
  - `pauses.json`: pauses in the voice.
  - `cuts.txt`: the pause midpoints used as cut points.
  - The full JSON transcript is gitignored by repository convention.
- **Imagery:** every set, character, prop and lighting effect is drawn in code as SVG, using the repository's existing multiplane camera and character rig (`src/gacy`). No AI-generated images, stock footage, photographs or third-party artwork appear in the film. The approach was chosen by the requester ("vector animation without AI").
- **Fonts, music, effects:** none. The narration is the only audio.

## Editorial approach

- **Structure:** 402 shots on a timeline (`src/showers/data/timeline.ts`). Every cut sits in a pause of the voice. Dissolves mark changes of place or time. Hard cuts are used within a scene.
- **Visual language:** each world has its own light:
  - **The classroom lesson:** candle amber.
  - **Day-time school scenes:** cool daylight.
  - **The tunnel:** sickly yellow-green bulbs.
  - **The bar:** warm tungsten.
  - **Hospital and the present day:** pale blue.
  - **The red door:** the only fully saturated colour in the underground sequence.
- **Restraint:** violence is implied, never shown. The panel falls, the camera jolts, a hand goes to a forehead. The liquid from the shower heads stays "too dark to name", as the narration says. The title moment, where the narrator names the place, plays over the row of dripping shower heads with no title card.
- **Call to action:** the narration's own call to action (about 830–839 s) plays over a held push toward the red door, with nothing on screen.
- **Photosensitivity:** flickering lights stay below about three dips per second, and there are no full-black strobes.

## Build and render

- **Engine:** Remotion 4.0.526, Chromium headless shell with the EGL GL backend, four frames rendered in parallel.
- **Chunked render:** `tools/render-chunks.mjs` rendered the composition in 35 silent chunks of 1,200 frames. Each chunk is written under a temporary name and renamed only when complete, so an interrupted render resumes where it stopped. The full render took about 65 minutes on four CPU cores, averaging about 11 frames per second. The fastest chunks ran at 13.6 fps and the slowest at 7.2 fps.
- **Assembly:** FFmpeg 6.1.1. The chunks were joined with the concat demuxer, without re-encoding, into a silent picture track. Two files were muxed from it:
  - **Master** (`out/showers-720p-master.mp4`): 5.57 GB, about 25.6 Mb/s, the CRF 20 chunks copied as they are. The film grain makes this file very large, so it is kept only as a high-quality master.
  - **Delivery** (`out/showers-720p.mp4`): re-encoded once from the master with libx264, CRF 22, capped at 7 Mb/s. The narration was muxed in as AAC 48 kHz, and BT.709 colour tags were written.
- **Commands to reproduce:**

```bash
node tools/render-chunks.mjs ShowersFilm out/showers-chunks 1200 .cache/rbundle
ffmpeg -f concat -safe 0 -i out/showers-chunks/list.txt -c copy out/showers-video.mp4
ffmpeg -i out/showers-video.mp4 -i public/audio/showers-narration.mp3 -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 22 -maxrate 7M -bufsize 14M -profile:v high -level 4.0 -pix_fmt yuv420p \
  -x264-params keyint=48:min-keyint=24 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart out/showers-720p.mp4
```

## Quality control (delivery file)

| Check | Result |
| --- | --- |
| Container and streams | MP4. H.264 High, 1280×720, 24/1 fps, yuv420p, BT.709 primaries, transfer and matrix. AAC-LC, 48 kHz, stereo. Both streams start at 0.000 s. |
| Duration | Video 1,739.583 s (41,750 frames). Audio 1,739.546 s, matching the source narration exactly. The video's last frame runs 0.04 s past the voice. |
| Decode | Full decode with FFmpeg reported no errors. |
| Sync | Voice onsets and offsets in the delivery file match the original MP3 within about 10 ms, measured at the start (0.78 s and 4.64 s) and the end (1,735.6 s and 1,738.0 s) of the narration. The audio was muxed from the master file, so no drift is possible in between. |
| Frozen picture | None of 4 s or longer (`freezedetect`, n = 0.003). |
| Black frames | `blackdetect` (≥ 0.5 s, 90% of pixels under 10% luma) flags the opening fade-in (0–0.54 s), the closing fade-out, and eleven low-key passages. Each flagged passage was checked by eye; each carries visible picture: eyes in the woods, the glowing filament, the bulbs like stars in the dark room, the lit doorway, the campfire. These passages are dark by design, following the narration, and contain no dead frames. The longest is 979–999 s, where the lights go out and only the filaments glow. |
| On-screen text | None. Frames sampled every 15 s across the whole film (116 frames) were reviewed, along with several hundred review stills during production. |
| Loudness | −19.6 LUFS integrated, the original narration's level, left untouched. |

## Known limitations

- **Loudness:** the narration was delivered at its original level (−19.6 LUFS), as required. YouTube turns loud uploads down, but as far as I know it does not raise quiet ones, so this film will play somewhat quieter than typical uploads. Please verify YouTube's current behaviour before relying on this. If a louder master is wanted, the narration would have to be normalised to about −14 LUFS. That changes the audio, so it is left to the client's decision.
- **Dark passages:** the darkest stretches (about 979–1,021 s, plus the doorway shots at 1,004 s and 1,146 s) are deliberately near-black with small light sources. On a dim phone screen they read as darkness, which is the intent.
- **Animation style:** characters are simple vector figures. Mouth movement on screen is generic talking, not lip-synced. The narrator is mostly off-screen, so this matters only in the classroom scenes.
- **Transcription:** a handful of words are misheard in the machine transcript. This affects only the cut list, not the picture or the sound.
- **Delivery encode:** the 7 Mb/s cap softens the film grain slightly compared with the master. YouTube re-encodes every upload anyway. Upload the master instead if storage and upload time allow.
- **Unused helper:** a client for AI image generation, written while approaches were still being evaluated, is not used by the film. It was moved out of the repository and nothing it could produce appears in the video.
