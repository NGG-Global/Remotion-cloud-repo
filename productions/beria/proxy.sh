#!/bin/bash
# proxy.sh: frame-accurate, short-GOP, silent working copies of every reel, then cut detection on the copy
cd "$(dirname "$0")"; one(){ f=$1; n=$(basename "${f%.*}"); o=assets/proxy/$n.mp4; [ -f "$o" ] && exit 0
r=$(ffprobe -v error -select_streams v -show_entries stream=avg_frame_rate -of csv=p=0 "$f" | head -1 | tr -d ,); [ $n = lenin ] && r=30
nice ffmpeg -v error -y -threads 1 -i "$f" -an -vf "yadif=deint=interlaced,fps=$r,setpts=N/($r)/TB" -r $r -c:v libx264 -threads 2 -preset ultrafast -crf 15 -g 12 -pix_fmt yuv420p "$o.t.mp4" && mv "$o.t.mp4" "$o" && python3 shots.py ../proxy/$n.mp4; }
export -f one; ls -S assets/film/*.{mpeg,mpg} | xargs -P3 -I{} bash -c 'one {}'
echo PROXY DONE
