#!/usr/bin/env bash
# Look "cine pastel" (Nacho, dic 2026): menos digital. Negros apenas lavados, luces que caen suave, color un poco más apagado,
# sombras frías y luces cálidas apenas, una pizca de desenfoque (le saca lo filoso del celular) y grano fino.
# Uso igual que grade_dlog.sh: GRADE=grade_pastel.sh python3 build_base.py ...
set -e
IN="$1"; OUT="$2"; SS=${3:+-ss $3}; DUR=${4:+-t $4}
ffmpeg -v error -y $SS -i "$IN" $DUR -vf "scale=1080:1920:flags=lanczos,format=gbrp16le,curves=all='0/0.055 0.2/0.215 0.5/0.5 0.8/0.775 1/0.935',colorbalance=rs=-0.03:gs=0.0:bs=0.035:rm=-0.008:bm=0.008:rh=0.018:gh=0.006:bh=-0.02,vibrance=intensity=0.08,eq=saturation=0.94:contrast=0.97,format=yuv420p,gblur=sigma=0.45,noise=alls=5:allf=t,fps=30" \
  -c:v libx264 -crf 14 -preset medium -c:a pcm_s16le -ar 48000 "$OUT"
