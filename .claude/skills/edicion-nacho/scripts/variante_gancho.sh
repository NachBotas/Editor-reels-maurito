#!/usr/bin/env bash
# Variante de gancho para trial reels: re-exporta solo el arranque con otro gancho y lo empalma sobre el reel final.
# Uso: bash variante_gancho.sh proyecto spec_variante.json corte_s reel_final.mp4 salida.mp4 [velocidad 1.1]
# corte_s = primer corte de cámara (en segundos del original, sin acelerar) después del gancho: ahí se empalma.
set -e
DIR=$(cd "$1" && pwd); SPEC="$2"; CUT=$3; FIN="$4"; OUT="$5"; V=${6:-1.1}
H=$(cd "$(dirname "$0")" && pwd)
B=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
N=$(python3 -c "print(round($CUT*30)-1)")
cd "$DIR"; mkdir -p out
python3 "$H/gen.py" "$SPEC" src/Main.tsx >/dev/null
sed -i "/staticFile('musica.mp3')/d" src/Main.tsx
npx remotion render src/index.ts Reel out/hook.mp4 --frames=0-$N --browser-executable=$B --crf=16 --concurrency=4 --muted --log=error
ffmpeg -v error -y -i out/hook.mp4 -an -vf "setpts=PTS/$V,fps=30" -c:v libx264 -crf 16 -preset medium out/hook_v.mp4
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/hook_v.mp4)
ffmpeg -v error -y -i out/hook_v.mp4 -i "$FIN" -filter_complex "[1:v]trim=start=$T,setpts=PTS-STARTPTS[r];[0:v][r]concat=n=2:v=1:a=0[v]" -map "[v]" -map 1:a -c:v libx264 -crf 16 -preset medium -c:a copy -shortest "$OUT"
echo "ok $OUT"
