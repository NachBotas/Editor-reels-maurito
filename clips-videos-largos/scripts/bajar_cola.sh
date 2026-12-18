#!/usr/bin/env bash
# Baja en orden los links de cola.txt ("nombre link"), uno por vez. Se puede agregar líneas mientras corre.
Q="${1:-$PWD}"   # carpeta de trabajo con cola.txt (privada, fuera del repo)
while true; do
  L=$(while read n u; do [ -f "$Q/$n/call.mp4" ] || { echo "$n $u"; break; }; done < $Q/cola.txt)
  [ -z "$L" ] && { sleep 20; continue; }
  set -- $L; mkdir -p $Q/$1; (cd $Q/$1 && timeout 1500 yt-dlp -q --no-warnings -o "call.%(ext)s" "$2" > dl.log 2>&1); echo "$(date +%T) $1 $(ls -la $Q/$1/call.mp4 2>&1 | awk '{print $5}')" >> $Q/cola.log
done
