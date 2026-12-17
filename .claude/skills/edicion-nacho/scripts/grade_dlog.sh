#!/usr/bin/env bash
# Corrección de color natural para DJI D-Log (Osmo Pocket). La que aprobó Nacho ("grade 7").
# Uso: bash grade_dlog.sh entrada.mp4 salida.mp4 [inicio_s] [duracion_s]
set -e
IN="$1"; OUT="$2"; SS=${3:+-ss $3}; DUR=${4:+-t $4}
ffmpeg -v error -y $SS -i "$IN" $DUR -vf "scale=1080:1920:flags=lanczos,format=gbrp16le,curves=all='0/0.02 0.07/0.04 0.22/0.22 0.42/0.5 0.65/0.76 0.88/0.92 1/0.97',eq=saturation=1.3:contrast=1.02,colorbalance=rs=-0.03:bs=0.04:rm=0.03:bm=-0.02:rh=0.04:bh=-0.03,vignette=PI/7,format=yuv420p,fps=30" \
  -c:v libx264 -crf 14 -preset medium -c:a pcm_s16le -ar 48000 "$OUT"
