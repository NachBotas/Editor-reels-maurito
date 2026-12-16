# Variante Maurito sin recorte (la aprobada para editar rápido)

Mismo look que la skill (Helvetica/Nimbus Sans, colores sólidos azul `#38a6ff` / rojo `#ff3b30` / blanco con brillo suave,
letras que entran una por una con fade + desenfoque), pero **todo adelante, sin recortar a la persona**.
Suma: blanco y negro a 15 fps con grano en las palabras fuertes, sonidos suaves en cada palabra clave y música de fondo.

## Pasos
1. Transcribir el crudo por tomas (`tomas.py` de la skill, paso 1) y elegir la última toma limpia de cada frase.
   Sacar errores, repeticiones y frases que repiten una idea ya dicha. Objetivo: 60–80 s.
2. Escribir `cortes.json` = `[[inicio, fin], ...]` en segundos del crudo y armar la base:
   `python3 build_base.py crudo.mp4 cortes.json ed/` → `ed/base.mp4` (con color D-Log), `ed/cuts.json` (inicio de cada toma).
3. Tiempos de palabra: mapear los de la transcripción del crudo al timeline nuevo
   (`nuevo = inicio_toma_editada + (t_palabra - inicio_corte_con_margen)`); no hace falta volver a transcribir.
4. Escribir el spec (ver `gen.py`, línea 2):
   - `ph`: una frase cada 1,5–3 s. `top` = línea chica, `key` = palabra gigante (1–2 palabras), `k` = segundo exacto en que la dice,
     `bot`/`b` = línea chica de abajo opcional.
   - `neg: true` = rojo + golpe; `white: true` = el momento clave (blanco + riser), uno por video;
     `bw: true` = blanco y negro aunque no sea negativo; `nobw: true` evita blanco y negro seguidos.
   - Blanco y negro cada 3–7 s, nunca en tramos seguidos.
   - `sections`: cambios de bloque (whoosh suave). `music_from`/`music_vol` (0,16 ≈ 20 dB debajo de la voz).
5. `python3 gen.py spec.json proyecto/src/Main.tsx`. En `public/`: `base.mp4`, `voz.wav` (audio de base, 48 kHz),
   `fx/` (pack de Nacho) y `musica.mp3`.
6. Revisar fotos sueltas (`remotion still`), exportar y masterizar con `scripts/master.sh` (−14/−15 LUFS).

## Música
Estilo Iman Gadzhi: piano + cuerdas cinematográficas, suave, debajo de la voz todo el video, con fundido al inicio y al final.
No usar sus temas (tienen derechos). Usamos "pianomotive (with strings)" de X3nus (freesound, CC-BY):
**hay que poner el crédito en la descripción del posteo**: "Música: X3nus (freesound), CC-BY".
