#!/usr/bin/env bash
# Exporta un reel terminado: imagen sin música -> velocidad 1,1x -> mezcla voz + efectos + música -> master.
# Uso: bash exportar.sh carpeta_proyecto pista_musica.mp3 salida.mp4 [inicio_musica_s] [BED dB debajo de la voz, def. 6] [velocidad: 1.1 o 1, def. 1.1]
set -e
DIR=$(cd "$1" && pwd); M="$2"; OUT="$3"; SS=${4:-0}; export BED=${5:-6} BIN=0
V=${6:-1.1}
H=$(cd "$(dirname "$0")" && pwd)
B=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
cd "$DIR"; mkdir -p out
sed -i "/staticFile('musica.mp3')/d" src/Main.tsx   # la música se mezcla aparte
npx remotion render src/index.ts Reel out/raw.mp4 --browser-executable=$B --crf=16 --concurrency=4 --muted --log=error
npx remotion render src/index.ts Reel out/nomus.wav --codec=wav --browser-executable=$B --log=error
ffmpeg -v error -y -i out/raw.mp4 -an -vf "setpts=PTS/$V,fps=30" -c:v libx264 -crf 16 -preset medium out/rapido.mp4
ffmpeg -v error -y -i out/nomus.wav -af "atempo=$V" -ar 48000 out/voz11.wav
bash "$H/musica_mix.sh" out/rapido.mp4 out/voz11.wav "$M" "$SS" "$OUT"
