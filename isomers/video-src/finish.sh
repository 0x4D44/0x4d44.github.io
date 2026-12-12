#!/bin/sh
# Web export and poster. Reuse the compressed picture for narration edits.
set -eu
nice -n 19 ffmpeg -nostdin -v error -y -i .scratch/shot--1.jpg -vf scale=1280:720 -frames:v 1 -q:v 3 isomers/poster.jpg
if [ ! -f .scratch/web.mp4 ] || [ .scratch/picture.mp4 -nt .scratch/web.mp4 ]; then
  nice -n 19 ffmpeg -nostdin -v error -y -i .scratch/picture.mp4 -an \
    -c:v libx264 -threads 6 -crf 21.5 -preset slow -pix_fmt yuv420p -g 60 -maxrate 3500k -bufsize 6000k \
    .scratch/compressed.mp4
  mv .scratch/compressed.mp4 .scratch/web.mp4
fi
nice -n 19 ffmpeg -nostdin -v error -y -i .scratch/web.mp4 -i .scratch/mix.wav \
  -i isomers/isomers.en.vtt -i .scratch/chapters.txt -map 0:v -map 1:a -map 2:s -map_chapters 3 -map_metadata 3 \
  -c:v copy -c:a aac -b:a 160k -af volume=-0.7dB -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 \
  -movflags +faststart isomers/isomers.mp4
