# Clips de llamadas de Fathom (formato aprobado por Nacho)

Formato: fondo negro 1080×1920, título fijo arriba (blanco + palabra clave amarilla),
la llamada en una franja horizontal, subtítulos chicos amarillos itálica con borde negro,
voz sola a −14 LUFS. 30–60 s (máximo ~1 min).

## Qué clips sirven
- Solo momentos que **aportan valor**: un insight, romper una creencia o marcar una mala práctica.
  Consejos genéricos u obvios (ej. "hacé las preguntas en orden cronológico") NO.
- **Siempre con el contexto antes**: que se entienda de qué se habla (la pregunta del alumno,
  la situación) aunque sea en una frase.
- Solo el cuadro de Nacho, nunca la cara de los prospectos/alumnos.

## Ritmo
- Cortes dinámicos: se sacan silencios (>0,32 s), muletillas y repeticiones.
  `clips_render_lote.py` lo hace solo a partir del texto corregido (`txt`): queda solo lo que está en el texto.
- Zoom suave alternado (1,0 ↔ 1,08) en los cortes, como mucho cada ~3 s, para tapar el salto.

## Calidad
- **Nada de reescalado con IA** (Real-ESRGAN y similares): queda "como pincelada". Solo lanczos + unsharp leve.

## Pasos
1. Bajar la llamada con el link `fathom.video/share/...` (`yt-dlp`). Los `/calls/` piden login.
2. Leer la transcripción de Fathom (conector) y elegir momentos.
3. Tiempos exactos: `clips_ventanas_fw.py call.mp4 a-b ...` con `MOD=medium` (faster-whisper).
4. Escribir `clips.json` (n, a, b, t con *clave*, crop del cuadro de Nacho, w, txt corregido).
5. `clips_render_lote.py carpeta` → usa `clip_fathom.py render`.

Recortes típicos (grabación 1280×720 de Meet): pantalla compartida `952,110,284,148`;
vista en grilla: medir el borde del cuadro (ej. `24,232,630,308` o `22,206,618,330`).

Subir a Drive: el conector acepta hasta ~7 MB por archivo.
