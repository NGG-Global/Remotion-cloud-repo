# The Showers, part two: production report

## Deliverable

| Item | Value |
| --- | --- |
| File | `out/showers-ep2-720p.mp4` (render output, kept out of git) |
| Composition | `ShowersEp2` in `src/Root.tsx`, 1920×1080 at 24 fps, rendered at 2/3 scale |
| Video | H.264 High@4.0, 1280×720, 24 fps, yuv420p, BT.709 (tv range), CRF 22 capped at 7 Mb/s, 2 s keyframe interval |
| Size | 1.94 GB (about 7.2 Mb/s overall) |
| Audio | AAC-LC, 48 kHz, stereo, 192 kb/s, made from the original narration with its timing unchanged |
| Length | 36:00 (video 2,159.917 s, 51,838 frames; audio 2,159.882 s against the narration's 2,159.909 s; the 27 ms difference falls in the narration's silent last tenth of a second) |
| On-screen text | None: no titles, captions, lower thirds, credits, logos or calls to action |

A compact copy, `out/showers-ep2-720p-send.mp4`, was sent in the session because the file-delivery limit is about 400 MiB. It was made with two-pass H.264 at 1.2 Mb/s plus AAC 96 kb/s: 351,205,206 bytes (334.9 MiB, about 1.3 Mb/s overall), 51,838 frames, 2,159.917 s, BT.709 tags kept. It decodes without errors, and across the first 1,017 s its pauses fall within about 15 ms of the delivery file's, so its sync is the same. The higher-bitrate file above is the one to upload to YouTube. The Google Drive connector accepts only about 7 MB, so this report, the timed transcript, the cut list and twelve key stills were uploaded to the private Drive folder "The Showers - פרק 2". The video itself has to be added to that folder by hand.

## Source and provenance

- **Narration:** the MP3 supplied in this session (`showers_2_compressed.mp3`): mono, 44.1 kHz, 96 kb/s, 2,159.909 s, −19.8 LUFS integrated. Its SHA-256 is `f39ae3330a7cc5fe5e8cad43bd340abdf5451f87dcd7849c095ed837892ecfae`. The repository copy at `public/audio/showers-ep2-narration.mp3` is byte-identical. The narration was not cut, shortened, re-timed or processed. It was only re-encoded to AAC for the final file.
- **Transcription:** whisper-large-v3 through the Groq API, in Hebrew, with word timestamps. One stretch (1,286–1,321 s) was dropped by the full pass and was transcribed again on its own. The narration audio was sent to that service for this step only. Outputs are in `productions/showers-ep2/transcripts/`:
  - `showers-ep2.segments.txt`: timed segments.
  - `pauses.json`: pauses in the voice.
  - `cuts.txt`: the pause midpoints used as cut points.
  - The full JSON transcript is gitignored by repository convention.
- **Imagery:** every set, character, prop and lighting effect is drawn in code as SVG with the repository's multiplane camera and character rig (`src/gacy`), as in part one. No AI-generated images, stock footage, photographs or third-party artwork appear in the film.
- **Fonts, music, effects:** none. The narration is the only audio.

## Editorial approach

- **Structure:** 382 shots on one timeline (`src/showers/ep2/timeline.ts`).
  - **Cuts:** a script checked every cut against `pauses.json`, and each one falls inside a pause of the voice.
  - **Transitions:** 82 dissolves mark changes of place or time. Hard cuts are used within a scene.
  - **Framing:** back-to-back repeats of the same set-up were removed during review. In dialogue (the car, the gas station, the town street) the camera alternates between two-shots and close-ups on whoever is speaking or thinking.
- **Continuity with part one:** the narrator's room, the classroom lesson, the campfire, the whisper chain, the children's eyes and the corridor to the red door reuse part one's sets, so the two episodes read as one series. Part one's shared code gained optional settings only:
  - a drink beside the laptop;
  - a car colour for the map view;
  - a hand torch, timber frames and a near-wall fill for the tunnel.

  Their defaults leave part one as it was.
- **New sets for part two:**
  - **The journey:** the graduation and departure; the road west (mountains, plains, cornfields, gravel); Estes Park and the locals' bar; Broken Bow and the gas station.
  - **The search:** the grove; the shed outside and in.
  - **Underground:** the shower room below the shed; the old red door with its knocker; the crawl tunnel (in perspective and in cross-section); the child.
  - **The ending:** the field outside the cellar door.
- **Visual language:**
  - **Colorado and the drive:** warm daylight and dusk.
  - **The grove and the shed:** headlights and moonlight in a cool night grade.
  - **Below ground:** a single warm torch beam against near-black, with the hole's faint moonlight. When the torch goes off, only Jack's moonlit shape remains.
  - **The exit door:** thin lines of white light through its boards, the brightest thing underground.
- **Restraint:** violence and gore are implied, never shown.
  - **The child:** seen mostly as hair, one eye catching the light, and a gown with small dark stains.
  - **The shower heads:** the liquid stays too dark to name.
  - **Jack's injuries:** shown through his face and the way he moves.
- **Call to action:** the narration's closing questions and request to comment and subscribe (about 2,112–2,160 s) play over images from the story and the push toward the red door, with nothing on screen.
- **Photosensitivity:** there are no strobes. The torch flickers gently. The one full-screen white moment (the light after the fall, about 932–947 s) swells and recedes over several seconds.

## Build and render

- **Engine:** Remotion 4.0.526, Chromium headless shell with the EGL GL backend, four frames rendered in parallel.
- **Review before the render:** one still per shot (381 frames), plus a second round of 41 frames for every shot changed after review. The fixes covered:
  - framing variety;
  - the shed door staying shut until it is opened;
  - the limp carrying along the wall across three shots;
  - a faint backdrop behind the dark close-ups;
  - the rear view down the crawl tunnel, which first rendered black.
- **Chunked render:** `tools/render-chunks.mjs` rendered the composition in 44 silent chunks of 1,200 frames. Each chunk is written under a temporary name and renamed only when complete, so an interrupted render resumes where it stopped.
  - **Time:** about 83 minutes on four CPU cores, averaging about 10.5 frames per second.
  - **Range:** the fastest chunk ran at 13.3 fps and the slowest at 8.4 fps.
- **Assembly:** FFmpeg 6.1.1.
  - **Join:** the chunks were joined with the concat demuxer, without re-encoding, into a silent picture track (`out/showers-ep2-video.mp4`, 7.6 GB, CRF 20).
  - **Delivery file:** encoded once from that track with libx264 at CRF 22, capped at 7 Mb/s. The narration was muxed in as AAC 48 kHz, and BT.709 colour tags were written.
- **Commands to reproduce:**

```bash
node tools/render-chunks.mjs ShowersEp2 out/showers-ep2-chunks 1200 .cache/rbundle2
ffmpeg -f concat -safe 0 -i out/showers-ep2-chunks/list.txt -c copy out/showers-ep2-video.mp4
ffmpeg -i out/showers-ep2-video.mp4 -i public/audio/showers-ep2-narration.mp3 -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 22 -maxrate 7M -bufsize 14M -profile:v high -level 4.0 -pix_fmt yuv420p \
  -x264-params keyint=48:min-keyint=24 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart out/showers-ep2-720p.mp4
```

## Quality control (delivery file)

| Check | Result |
| --- | --- |
| Container and streams | MP4. H.264 High@4.0, 1280×720, 24/1 fps, yuv420p, BT.709 primaries, transfer and matrix, tv range. AAC-LC, 48 kHz, stereo. Both streams start at 0.000 s. |
| Duration | Video 2,159.917 s (51,838 frames, the composition's full length). Audio 2,159.882 s, 27 ms shorter than the narration. The narration's own final 0.1 s is silent (below −80 dB peak in both files), so no sound is lost. |
| Decode | Full decode with FFmpeg reported no errors. |
| Sync | Voice onsets and offsets in the delivery file match the original MP3 within about 20 ms. This was measured at the start of the narration (voice resumes at 2.808 s and 5.685 s in both files) and at the end (2,151.68 s, 2,155.82 s and 2,156.22 s against 2,151.68 s, 2,155.83 s and 2,156.22 s). The audio was muxed straight from the narration, so no drift is possible in between. |
| Frozen picture | None of 4 s or longer (`freezedetect`, n = 0.003). |
| Black frames | `blackdetect` (≥ 0.5 s, 90% of pixels under 10% luma) flags 54 short stretches. Each passage was checked by eye, and each carries visible picture; see the breakdown below. |
| On-screen text | None. Frames sampled every 15 s across the whole film (144 frames) were reviewed, along with the 422 review stills made during production. The classroom board carries diagrams only, and the shop shelves and motel sign carry no lettering. |
| Loudness | −19.9 LUFS integrated, against −19.8 LUFS for the original narration. The level was not adjusted. The 0.1 LU difference most likely comes from the re-encode of the mono MP3 to stereo AAC; it was not traced further. |

**Black-frame breakdown.** Nearly all 54 flags fall in low-key passages, and most are fragments of the same few scenes:

- **123–143 s:** firelit faces at the campfire.
- **486–515 s and 536–549 s:** headlight beams in the grove at night, and the car's interior.
- **577–586 s:** the two of them in the dark car looking at the shed.
- **857–897 s:** the shed interior lit by a single torch.
- **1,040–1,442 s:** a handful of fragments of 0.5–1.6 s in the cellar.
- **1,939–1,948 s:** the torch's filament dying, then the dissolve to the car at night.

The two longest flags follow the narration directly:

- **916.7–924.5 s (7.8 s):** Steve's torch recedes through the hole and fades out, under the line about being swallowed by total darkness. The cellar then fades up.
- **1,942.9–1,946.9 s (4 s):** the last glow of Jack's torch.

## Known limitations

- **Loudness:** the narration was delivered at its original level (−19.9 LUFS in the delivery file), as required. YouTube turns loud uploads down, but to my knowledge it does not raise quiet ones, so this film may play somewhat quieter than typical uploads. Please verify YouTube's current behaviour before relying on this. Normalising to about −14 LUFS would change the audio, so it is left to the client's decision.
- **Dark passages:** much of the underground half (about 924–1,830 s) is deliberately low-key: a torch beam, a lit face, light through the boards of a door. On a dim phone screen these read as darkness, which is the intent. The close-ups carry a faint backdrop so the frame is never empty.
- **Animation style:** characters are simple vector figures. Mouth movement is generic talking, not lip-synced. Some set-ups recur in long dialogue or waiting passages (the car interior, Jack's face in the dark), as coverage of one continuous scene.
- **Transcription:** a few words are misheard in the machine transcript. This affects only the cut list, not the picture or the sound.
- **Delivery encode:** the 7 Mb/s cap softens the film grain slightly compared with the chunk render. YouTube re-encodes every upload anyway.
