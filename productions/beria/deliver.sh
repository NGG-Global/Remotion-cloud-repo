#!/bin/bash
# deliver.sh: smaller encode of the finished segments (under the 500 MiB transfer limit) with the same narration track
set -e; cd "$(dirname "$0")"; mkdir -p cache/small
ls scenes/part_??.mp4 | xargs -P4 -I{} sh -c 'o=cache/small/$(basename {}); [ "$o" -nt {} ] || { ffmpeg -v error -nostdin -y -threads 1 -i {} -an -c:v libx264 -threads 1 -preset fast -crf 23.5 -tune grain -color_primaries bt709 -color_trc bt709 -colorspace bt709 -video_track_timescale 12288 -f mp4 $o.tmp && mv $o.tmp $o; }'
for f in cache/small/part_??.mp4; do echo "file '$PWD/$f'"; done > cache/small/list.txt
ffmpeg -v error -nostdin -y -f concat -safe 0 -i cache/small/list.txt -i renders/beria-720p.mp4 -map 0:v -map 1:a -c copy -movflags +faststart -video_track_timescale 12288 renders/beria-720p-delivery.mp4
echo DELIVERY DONE
