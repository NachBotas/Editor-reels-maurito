#!/usr/bin/env bash
# Corrección de color natural para selfie de celular (Rec.709, luz cálida de interior).
# Baja un poco el amarillo de la lámpara, suma contraste y vida sin pasarse. Uso igual que grade_dlog.sh.
set -e
IN="$1"; OUT="$2"; SS=${3:+-ss $3}; DUR=${4:+-t $4}
ffmpeg -v error -y $SS -i "$IN" $DUR -vf "scale=1080:1920:flags=lanczos,format=gbrp16le,curves=all='0/0 0.06/0.045 0.5/0.5 0.94/0.96 1/1',colorbalance=rm=-0.02:bm=0.03:rh=-0.03:bh=0.04,vibrance=intensity=0.12,eq=saturation=1.04:contrast=1.04,vignette=PI/8,format=yuv420p,fps=30" \
  -c:v libx264 -crf 14 -preset medium -c:a pcm_s16le -ar 48000 "$OUT"
