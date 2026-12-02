# Week 2 lesson: video notes

Animated lesson for the Hebrew narration of *יסודות התכנות בפסיכולוגיה, שבוע 2*:
Google Colab, readable code and variables, then the same ground in R and in
Python, up to saving a data table as CSV.

## Composition

| | |
| --- | --- |
| Composition ID | `Week2Lesson` |
| Audio | `public/audio/week2-narration.mp3` (the delivered track, unedited) |
| Size, rate | 1920×1080, 30 fps |
| Length | 25:31 (45,930 frames): 25:26 of narration and a five-second closing card |

```bash
npx remotion render Week2Lesson out/week2-lesson.mp4 --concurrency=4 --gl=angle --jpeg-quality=90
```

Pass `--gl=angle`. `remotion.config.ts` sets the SwiftShader backend
(`swangle`) because the documentaries in this repository use three.js; this
lesson is plain DOM and SVG, and on the 4-core cloud container the same 120
frames took 49 s with `swangle` and 9 s with `angle`.

## What the audio contains, and what the video does about it

The narration track was generated from the full script, so it also reads
aloud things that were written for the producer rather than the learner:

- **Code blocks.** After most explanations the voice reads the code itself
  ("להדגמה על המסך…"). The video uses those passages as the hands-on demo: the
  code sits in a notebook, each line is highlighted while it is read, and its
  output is on screen.
- **A stage direction** at 6:10–6:20 ("הציגו תחילה… ואז את הגרסה המרווחת").
  The video does what it says at that moment.
- **The production notes** from 25:26 to the end of the file (26:02). These
  are not lesson content. The composition stops the audio at 25:25.9
  (`NARRATION_END` in `src/week2/timeline.ts`) and shows a closing card. To
  keep them, raise `NARRATION_END` and `LESSON_END`.

## How it is organised

- **Timeline:** `src/week2/timeline.ts` lists the 21 chapters with the second
  each starts at. Chapter starts sit in the pause before the narrator reads
  the chapter number. Chapters 5 and 12 open with a part card (חלק ב׳, חלק ג׳).
- **Time:** every cue in the lesson is an absolute second of the narration.
  `useT()` (`src/week2/time.tsx`) returns that second for the frame being
  rendered, so a number in a chapter file can be checked against the audio
  directly. `src/week2/cues.txt` is the clause-level timing sheet the cues
  were written from (speech recognition run locally on the track; the text in
  it is the recogniser's, so expect spelling errors, but the times are
  measured).
- **Chapters:** `src/week2/chapters/ChNN.tsx`, one file per chapter. A chapter
  is a list of `<Beat from to>` blocks that cross-fade on the same stage.
- **Kit:** `src/week2/kit/`.
  - `Notebook.tsx`: the Colab notebook, drawn in code. Cells type themselves
    (`lines[].at`), run (`run`), and show output (`out`); menus, the files
    panel, the refresh and download clicks are all cues.
  - `Code.tsx`: tokenizer, typed lines, line highlights, `CodeCard`, and `C`
    for inline code inside Hebrew text.
  - `Parts.tsx`: `VarBox` (a variable as a labelled box), `Cells` (a vector or
    list), `DataTable` (a table that arrives column by column), `Arrow`,
    `Travel`, `Note`, `Term`, `Panel`, `FileCard`, chapter and part cards, and
    the top bar with the progress strip.
  - `Icon.tsx`: line icons.

## Accuracy notes

- The notebook is a schematic of the Colab interface, not a screenshot. Menu
  and button names are the ones the narration uses (File → New notebook in
  Drive, Runtime → Change runtime type, Runtime → Restart session and run all,
  the Files panel's Refresh and Download). The script itself says these names
  come from the course material and were not checked against the live
  interface; Colab renames things from time to time, so check them before
  publishing.
- Outputs shown are what the code prints: R pads printed vectors to a common
  width (`[1] 16 18  8  6`), `write.csv` quotes text fields, Python prints
  `2.6666666666666665` for 8 / 3. The R version string is shown as
  `R version 4.x.x (…)` because the real value depends on the day it is run.
- In an R notebook, a value that is printed shows as `[1] "numeric"`, while a
  value left on a line by itself (`class(x)`, `getwd()`) is shown by the
  notebook as `'numeric'`. The chapters follow that distinction. It was not
  checked against a live Colab session; if a live run shows otherwise, the
  strings are the `out` entries in chapters 2, 4, 7 and 8.

## Checking frames

```bash
node tools/stills.mjs Week2Lesson out/w2 0.5 3000,3600,4200 .cache/w2bundle
```

Frame = second × 30. Set `REBUNDLE=1` after changing code.
