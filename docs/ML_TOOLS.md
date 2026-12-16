# Media tools: word timing, cutouts, tracking and Motion Canvas

Three tools were added to raise the finish of future videos. Each one closes a
gap the current pipeline worked around by hand:

| Tool                                | Gap it closes                                                                                 | Command                       | Remotion side                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------ |
| **WhisperX** (word timing)          | Timings were sentence-level, so captions, word-synced type and cuts were placed by ear        | `npm run words`               | `<WordCaptions>`, `useWords()` |
| **SAM 2** (segmentation), on stills | Archive photographs could only be pushed in flat; no depth                                    | `npm run cutout`              | `<ParallaxStill>`              |
| **SAM 2**, on video                 | Type or graphics could not sit behind a person in the footage                                 | `npm run track`               | `<SubjectInFront>`             |
| **Motion Canvas**                   | Diagram- and timeline-heavy sequences were slow to author without an editor with live preview | `npm run mc:dev`, `mc:render` | `<TransparentVideo>`           |

## How it fits together

The tools run **at preparation time, never at render time.** Each writes plain
files into `public/` (JSON, PNG, WebM with an alpha channel), and the Remotion
components read those files. Three consequences matter:

- **Renders stay deterministic.** Frame 42 looks the same on every machine,
  because nothing is inferred while rendering.
- **CI and render machines need nothing new.** No Python, no GPU, no model
  downloads. Only the person preparing assets installs the tools.
- **The outputs are reviewable.** A words file can be read, a mask can be
  opened, a matte can be scrubbed, all before they reach an edit.

**All processing is local.** Audio, images and footage never leave the machine.
The only network traffic is the one-off download of models and packages. This
matters when the narration or the footage concerns internal or client
material.

`MediaToolsDemo` (in `src/dev/`) shows all four uses in one 27-second
composition and is the quickest way to see what they do:

```bash
npm run dev            # then pick MediaToolsDemo in the sidebar
```

## Setup

### Requirements

- **Python 3.10 to 3.13** for WhisperX, **3.12 or 3.13** for SAM 2 (its numpy
  needs 3.12). The setup script finds a suitable interpreter on its own; set
  `PYTHON=/path/to/python` to choose one.
- **Disk:** about 7 GB for WhisperX and 2.2 GB for SAM 2, including models (see
  [Measured cost](#measured-cost)). The CUDA build of PyTorch is considerably
  larger than the CPU build; that size was not measured here.
- **Memory:** 16 GB is the practical minimum for WhisperX on a long narration.
  Run heavy jobs one at a time (see [Troubleshooting](#troubleshooting)).
- **An NVIDIA GPU is optional.** Everything runs on CPU. A GPU mainly pays off
  for video tracking.

### Install

```bash
npm run ml:setup -- whisperx     # word timing
npm run ml:setup -- sam2         # cutouts and tracking
npm run ml:setup -- all          # both
npm run mc:install               # Motion Canvas (Node only, no Python)
```

Each Python tool gets its own virtual environment under `.cache/ml/<name>`
(git-ignored), so their dependency pins cannot collide with each other or with
anything installed system-wide. The script picks the PyTorch build to match the
machine: CUDA 12.8 if `nvidia-smi` finds a GPU, the CPU build otherwise, and
the standard build on macOS. Override with `--cpu` or `--cuda`; rebuild from
scratch with `--force`. A finished environment records its full `pip freeze`
in `.cache/ml/<name>/installed.txt`.

### Model downloads

Models download on first use into the Hugging Face cache (`~/.cache/huggingface`)
and are reused from then on. Anonymous downloads are rate-limited by Hugging
Face, and on a shared network the limit is reached quickly. **Log in once**
(`hf auth login`, or set `HF_TOKEN`) before the first run.

### Behind a proxy: one NLTK opt-in

WhisperX splits sentences with an NLTK tokenizer (`punkt_tab`) that setup
downloads into the environment. NLTK deliberately refuses downloads routed
through an HTTP proxy, as a guard against server-side request forgery. If setup
reports that the tokenizer could not be downloaded, and the proxy is a trusted
corporate or sandbox proxy, opt in for that one command:

```bash
NLTK_ALLOW_PROXIED_URLOPEN=1 npm run ml:setup -- whisperx
```

The repository does not set this variable for you. It switches off a security
check, so the decision is left to the person running setup. It is needed only
for setup; the tokenizer is then stored locally and later runs work offline.

## Word timing (WhisperX)

```bash
npm run words -- public/audio/gacy-narration.mp3 he
npm run words -- public/audio/gacy-narration.mp3 he --script docs/gacy-script.txt
```

This writes `public/audio/gacy-narration.words.json`: a start and end time for
every spoken word, measured by forced alignment against the audio, plus every
pause between words.

| Option            | Default            | Purpose                                                                            |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------- |
| `[language]`      | detected           | ISO code, e.g. `he`, `en`. Set it: automatic detection can guess wrong             |
| `--script <file>` | none               | The narration script as plain text. Strongly recommended when one exists (below)   |
| `--model`         | `large-v3`         | Whisper model. Smaller models are faster but less accurate, notably in Hebrew      |
| `--align-model`   | per language       | Override the alignment model                                                       |
| `--min-pause`     | `0.3`              | Shortest gap, in seconds, recorded as a pause                                      |
| `--batch-size`    | 4 on CPU, 8 on GPU | Memory against speed; the output is the same (see [Measured cost](#measured-cost)) |
| `--device`        | auto               | `cpu` or `cuda`                                                                    |
| `--out`           | next to the audio  | Output path without extension                                                      |

### Use the script whenever there is one

Without a script the words are whatever speech recognition heard. In Hebrew
that means misspellings and misheard names: in the Jack the Ripper narration,
"מאחורי" came out as "נאחורי" and "Buck's Row" as "בקסרו".

With `--script`, the recognised words are used only to find _where_ each
script word was spoken. The text in the output is the script's own, so
spellings and names are exactly as written. On a 75-second excerpt of that
narration, 141 of the 166 script words spoken (85%) matched a recognised word
directly; the rest were placed between their matched neighbours. The
script given ran 20 seconds past the end of the excerpt, and that unspoken
passage was correctly left out and reported. Numbers written out in the script
(e.g. "שלושים ואחד") were timed word by word. A passage of four or more
script words with no counterpart in the audio (a cut paragraph, a different
take) is dropped and listed under `warnings`, rather than squeezed into the
wrong place. On the full 15-minute narration, 1,642 of 1,884 script words (87%) matched
directly, every script word was placed, and the run raised no warnings.

Stage directions in square or angle brackets (`[pause]`, `<music>`) are
ignored, and so are free-standing marks such as a dash used as a pause.
Punctuation attached to a word stays in the text but is not sent to the
aligner. WhisperX 3.8 gives each such mark time of its own, and on a test
excerpt that pushed word ends up to 0.46 s into the following pause, hiding
pauses that are useful cut points.

### What the file contains

```jsonc
{
  "text": "script", // or "transcription"
  "captions": [
    // @remotion/captions format, ready to use
    {
      "text": " בלילה",
      "startMs": 1240,
      "endMs": 1610,
      "timestampMs": 1425,
      "confidence": 0.91,
    },
  ],
  "segments": [
    // sentence-level, each with its words
    {
      "start": 1.24,
      "end": 4.9,
      "text": "…",
      "words": [{ "word": "בלילה", "start": 1.24, "end": 1.61, "score": 0.91 }],
    },
  ],
  "pauses": [
    { "from": 4.9, "to": 5.62, "duration": 0.72, "after": "…", "before": "…" },
  ],
  "warnings": [],
}
```

Times in `segments` and `pauses` are seconds; `captions` uses milliseconds, as
`@remotion/captions` expects. Words that alignment could not time on their own
(rare with WhisperX 3.8) carry `score: null` and `interpolated: true`. Their
times are spread between the neighbouring words in proportion to length, so
treat them as approximate.

**Read `warnings` after every run.** An empty list is the expected outcome.

### Using it in Remotion

```tsx
import { WordCaptions } from "../media/WordCaptions";
import { useWords, snapToPause, findWord } from "../media/words";

// Word-by-word captions, paged, with the spoken word highlighted.
<WordCaptions src="audio/gacy-narration.words.json" />;

// Inside a <Sequence> that starts 30 s into the audio, keep captions in step:
<WordCaptions src="audio/gacy-narration.words.json" offsetSeconds={30} />;

// Timing decisions from the voice itself:
const words = useWords("audio/gacy-narration.words.json");
if (words) {
  const cut = snapToPause(words, 41.0); // move a cut off a word, into the nearest pause
  const hit = findWord(words, "1978", 120)?.start; // when a word is first said after 2:00
}
```

`<WordCaptions>` lays Hebrew pages out right-to-left at the container, as the
rest of the project does. Its props cover the font, size, colours, position and
page length (`pageMs`, default 1.4 s; a page also breaks after a silence of
half a second or more and at the end of a sentence).

`useWords()` returns `null` until the file has loaded and holds the render
until it has. A missing file stops the render with an error that names the
file, rather than rendering silently without captions.

### Relation to the existing transcription tools

`tools/transcribe.mjs` (whisper.cpp, sentence-level) and `tools/align-srt.mjs`
remain in use for the beat tables of existing videos and do not need to change.
`npm run words` is the finer instrument: use it when anything has to land on
a specific word.

## Cutouts and 2.5D parallax (SAM 2 on stills)

```bash
npm run cutout -- public/archive/dorset-street-1902.jpg --point 335,600 --point 335,430
```

SAM 2 separates the subject from the photograph and the tool builds what a
parallax move needs:

| File          | What it is                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| `subject.png` | The subject on transparency, full frame, soft-edged                          |
| `plate.png`   | The photograph with the subject removed and the hole filled                  |
| `mask.png`    | The raw mask                                                                 |
| `preview.jpg` | The mask over the photograph, with the prompts marked. **Check this first.** |
| `cutout.json` | Size, model, confidence score, prompts, subject bounding box and coverage    |

Output goes to `public/cutouts/<image name>/` unless `--out` says otherwise.

**Prompts** are pixel coordinates in the source image. One point on the
subject's torso usually suffices; add a second on the head for a standing
figure, a `--neg x,y` on anything wrongly included, or a `--box x1,y1,x2,y2`
around the subject when it is small or crowded. The default model is SAM 2.1
large (`--model tiny|small|base-plus|large`). `--feather` sets edge softness in
pixels (default 1.2).

```tsx
import { ParallaxStill } from "../media/Parallax";

<ParallaxStill
  dir="cutouts/dorset-street-1902"
  push={0.08}
  drift={0.02}
  depth={1.8}
>
  {/* optional midground: sits between the plate and the subject */}
  <StreetTitle />
</ParallaxStill>;
```

The plate and the subject are scaled and panned together, the subject `depth`
times as much, around a focus point (the subject's centre unless `focus` is
given). The difference in movement creates the depth. Anything passed as
children is drawn between the two layers, so a title can sit behind the person.
`delay` and `duration` (seconds) set when the move runs; `filter` applies a CSS
filter to both layers so they always match.

**Limit: keep the move small.** The filled area of the plate is plausible
texture with matched film grain, not a reconstruction. A move large enough to
uncover much of it shows a smear. The demo uses `push 0.08`, `depth 1.8`; treat
that as a reasonable ceiling and check the most-displaced frame before
committing to more.

## Subject in front of type (SAM 2 on video)

```bash
npm run track -- footage/interview.mp4 --point 640,300 --from 12.5 --duration 4
```

This writes `footage/interview.matte.webm`, a VP9 video with an alpha channel
holding only the subject's pixels, plus `interview.track.json` (source, start,
frame rate, frame count, prompts). `--keep-masks` also keeps one grayscale
mask per frame.

The prompts describe the subject **on the first frame tracked** (the frame at
`--from`), and tracking runs forward from there. The default model is SAM 2.1
tiny on CPU and large on a GPU.

```tsx
import { SubjectInFront } from "../media/AlphaVideo";

<SubjectInFront
  footage="footage/interview.mp4"
  matte="footage/interview.matte.webm"
  fromSeconds={12.5}
>
  {/* drawn over the footage and behind the subject */}
  <BigNumber value="1978" />
</SubjectInFront>;
```

**Limits.**

- Tracking runs forward only. A subject that is hidden on the first frame, or
  leaves and re-enters, needs a new run starting where it is visible.
- On CPU, tracking is slow: about 85 seconds per second of 30 fps footage
  with the tiny model on a 4-core CPU. Keep clips to the few seconds the
  effect is on screen, or run on a machine with an NVIDIA GPU.
- The matte is a segmentation mask, not a pulled key: fine hair and motion
  blur cannot be partly transparent, so their edges come out hard. Check the
  matte at full size over the footage before using it.

## Motion Canvas

[Motion Canvas](https://motioncanvas.io) is an animation library with an
editor: a timeline, live preview and scrubbing while the code changes. It is
included for sequences that are mostly procedural graphics (timelines, maps,
diagrams, counters), where seeing the change immediately saves real time.

It lives in its own package, `motion-canvas/`, with its own dependencies. It
does not replace Remotion and does not touch it: a Motion Canvas project is
rendered to a transparent WebM, and Remotion plays that clip like any other
asset.

```bash
npm run mc:install                        # once
npm run mc:dev                            # editor at http://localhost:9000
npm run mc:render -- timeline-1888        # -> public/motion-canvas/timeline-1888.webm
```

```tsx
import { TransparentVideo } from "../media/AlphaVideo";

<TransparentVideo src="motion-canvas/timeline-1888.webm" />;
```

`mc:render` needs no extra software. It starts the Motion Canvas editor
headlessly in the Chrome build Remotion already downloads, renders the frames
and encodes them with Remotion's own ffmpeg. Add `--mp4` for an opaque H.264
clip (for a project that paints its own background) or `--out <file>` for a
different destination. `MC_DEBUG=1` shows the editor's log and keeps the
frames.

```
motion-canvas/
  src/projects/<name>.ts     A project: its scenes and the render bridge plugin.
  src/projects/<name>.meta   Size, frame rate and exporter, saved by the editor.
  src/scenes/                The animations.
  src/lib/fonts.ts           Loads Inter and Rubik from public/fonts.
  src/lib/bridge.ts          Reports render progress back to mc:render.
  render.mjs                 The headless render behind `npm run mc:render`.
```

**Adding a project.** Copy `src/projects/timeline-1888.ts` and its `.meta`
under a new name, point it at a new scene, and keep `await loadFonts()` and
`plugins: [remotionBridge()]`. Keep the exporter on _Image sequence_ (PNG):
`mc:render` relies on it. Size and frame rate come from the `.meta` file;
leave them at 1920×1080 and 30 fps to match the Remotion compositions. The
editor also writes a `.meta` file next to each scene, holding its random seed
and time events: commit it, so the scene renders the same on every machine.

**Maintenance risk.** The last stable Motion Canvas release, 3.17.2, dates from
December 2024. The render bridge also uses an editor hook the project labels
experimental. The versions are pinned exactly, and the isolation is deliberate.
If the library stops working with a future Node or browser version, the
rendered WebM files in `public/motion-canvas/` keep working, and the folder can
be removed without affecting any Remotion composition. Before investing in a
large Motion Canvas sequence, weigh whether the same piece is quicker to build
directly in Remotion, which the team already maintains.

## Measured cost

Measured on the machine this was built on: 4 CPU cores, 15 GB RAM, no GPU.
Expect different figures elsewhere; treat these as an order of magnitude.

| Job                                                  | Time                                         | Peak memory  |
| ---------------------------------------------------- | -------------------------------------------- | ------------ |
| `words`, 75 s of Hebrew narration, with `--script`   | 87 s (72 s transcription, 13 s alignment)    | not isolated |
| `words`, 15 min of Hebrew narration, with `--script` | 820 s (666 s transcription, 148 s alignment) | 12.3 GB      |
| `cutout`, SAM 2.1 large, 1 image                     | 15 to 45 s, model loading included           | not isolated |
| `track`, SAM 2.1 tiny, 720p, 60 frames               | 181 s (0.36 frames per second)               | 2.4 GB       |
| `mc:render`, 145 frames at 1920×1080                 | about 14 s                                   | not isolated |

`--batch-size` trades memory for speed and does not change the result. On a
4-minute excerpt, without `--script`: batch 8 peaked at 11.2 GB with 167 s of
transcription, batch 4 at 8.3 GB with 177 s, and both produced the same words
at the same times. The 15-minute run above used batch 8; with the CPU default
of 4 its peak should be lower, but that was not re-measured.

| On disk                            | Size            |
| ---------------------------------- | --------------- |
| WhisperX environment (CPU PyTorch) | 2.7 GB          |
| Whisper large-v3 (faster-whisper)  | 2.9 GB          |
| Hebrew alignment model             | 1.2 GB          |
| SAM 2 environment (CPU PyTorch)    | 1.2 GB          |
| SAM 2.1 large / tiny               | 857 MB / 149 MB |
| Motion Canvas `node_modules`       | 138 MB          |

## Licences and provenance

| Component                                                 | Licence           | Notes                                                                                                                                     |
| --------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| WhisperX 3.8.6                                            | BSD-2-Clause      |                                                                                                                                           |
| Whisper large-v3, `Systran/faster-whisper-large-v3`       | MIT               |                                                                                                                                           |
| Voice activity model (bundled in the WhisperX package)    | MIT               | Appears to be `pyannote/segmentation`; the file ships inside WhisperX, so nothing is downloaded                                           |
| Hebrew alignment, `imvladikon/wav2vec2-xls-r-300m-hebrew` | **none declared** | WhisperX's default for Hebrew. Its model card states no licence; confirm terms before relying on it commercially, or pass `--align-model` |
| SAM 2.1 checkpoints, `facebook/sam2.1-hiera-*`            | Apache-2.0        | Loaded through Hugging Face `transformers`                                                                                                |
| Hugging Face `transformers` 5.27.1                        | Apache-2.0        |                                                                                                                                           |
| Motion Canvas 3.17.2                                      | MIT               |                                                                                                                                           |
| `@remotion/captions` 4.0.526                              | MIT               | The core `remotion` package keeps its own licence (see the README)                                                                        |

Licences were read from the packages and model cards in December 2026;
re-check them when versions change.

**Do not install the `sam2` package from PyPI.** It is not published by Meta.
SAM 2 is used here through `transformers`, which loads Meta's checkpoints
from Meta's own Hugging Face organisation.

## Troubleshooting

**"The <name> environment is not set up."** Run `npm run ml:setup -- <name>`.

**"Resource punkt_tab not found" or setup stops at the tokenizer.** See
[Behind a proxy](#behind-a-proxy-one-nltk-opt-in).

**Model download fails with 429 or a quota message.** Log in to Hugging Face
(`hf auth login` or `HF_TOKEN`) and retry; downloads resume.

**The process is killed partway through (out of memory).** On a 15-minute
narration WhisperX peaked at about 12.3 GB with `--batch-size 8`. Close other
heavy jobs (a render, a tracking run, a browser with many tabs) and retry. The
CPU default of 4 already keeps the peak about 3 GB lower than 8; `--batch-size
2` should lower it further, though that setting was not measured. Do not run
`words`, `track` and a render at the same time on a 16 GB machine: that
combination was killed by the system while this was built.

**`mc:render` times out waiting for the editor.** Run it again with
`MC_DEBUG=1` to see the editor's log. The usual cause is an error in a scene,
and `npm run mc:typecheck` catches many of those before a render.

**A cutout includes too much or too little.** Open `preview.jpg`, then add a
`--neg` point on what should be excluded or a second `--point` on what was
missed. A `--box` around the subject settles most ambiguous cases.
