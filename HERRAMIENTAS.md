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

## Sonidos libres: Openverse
`python3 -I herramientas/buscar_sfx_openverse.py "whoosh" [--bajar 6] [--dest carpeta] [--max-seg 2.5] [--licencias cc0]`
Busca en Openverse (api.openverse.org, sonidos de Freesound y otros con licencia libre). No necesita instalar nada ni clave
(sin clave: 20 resultados por búsqueda y límite de pedidos). Para subir los límites: `bash herramientas/registrar_openverse.sh TU_MAIL` (guarda la clave en `trabajo/`, que no se sube) y tocar el link del mail de verificación; la herramienta la usa sola. Baja en WAV 48 kHz con pico a −3 dB, anota créditos en `creditos.txt`
y avisa si un sonido tiene varios golpes (no usar). Por defecto solo CC0 (sin crédito); con `cc0,by` hay que dar crédito a los CC-BY.
Ojo: para los reels Nacho prefiere su pack; esto es para buscar algo puntual.

## Tapar datos sensibles en capturas (historias / comprobantes)
`python3 herramientas/tapar_datos.py captura.jpg salida.jpg trabajo/historias_tapado_cfg.json NOMBRE`
Lee la captura línea por línea con OCR (instalar `apt-get install -y tesseract-ocr tesseract-ocr-spa`) y tapa con cajas finitas color rojo apagado (168,74,70): apellidos (lista privada en `trabajo/`), mails (quedan 2 letras y el dominio), teléfonos (últimos 4), CUIT/CUIL/CBU/CVU, cuentas, N° de operación, códigos y nombres de empresas como Prestigio Pagos / Abunda Prospera. Los montos quedan visibles. Siempre revisar el resultado a ojo y agregar cajas a mano (`boxes`) donde el OCR no llegó. Para historias: pegar en lienzo negro 1080×1920 y nombrar en orden mezclado.

- Reglas acordadas con Nacho (dic 2026): en CUIT/CUIL, CBU/CVU, cuentas y números de operación se tapan **solo los últimos 4 números** ("no te vuelvas loco tapando todo"); en códigos alfanuméricos (COELSA, identificación) la segunda mitad; las fechas no se tapan. "Vexicom" siempre queda "Vexi" + tapado (también "Ecom" y la mitad de "Growing ML"), por el socio. Apellidos, mails (parcial), teléfonos (últimos 4) y nombres de empresas, como siempre.
