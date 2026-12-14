# Herramientas que usamos

| Qué | Para qué | Dónde vive | Cómo se recupera en una máquina nueva |
|---|---|---|---|
| **Remotion 4.0.542** | Armar y exportar los reels animados | `plantilla-reel/` | `bash instalar.sh` |
| **ffmpeg** | Cortar, convertir, mezclar, volumen a −14 LUFS | sistema | `bash instalar.sh` |
| **Whisper** (OpenAI, vía transformers) | Transcribir audios y videos | `.venv` | `bash instalar.sh` · `herramientas/transcribir.py` |
| **SpeechBrain ECAPA** | Comparar voces (detectar qué voz de ElevenLabs usa un reel) | `.venv` | `bash instalar.sh` · `herramientas/comparar_voz.py` |
| **yt-dlp** | Bajar reels de Instagram/TikTok/YouTube para analizarlos | `.venv` | `bash instalar.sh` · `herramientas/bajar_reel.sh` |
| **three.js** | Estilo 3D low-poly (PS2) de las muestras | `estilos-animacion/` | `bash instalar.sh` |
| **ElevenLabs** (plan Starter, 40.000 caracteres/mes ≈ 55 reels) | Voz en off con tiempos por palabra | clave guardada en el entorno de Claude Code (nunca en el repo) | ya está; si falta, Claude la pide con el formulario seguro |
| Voz fija **Nahuel** | Voz argentina de los reels | ElevenLabs `AYsCmpDhPcHnzDaY1aUt` | — |
| **Skill videos-explicativos** (Viegas Estudio) | Método de guion + efectos de sonido + música | `.claude/skills/videos-explicativos/` | se carga sola al abrir el repo |
| **Earshot** | Sonidos de aviso de Claude Code (no es para los videos) | plugin de tu cuenta de claude.ai | ya está instalado en tu cuenta |
| OmniVoice (motor de Voice Studio) | Voz gratis (licencia no comercial) | opcional | `OMNIVOICE=1 bash instalar.sh` · voz fija en `estilos-animacion/remotion-prueba/voz/` |
| Demucs | Separar la voz del ruido (limpieza de voz) | opcional | `.venv/bin/pip install demucs` |
| Blender (bpy) | Prueba 3D, descartada por lenta sin placa de video | — | `pip install bpy` |
