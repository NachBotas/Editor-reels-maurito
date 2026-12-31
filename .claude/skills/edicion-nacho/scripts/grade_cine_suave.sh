#!/usr/bin/env bash
# Color "cine suave" aprobado por Nacho (dic 2026) para cámara/celular en Rec.709:
# solo corrección: un poco más de intensidad, altas luces un poco más bajas y orange-teal apenas. Sin suavizar piel ni subir contraste.
# Con luz de interior muy cálida queda así (sin calentar medios); en luz neutra se puede volver a rm=0.012:bm=-0.012 y vibrance 0.18.
# Uso igual que grade_dlog.sh: GRADE=grade_cine_suave.sh python3 build_base.py ...
set -e
IN="$1"; OUT="$2"; SS=${3:+-ss $3}; DUR=${4:+-t $4}
ffmpeg -v error -y $SS -i "$IN" $DUR -vf "scale=1080:1920:flags=lanczos,format=gbrp16le,curves=all='0/0.015 0.25/0.245 0.5/0.49 0.75/0.73 1/0.96',colorbalance=rs=-0.025:gs=0.005:bs=0.03:rm=-0.012:bm=0.01:rh=0.0:bh=-0.005,vibrance=intensity=0.12,eq=saturation=1.04:contrast=0.98,format=yuv420p,fps=30" \
  -c:v libx264 -crf 14 -preset medium -c:a pcm_s16le -ar 48000 "$OUT"
