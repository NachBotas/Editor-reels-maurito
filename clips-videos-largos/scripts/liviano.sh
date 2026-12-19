#!/usr/bin/env bash
# liviano.sh in.mp4 out.mp4 -> mismo video en 2 pasadas para que pese ~6,7 MB (límite del conector de Drive)
in=$(realpath "$1"); out=$(realpath -m "$2"); T=6700000
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
vb=$(python3 -c "print(int(($T*8/$d - 112000)/1000))")
cd "$(dirname "$out")"
ffmpeg -v error -y -i "$in" -c:v libx264 -preset slow -b:v ${vb}k -pass 1 -passlogfile pl_$$ -an -f mp4 /dev/null && \
ffmpeg -v error -y -i "$in" -c:v libx264 -preset slow -b:v ${vb}k -maxrate $((vb*2))k -bufsize $((vb*2))k -pass 2 -passlogfile pl_$$ -c:a aac -b:a 112k -movflags +faststart -f mp4 "$out.tmp" && mv "$out.tmp" "$out"   # aparece recién cuando está completo
rm -f pl_$$*
echo "$(basename "$out") ${vb}kbps $(du -k "$out" | cut -f1)KB"
