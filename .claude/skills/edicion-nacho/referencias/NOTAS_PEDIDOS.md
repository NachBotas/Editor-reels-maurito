# Variante Maurito sin recorte (la aprobada para editar rápido)

Mismo look que la skill (Helvetica/Nimbus Sans, colores sólidos azul `#2a8be6` (idea) / **verde `#2fd27a` (lo positivo: plata, comisiones, gratis, dólares; `pos: true`)** / rojo `#ff3b30` / blanco, con brillo suave,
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

## Música (actualizado: ambiental tipo binaural)
Nacho pidió música "tipo binaural" y más regulada. Se exporta el video SIN música (borrar la línea de `musica.mp3` del Main.tsx),
se saca el audio de voz + efectos con `remotion render ... out/nomus.wav --codec=wav` (1 minuto) y se mezcla con
`bash musica_mix.sh video.mp4 nomus.wav pista.mp3 inicio_s salida.mp4`:
- cama ambiental 18 dB debajo de la voz (`BED=18`, se mide sola) + capa binaural muy suave (196/202 Hz, se nota con auriculares);
- la música baja sola cuando él habla (sidechain) y sube un poco en las pausas; fundido de entrada y salida;
- master a −14,5 LUFS, picos −2 dB.
Pista actual: "Dunes" de Andrewkn (freesound, CC0: no hace falta dar crédito), desde el segundo 40.

## Últimos pedidos de Nacho (dic 2026)
- **Velocidad 1,1×** (1,15 no respetaba las pausas) en todo el video: `setpts=PTS/1.1` en la imagen y `atempo=1.1` en voz + efectos (no cambia el tono).
- **Colores:** alternar azul (un poco más oscuro que antes) y verde para lo positivo; rojo para lo negativo.
- **Música:** la que pasa Nacho, más presente: `BED=7 BIN=0 bash musica_mix.sh ...` (7 dB debajo de la voz, sin capa binaural, con ducking).
  Ojo: si es un tema comercial, Instagram puede silenciarlo; la alternativa es exportar sin música y elegirlo en Instagram.
- **Zoom por video** (`"zoom": [[z0,z1],[z0,z1]]` en el spec): si se ve la pierna/piel, 1,2–1,32 con centro en y=600. Los textos NO se agrandan con el zoom.
- **Tamaño de textos** (palabra grande máx. 225 px, línea chica máx. 64 px; 190/54 le quedó chico a Nacho) para no tapar la cara; altura por video con `"y": [a, b]`.
- **Íconos** (`"ic": ["laptop", ...]` en la frase, opcional `"ict"` = segundo): tarjeta de vidrio arriba de la cabeza, set Phosphor (MIT, carpeta `iconos/`), en 8–10 ideas clave por video.
- **Voz más fuerte:** compresión suave + presencia en 3,2 kHz; master −12/−14 LUFS, picos −1,5 dB.

## Gráficos de vidrio (campo `g` en cada frase del spec)
Van arriba de la cabeza, en una tarjeta de vidrio, y se van con la frase. Usarlos en los momentos de plata o de resultados (2–3 por video), el resto con íconos.
- Línea que sube: `{"type":"line","dir":"up","label":"por mes","to":6000,"pre":"US$"}` (`to` es opcional: contador que sube mientras se dibuja la línea).
- Línea que baja (riesgo, pérdida, va en rojo): `{"type":"line","dir":"down","label":"trading / e-commerce"}`.
- Barras que crecen: `{"type":"bars","vals":[100,200,300],"labels":["US$100","US$200","US$300"],"label":"por venta"}`; con `"to":1000,"pre":"US$"` suma un contador.
- No inventar cifras: usar solo números que dice el video.

## Íconos
Phosphor Icons (phosphoricons.com, licencia MIT, gratis para uso comercial, sin crédito). Estilo "fill". Para sumar uno: `https://raw.githubusercontent.com/phosphor-icons/core/main/assets/fill/<nombre>-fill.svg` → guardarlo en `iconos/<nombre>.svg`.

- Dic 2026: se probó mezclar sonidos de Openverse con el pack (video 2). A Nacho no le sumó nada: quedan **solo los sonidos de su pack**. La herramienta de Openverse sigue en `herramientas/` por si algún día hace falta algo puntual.

- Dic 2026 (reel EXTRA): sacar los sonidos en la pregunta "¿y qué es un closer de ventas?" (woosh de cambio de bloque + outro_logo_instagram en la clave): "está feo". En preguntas retóricas que abren un bloque, mejor sin efecto.
