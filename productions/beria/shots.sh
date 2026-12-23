#!/bin/bash
# shots.sh film : list of cut times (seconds) for a reel, low-res decode
ffmpeg -v info -nostats -threads 1 -i assets/film/$1 -an -vf "scale=160:120,select='gt(scene,0.22)',metadata=print:key=lavfi.scene_score:file=cache/cuts/$1.raw" -f null - 2>/dev/null
grep -oE 'pts_time:[0-9.]+' cache/cuts/$1.raw | cut -d: -f2 > cache/cuts/$1.txt; wc -l cache/cuts/$1.txt
