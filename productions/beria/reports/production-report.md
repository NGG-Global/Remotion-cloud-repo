# Lavrentiy Beria (Pnei Haroa): production report

**File:** `renders/beria-720p.mp4` (master, 912 MiB, not in git)
**SHA-256:** `5866b0600fb5dc8ac7654aeb49cdb0638166ab656981f4de204d9af361afc750`

**Delivered copy:** `renders/beria-720p-delivery.mp4` (369.5 MiB, about 2.3 Mb/s picture), a smaller encode of the same edit made because the transfer limit is 400 MiB. Same checks passed.
**SHA-256:** `de71d6fd3175e8831af1d0f244b4c38cbcb6919ed84925b3770f39b8916dc089`

| | |
|---|---|
| Length | 21:03.2 (30,317 frames; narration is 1,263.18 s) |
| Picture | 1280x720, 24 fps, H.264 High, yuv420p, BT.709, about 5.9 Mb/s |
| Sound | AAC 48 kHz mono, supplied narration only |
| Edit | 273 shots, mean 4.6 s, longest 21.5 s |
| Screen time | about 702 s archive film, 311 s photographs and documents, 250 s original animation |
| Assets | 52, listed with source, rights basis, checksum and placement in `assets/ledger.json` |
| Render | 632 s for the first full build of 24 segments; 109 s for the correction pass (21 segments from cache, 3 re-rendered). Animation renders are not included. |

## Checks on the final file
- Every frame decodes; the count equals the edit list.
- Narration compared with the supplied file at six points: 0 ms offset, correlation 1.0.
- No frozen picture. One dark hold, 440.6-441.8 s, is the intended start of the "Count" animation.
- 74 abrupt changes inside footage were flagged. A sample from each affected shot was viewed: camera movement, fast action, or cuts already present in the source reel.
- Contact sheets of the whole film (one frame every two seconds) were reviewed. The film was not watched in real time with sound.

## Confirm before publication
| Asset | Reason |
|---|---|
| `bier` (photograph, Stalin lying in state) | Commons page credits TopFoto; no US rights tag |
| `gazdiev` (photograph, 1944 deportation) | Photographer unknown; no US rights tag |
| `katyn` (film) | CC0 tag on archive.org; original production rights not confirmed |
| `funeral` (film) | CC0 claimed by the uploader; not independently confirmed |

The PD-Russia-1996 photographs (Beria portraits, 1935 group, 1931 family) rest on the Wikimedia Commons rights statements. This is not legal advice.

## What the pictures do and do not show
- Soviet footage from the 1920s to 1950 is used for period and atmosphere. It does not show the specific events narrated. No authentic Gulag footage was obtained; labour scenes are other footage.
- Nuclear footage is American and stands in for the Soviet bomb programme.
- The Lubyanka photograph dates from 1983.
- Speakers at the 1953 funeral and figures on the 1950 tribune were not identified, apart from Stalin.
- Medical scenes under the Doctors' Plot passage come from "Man with a Movie Camera" (1929).
- Maps are schematic: camp points and deportation routes are approximate and the borders are modern.
- The animated encyclopedia pages are illustrations, not facsimiles.
- Some reels survive online only as low-bitrate files; compression blocks are visible, for example in the crowd shot at 2:28 (`lenin`).
- Two shots reuse part of an earlier shot (potsdam at 19:02, mayday50 at 20:48).
- Lettering in the picture belongs to the original documents and footage. No titles or captions were added.

## Not obtained
Wikimedia rate limits stopped further photograph downloads, including one of Yezhov.

## Rebuild
Source media must be restored from the ledger first; `cut.py check` lists anything missing.
`node anim.mjs` (animation), `bash proxy.sh` (MPEG proxies), `bash build.sh` (film), `python3 qc.py renders/beria-720p.mp4` (checks).
