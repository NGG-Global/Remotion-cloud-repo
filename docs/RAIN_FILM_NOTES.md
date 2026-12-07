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

Four files in `src/rain/data/` are computed; they are committed, so the tools
only have to run again if the track or the lyric changes.

1. **Stems.** The track is split twice with demucs:
   `python3 -m demucs -n htdemucs -o <dir> public/audio/rain-down.mp3` gives
   drums, bass, vocals and "other"; `-n htdemucs_6s` also gives the guitar and
   the piano on their own, which leaves pads and organ in its "other".
2. **`song.json`**, from `tools/analyze-song.py <dir>/htdemucs/rain-down`:
   loudness envelopes per stem, the drum hits (kick, snare, tom, hi-hat) and
   the tracked beat.
3. **`notes.json`**, from `tools/transcribe-band.py <dir>/htdemucs_6s/rain-down`:
   what the guitar, the bass and the keyboards play, as notes with a start, an
   end and a pitch. See "Instruments" below.
4. **`lines.json`**, from `tools/align-lyrics.py`: a start and an end time for
   every word of `lyrics.txt`. The words are never transcribed; a forced
   aligner (torchaudio's `MMS_FA`) places the given text on the vocal stem,
   line by line, inside the windows in `anchors.json`.
5. **`fonts.json`**, from `tools/font-metrics.py`: advance widths of the display
   faces, so layouts are arithmetic and identical on every render worker.

Python needs: `pip install librosa soundfile demucs torch torchaudio fonttools brotli`.
The transcription uses Spotify's basic-pitch 0.4.0 on its ONNX model. Its
package depends on TensorFlow, which had no build for Python 3.13 here, so it
was installed without it:
`pip install --no-deps basic-pitch && pip install onnxruntime resampy mir_eval pretty_midi`.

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
| `src/rain/notes.ts`             | The transcribed notes, and how a hand travels between them        |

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

| On screen     | Driven by                                                 |
| ------------- | --------------------------------------------------------- |
| Drum kit      | Hits detected in the drum stem; toms cycle through a fill |
| Guitar        | Notes transcribed from the guitar stem (394 in the song)  |
| Bass          | Notes transcribed from the bass stem (289)                |
| Keyboard      | Notes transcribed from the piano and "other" stems (767)  |
| Choir, mouths | Loudness of the vocal stem                                |

`tools/transcribe-band.py` turns the raw transcription into a performance a
player could give, and the film only draws that:

- **Guitar and bass** are read as one line. A held note is often detected in
  several pieces and these are joined; a weaker note an octave or a twelfth
  from a stronger one is dropped as an overtone. Each note gets a string and a
  fret by the cheapest route along the neck. The hand covers four frets and
  moves only when a note is outside them. For the guitar, how far the pitch is
  pushed above the fret is sampled thirty times a second, so bends and vibrato
  show as the finger pushing the string.
- **Keyboard** notes are shared between two hands. A hand stays where it is
  while the notes are within four white keys of its middle. A note that no
  free finger can reach is not played.
- **On screen** a hand sets off shortly before a note and arrives on it, a
  finger stays down for the length of the note, and only a string that was
  picked moves. The solo shots were checked against the stems: two that
  first showed a guitar while it was silent now show the keyboard.

Known limits:

- This is an automatic transcription of separated stems and was not checked by
  ear or against a score. Note starts agree with the onsets of the stems (the
  median difference on the guitar is 2 ms), but single pitches can be wrong,
  most likely by an octave, and quiet notes can be missing.
- The fingering is a plausible one, not the one the guitarist used: the same
  note can be played in several places on a neck.
- The guitar is drawn as a single line, so strummed chords show as one note.
- The keyboard is everything in the piano and "other" stems. Pads, organ and
  any strings or brass left there are all played by the two hands.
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
(about 5.5 frames per second). The delivery file is 93 MB at CRF 21. Its audio
measures 0 samples of offset against the source track.

## Accessibility

Shots change colour on hard cuts and the backgrounds move, but nothing flashes
faster than the backbeat (about once a second). The film has not been tested
against a photosensitivity standard such as the Harding test.
