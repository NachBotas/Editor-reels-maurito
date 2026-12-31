#!/usr/bin/env bash
# uso: bash preparar_fx.sh /ruta/sfx_pack_real /ruta/fx   -> convierte los 9 sonidos del pack de Nacho que usa final.sh
set -e; SP=$1; O=$2; mkdir -p "$O"
for p in "Parte 1/Finger Snap:finger_snap" "Parte 1/Woosh:woosh" "Parte 2/Sun Shine:sun_shine" "Parte 1/UI Riser:ui_riser" "Parte 2/Deep Woosh:deep_woosh" "Parte 2/Sun shine 2:sun_shine_2" "Outro logo Instagram:outro_logo_instagram" "Parte 2/Hit & Shattered:hit_shattered" "Parte 1/Riser:riser"; do
  ffmpeg -v error -y -i "$SP/${p%%:*}.wav" -ac 2 -ar 48000 "$O/${p##*:}.wav"; done; ls "$O"
