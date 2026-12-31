#!/usr/bin/env bash
# Pone un video horizontal (ej. scroll de llamadas) como tarjeta redondeada con sombra arriba del reel ya exportado.
# Uso: bash tarjeta_video.sh reel.mp4 clip.mp4 segundo_de_entrada salida.mp4 [crop=W:H:X:Y del clip] [velocidad clip, def. 1.6]
# El segundo de entrada es el del reel FINAL (si va a 1,1x: tiempo_base / 1.1, unos 0,3 s antes de la palabra).
set -e
IN="$1"; CLIP="$2"; T="$3"; OUT="$4"; CROP=${5:-iw:ih:0:0}; SP=${6:-1.6}
TMP=$(mktemp -d); W=${CW:-800}; H=$((W*654/800)); X=${CX:-100}; Y=${CY:-110}; CD=${CD:-3.6}   # CD: cuánto dura la tarjeta en pantalla   # CW/CX/CY: tarjeta más chica y en otra posición (selfie con la cara grande: CW=540 CX=230 CY=130)
python3 - "$TMP" $W $H <<'PY'
import sys
from PIL import Image, ImageDraw, ImageFilter
d=sys.argv[1]; W,H,R,P=int(sys.argv[2]),int(sys.argv[3]),30,40
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),R,fill=255); m.save(d+'/mask.png')
s=Image.new('RGBA',(W+2*P,H+2*P),(0,0,0,0)); a=Image.new('L',s.size,0)
ImageDraw.Draw(a).rounded_rectangle((P,P+12,P+W,P+H+12),R,fill=150); s.putalpha(a.filter(ImageFilter.GaussianBlur(18))); s.save(d+'/shadow.png')
PY
ffmpeg -v error -y -i "$CLIP" -loop 1 -i $TMP/mask.png -loop 1 -i $TMP/shadow.png -filter_complex "[0:v]crop=$CROP,setpts=PTS/$SP,fps=30,scale=$W:$H:flags=lanczos,format=rgba[v];[1:v]format=gray[m];[v][m]alphamerge[c];[2:v]format=rgba[s];[s][c]overlay=40:40:shortest=1,trim=0:$CD,setpts=PTS-STARTPTS,fade=in:st=0:d=0.25:alpha=1,fade=out:st=$(echo "$CD - 0.3" | bc):d=0.3:alpha=1" -an -t $CD -c:v qtrle $TMP/card.mov
ffmpeg -v error -y -i "$IN" -itsoffset "$T" -i $TMP/card.mov -filter_complex "[0:v][1:v]overlay=$X:$Y:eof_action=pass" -c:v libx264 -crf 21 -preset medium -c:a copy -movflags +faststart "$OUT"
rm -rf $TMP; echo "ok $OUT"
