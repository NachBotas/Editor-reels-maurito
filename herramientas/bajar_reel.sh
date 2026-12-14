#!/usr/bin/env bash
# Baja un reel de Instagram (o YouTube/TikTok) para analizarlo: bash herramientas/bajar_reel.sh URL salida.mp4
set -e; yt-dlp -q -f "bv*+ba/b" --merge-output-format mp4 -o "${2:-reel.mp4}" "$1"; echo "listo: ${2:-reel.mp4}"
