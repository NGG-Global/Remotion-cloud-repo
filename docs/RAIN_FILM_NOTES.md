# "I Wish It Would Rain Down": lyric film

A lyric video in kinetic type. Every word arrives when it is sung and acts out
what it says; when nobody sings, a band of weather characters plays the
instruments that are sounding. Nothing is filmed or hand-keyed: the picture is
drawn as SVG from an analysis of the track and a list of shots.

## Composition

|                |                                         |
| -------------- | --------------------------------------- |
| Composition ID | `RainDown`                              |
| Audio          | `public/audio/rain-down.mp3` (see note) |
| Size, rate     | 1280×720, 30 fps                        |
| Duration       | 327.84 seconds (the track), 9836 frames |

**The audio file is not in the repository.** It is a commercial recording, so it
is listed in `.gitignore`. Put the track at `public/audio/rain-down.mp3` before
rendering. The lyric text in `src/rain/data/` was supplied by the client for
this film; both are third-party material, and publishing the film needs the
rights holders' permission.

## Render

```bash
npx remotion render RainDown out/rain-down-720p-video.mp4 --muted --crf=21 \
  --x264-preset=slow --jpeg-quality=95
ffmpeg -i out/rain-down-720p-video.mp4 -i public/audio/rain-down.mp3 \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -movflags +faststart \
  -shortest out/rain-down-720p.mp4
```

The audio is added with ffmpeg rather than by Remotion for the reason given in
[`VISUALIZER_NOTES.md`](VISUALIZER_NOTES.md): Remotion's own MP4 carries the
audio 65.7 ms behind the picture. All timings here come from ffmpeg's decode of
the track, so muxing the source file keeps words and drum hits on the frame.

Stills for review (frames are seconds × 30):

```bash
REBUNDLE=1 node tools/stills.mjs RainDown out/qa 1 990,1986,7500 .cache/bundle
```

## From the track to the data

Three files in `src/rain/data/` are computed; they are committed, so the tools
only have to run again if the track or the lyric changes.

1. **Stems.** `python3 -m demucs -n htdemucs -o <dir> public/audio/rain-down.mp3`
   splits the track into drums, bass, vocals and "other" (guitar and keyboards).
2. **`song.json`**, from `tools/analyze-song.py <dir>/htdemucs/rain-down`:
   loudness envelopes per stem, the drum hits (kick, snare, tom, hi-hat), the
   tracked beat, a 61-key semitone map of the "other" stem, and one pitch line
   each for the lead, the voice and the bass.
3. **`lines.json`**, from `tools/align-lyrics.py`: a start and an end time for
   every word of `lyrics.txt`. The words are never transcribed; a forced
   aligner (torchaudio's `MMS_FA`) places the given text on the vocal stem,
   line by line, inside the windows in `anchors.json`.
4. **`fonts.json`**, from `tools/font-metrics.py`: advance widths of the display
   faces, so layouts are arithmetic and identical on every render worker.

Python needs: `pip install librosa soundfile demucs torch torchaudio fonttools brotli`.

### How far the word timings can be trusted

- Verses, choruses and bridge: the aligner agrees with the onsets of the vocal
  stem and with an independent word-timestamp transcription to within about
  0.2 seconds. The three choruses also sit a whole number of bars apart
  (61.0 s and 91.5 s), which they would not if a line had slipped.
- Outro (from about 4:11): the lead ad-libs over a choir and the stem is one
  continuous sound. The sources disagreed by up to two seconds on some words
  there. Eleven words are placed by hand in `anchors.json` (`{"at": [...]}`) on
  the best evidence available; they are the least certain timings in the film.
- None of this was checked by ear. The tools ran in a container without audio
  playback.

## How the picture is made

| File                            | Role                                                              |
| ------------------------------- | ----------------------------------------------------------------- |
| `src/rain/script.ts`            | The film, shot by shot: lyric cards and band shots                |
| `src/rain/shots.ts`             | The script's vocabulary, and what each word does by default       |
| `src/rain/RainFilm.tsx`         | The composition: current shot, wipe from the previous one, fades  |
| `src/rain/type/layout.ts`       | Lock-ups: `block` (rows filled to the width), `solo`, `stairs`    |
| `src/rain/type/fx.ts`           | Letter motion: nine entrances, twelve ways to idle                |
| `src/rain/type/Decor.tsx`       | Drawings tied to a word: drops, sparkles, hearts, a sign post ... |
| `src/rain/band/*.tsx`           | Drums, guitar and bass, keyboard, choir, the characters           |
| `src/rain/song.ts`, `lyrics.ts` | Read-only access to the data                                      |

Rules the code keeps:

- **A frame is a function of its time.** Nothing is carried from one frame to
  the next, so frames render in any order on any number of workers.
- **The script cannot drift from the lyric.** `lyric("You know | I never ...")`
  takes the next words from `lines.json` and throws if a word differs or if the
  script ends before the lyric does.
- **A word's behaviour follows its meaning.** `BY_WORD` in `shots.ts` maps a
  word to its entrance, idle and decoration ("rain" falls in and drips, "down"
  lands and sinks, "hanging" swings on threads, "gone" empties to an outline).
  A card can override it.
- **Hits land on the frame.** A drum stick knows its next hit as well as its
  last, so it leaves one drum and arrives on the next when the drum sounds. A
  falling word starts early for the same reason.
- **One colour order.** Every palette lists a light neutral, a warm accent, the
  colour of water on that ground, and a hot accent, in that order.

The rain builds with the song: none in the verses, light in the first chorus,
a downpour from the third chorus to the end, easing off in the last bars.

## Instruments, and what drives them

| On screen     | Driven by                                                   |
| ------------- | ----------------------------------------------------------- |
| Drum kit      | Hits detected in the drum stem; toms cycle through a fill   |
| Guitar        | Rough lead-pitch estimate from the "other" stem (see below) |
| Bass          | Pitch tracked on the bass stem                              |
| Keyboard      | Semitone energies of the "other" stem                       |
| Choir, mouths | Loudness of the vocal stem                                  |

Known limits:

- The lead guitar shares its stem with pads and piano. The fretting hand
  follows the lowest strong note from A3 upwards, which is often a chord tone
  and not the solo line. It looks like playing; it is not a transcription.
- The keyboard lights up for guitar notes as well, for the same reason.
- Kick and snare leak into each other's detection bands, so some hits are shown
  on both drums.
- The crash cymbals are a guess: a very strong hi-hat hit with a kick under it.

## Fonts

Five display faces in `public/fonts/display`, each with its licence file:
Bagel Fat One, Anton, Caprasimo, Shrikhand and Bowlby One (all SIL Open Font
License 1.1). They were taken from the `@fontsource/*` npm packages and are
loaded with `@remotion/fonts`, as the repository's font policy requires.

## Render cost

Measured in a 4-core cloud container without a GPU: 30 minutes for the film
(about 5.5 frames per second). The delivery file is 98 MB at CRF 21. Its audio
measures 0 samples of offset against the source track.

## Accessibility

Shots change colour on hard cuts and the backgrounds move, but nothing flashes
faster than the backbeat (about once a second). The film has not been tested
against a photosensitivity standard such as the Harding test.
