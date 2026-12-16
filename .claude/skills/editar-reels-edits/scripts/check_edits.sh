#!/usr/bin/env bash
# Comprueba que todo está listo para controlar Edits para Mac desde Claude.
ok(){ echo "OK  $1"; }
ko(){ echo "NO  $1 -> $2"; }

if [ "$(uname -s)" = "Darwin" ] && [ "$(uname -m)" = "arm64" ]; then ok "Mac con Apple silicon"; else ko "No es un Mac con Apple silicon" "Edits para Mac no funciona aqui"; fi
if ls /Applications | grep -qi "^Edits"; then ok "Edits instalado"; else ko "No encuentro Edits en Aplicaciones" "instalalo"; fi
if pgrep -qif "Edits"; then ok "Edits abierto"; else ko "Edits esta cerrado" "abrelo y deja la ventana abierta"; fi

URL="${EDITS_MCP_URL:-http://127.0.0.1:19501/mcp}"
CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$URL")
if [ "$CODE" != "000" ]; then ok "Servidor de automatizacion responde ($CODE)"; else ko "El servidor no responde" "Edits > Ajustes > Automation > Enable Automation Server"; fi

if command -v insta-edits >/dev/null; then ok "insta-edits instalado"; insta-edits doctor || true
else echo "--  insta-edits (CLI) no esta. Con el plugin es normal; para diagnostico: pipx install insta-edits"; fi

if command -v claude >/dev/null; then claude mcp list 2>/dev/null | grep -i edits || echo "--  edits no sale en claude mcp list (con el plugin, compruebalo con /mcp)"; fi

if [ -d "$HOME/Movies" ]; then ok "Carpeta Peliculas: $HOME/Movies"; else ko "No existe ~/Movies" "creala"; fi
