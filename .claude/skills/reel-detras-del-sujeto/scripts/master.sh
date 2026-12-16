#!/usr/bin/env bash
# Deja el audio a -14 LUFS (Instagram) sin tocar la imagen. Uso: bash master.sh render.mp4 final.mp4
set -e
ffmpeg -v error -y -i "$1" -c:v copy -af "loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.8:level=false:attack=1" -c:a aac -b:a 192k -ar 48000 "$2"
ffmpeg -hide_banner -i "$2" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
