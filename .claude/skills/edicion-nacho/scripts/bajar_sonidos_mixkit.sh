#!/usr/bin/env bash
# Baja los sonidos extra de Mixkit (licencia gratis de Mixkit: uso comercial, sin crédito; no se redistribuyen sueltos,
# por eso no están en el repo) y los deja normalizados en la carpeta fx/ del proyecto.
# Uso: bash bajar_sonidos_mixkit.sh proyecto/public/fx
set -e; D="$1"; mkdir -p "$D"; T=$(mktemp -d)
for x in 1124:bubble_click 2568:interface_click 1117:classic_click 1120:box_check_click 3124:tech_select 3005:pop_whoosh 168:air_sweep 166:small_sweep 1464:quick_swoosh 3115:fast_swoosh; do
  id=${x%%:*}; n=${x##*:}
  curl -sSfL -A "Mozilla/5.0" -o "$T/$n.mp3" "https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3"
  ffmpeg -v error -y -i "$T/$n.mp3" -ar 48000 -ac 2 -af "afade=t=in:d=0.008,loudnorm=I=-20:TP=-3,alimiter=limit=0.7:level=disabled" "$D/$n.wav"
  echo "ok $n"
done
