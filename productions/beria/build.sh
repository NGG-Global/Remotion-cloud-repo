#!/bin/bash
# build.sh: render changed segments, join them without re-encoding, add the untouched narration
set -e; cd "$(dirname "$0")"; N=24; mkdir -p renders; t0=$(date +%s)
seq 0 $((N-1)) | xargs -P4 -I{} python3 cut.py part {} $N
for i in $(seq 0 $((N-1))); do printf "file '%s/scenes/part_%02d.mp4'\n" "$PWD" $i; done > scenes/list.txt
ffmpeg -v error -y -f concat -safe 0 -i scenes/list.txt -i source-audio/beria.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -video_track_timescale 12288 renders/beria-720p.mp4
echo "BUILD DONE $(( $(date +%s)-t0 ))s"
