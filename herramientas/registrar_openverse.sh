#!/usr/bin/env bash
# Registra una clave gratis de Openverse (sube los límites de búsqueda). Uso: bash herramientas/registrar_openverse.sh TU_MAIL
# Guarda client_id y client_secret en trabajo/openverse_credenciales.json (no se sube a GitHub) y no los muestra.
# Después hay que tocar el link del mail de verificación que manda Openverse.
set -e
[ -z "$1" ] && { echo "Falta el mail: bash herramientas/registrar_openverse.sh tu@mail.com"; exit 1; }
cd "$(dirname "$0")/.."; mkdir -p trabajo
N="reel-sfx-tool-$(date +%s)$RANDOM"
code=$(curl -sS -A "reel-editor/1.0" -H "Content-Type: application/json" -X POST "https://api.openverse.org/v1/auth_tokens/register/" \
  -d "{\"name\":\"$N\",\"description\":\"Busqueda de efectos de sonido libres para edicion de videos cortos\",\"email\":\"$1\"}" \
  -o trabajo/openverse_credenciales.json -w "%{http_code}")
chmod 600 trabajo/openverse_credenciales.json
if [ "$code" = "201" ] || [ "$code" = "200" ]; then echo "Listo: clave guardada en trabajo/openverse_credenciales.json. Revisá tu mail y tocá el link de verificación."; else echo "Openverse respondió $code:"; cat trabajo/openverse_credenciales.json; fi
