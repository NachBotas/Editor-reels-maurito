#!/usr/bin/env bash
# Exporta el reel de plantilla-reel/ y deja el audio en -14 LUFS: bash herramientas/render.sh salida.mp4
set -e; cd "$(dirname "$0")/../plantilla-reel"
B=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1)
npx remotion render src/index.ts Reel out/raw.mp4 ${B:+--browser-executable=$B} --crf=16 --concurrency=4 --log=error
ffmpeg -v error -y -i out/raw.mp4 -c:v copy -af "loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.82:level=false" -ar 48000 -c:a aac -b:a 256k "${1:-out/final.mp4}"
echo "listo: ${1:-out/final.mp4}"
