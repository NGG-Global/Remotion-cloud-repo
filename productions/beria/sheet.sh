#!/bin/bash
# sheet.sh file step : quick contact sheets via keyframe-only decode
f=assets/film/$1; ffmpeg -v error -y -skip_frame nokey -i $f -vf "fps=1/$2:round=down,scale=192:144,drawtext=text='%{pts\:hms}':fontsize=15:fontcolor=yellow:box=1:boxcolor=black,tile=10x11" -q:v 4 cache/sheets/$1.%d.jpg
