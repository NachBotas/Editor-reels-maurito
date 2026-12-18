#!/usr/bin/env bash
# Deja lista una máquina nueva para hacer reels: bash instalar.sh
# Instala: ffmpeg · Remotion (plantilla-reel) · three.js (estilos) · Whisper + SpeechBrain + yt-dlp (Python en .venv)
# Opcional: OMNIVOICE=1 bash instalar.sh  → también la voz gratis de Voice Studio (pesado, ~2 GB)
set -e
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
fc-list | grep -q "Nimbus Sans" || { apt-get update -qq && apt-get install -y -qq fonts-urw-base35; }
# Inter: títulos y subtítulos de los clips de videos largos
[ -f /usr/share/fonts/opentype/inter/Inter-SemiBold.otf ] || { apt-get update -qq && apt-get install -y -qq fonts-inter; }
# Remotion
(cd plantilla-reel && npm ci --no-audit --no-fund --loglevel=error)
[ -f estilos-animacion/package.json ] && (cd estilos-animacion && npm install --no-audit --no-fund --loglevel=error) || true
# Python: Whisper (transcribir), SpeechBrain (comparar voces), yt-dlp (bajar reels)
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q --upgrade pip
.venv/bin/pip install -q torch torchaudio --index-url https://download.pytorch.org/whl/cpu
.venv/bin/pip install -q transformers speechbrain soundfile scipy numpy yt-dlp
# faster-whisper (aparte: tiempos por palabra para los clips de videos largos)
[ -x .venv-fw/bin/python ] || { python3 -m venv .venv-fw && .venv-fw/bin/pip install -q faster-whisper; }
[ "${OMNIVOICE:-0}" = 1 ] && .venv/bin/pip install -q omnivoice || true
ln -sf "$PWD/.venv/bin/yt-dlp" /usr/local/bin/yt-dlp 2>/dev/null || true
# Efectos y música del kit de guiones (si la skill está en el repo)
K=.claude/skills/videos-explicativos/musica
if [ -d "$K/sfx" ]; then
  mkdir -p plantilla-reel/public/sfx && find "$K/sfx" -name '*.wav' -exec cp {} plantilla-reel/public/sfx/ \;
  [ -f plantilla-reel/public/mus.wav ] || .venv/bin/python -I "$K/biblioteca.py" pista tech-1 60 plantilla-reel/public/mus.wav >/dev/null
fi
echo "Listo: Remotion, Whisper, SpeechBrain, yt-dlp y ffmpeg instalados."
