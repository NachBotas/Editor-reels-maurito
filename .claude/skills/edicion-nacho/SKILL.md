---
name: edicion-nacho
description: Edita un video real de cabeza parlante (vertical, DJI Osmo en D-Log o celular) con el estilo aprobado por Nacho: cortes limpios por tomas, color natural, subtítulos de dos niveles (línea chica itálica + palabra clave gigante con color sólido y brillo, letra por letra con fade y desenfoque), blanco y negro a 15 fps con grano en las palabras fuertes, íconos y gráficos de plata en tarjetas de vidrio, zooms suaves con curva, pocos sonidos suaves, música de fondo con ducking y velocidad normal, 1,1× o 1,15× (preguntar). Usala cuando Nacho pida "editá este video", "con el estilo de Maurito", "como los del closer", "con la edición de siempre".
---

# Edición Nacho (estilo Maurito, sin recorte)

Todo lo que Nacho aprobó en diciembre de 2026, punto por punto. Seguirlo tal cual; si algo no está acá, preguntar.

## Antes de arrancar: preguntar
- **Velocidad:** "¿Lo dejamos a velocidad normal, a 1,1× o a 1,15×?" (con la herramienta de preguntas). No asumirla. En los ads selfie de closer (dic 2026) Nacho eligió 1,15×; en los reels de closer anteriores, 1,1×.
- La música, si no la dijo (ver la lista de temas abajo).

## Reglas que nunca se rompen
1. **Nada de ilustraciones dibujadas a mano** (autitos, bolsas de plata hechas en código, emojis dibujados). Solo: subtítulos, carteles sobrios, íconos del set Phosphor, gráficos de vidrio (línea / barras) y assets que pase Nacho.
2. **Pocos sonidos y suaves.** Uno por palabra clave que aterriza + whoosh en los cambios de bloque. Nunca efectos de varios golpes juntos (flicker_text_animation y ui_animation están prohibidos: "suenan como 3 veces").
3. **Los textos no tapan la cara.** Van sobre el pecho; los íconos y gráficos arriba de la cabeza.
4. **No inventar cifras.** Solo los números que dice el video.
5. Material de clientes (crudos, guiones, transcripciones) va en `trabajo/` (no se sube al repo). Música comercial y referencias de terceros tampoco se suben.

## Paso 1 — Cortes (de crudo a base)
1. Sacar el audio: `ffmpeg -i crudo.mp4 -vn -ac 1 -ar 16000 audio16.wav`.
2. Transcribir por tomas: `python3 scripts/tomas.py` (en la carpeta del audio; Whisper small, español, tiempos por palabra) → `tomas.json` y una lista en pantalla (una línea por toma, cortada en los silencios de ≥0,45 s).
3. Elegir, para cada frase del guion, **la última toma limpia**. Entre tomas no puede quedar más de ~0,15 s de silencio (Nacho notó "un mini silencio" en el primer corte del EXTRA): medir el audio en cada unión y apretar el fin/inicio del corte. Sacar: errores, falsos arranques, repeticiones, frases que repiten una idea ya dicha, muletillas. Si hay guion, respetarlo (el gancho del guion manda) y avisar qué frases no se grabaron.
4. Objetivo: 60–90 s antes de acelerar.
5. `cortes.json` = `[[inicio, fin], ...]` en segundos del crudo → `python3 scripts/build_base.py crudo.mp4 cortes.json ed/`. Cada corte lleva 0,06 s antes y 0,14 s después y sale ya con color (paso 2). Devuelve `ed/base.mp4` y `ed/cuts.json` (dónde empieza cada toma en el video nuevo).
6. Tiempos de palabra en el video nuevo, sin volver a transcribir: `nuevo = inicio_toma_editada + (t_palabra − (inicio_corte − 0,06))`.

## Paso 2 — Color
- **Aprobado:** `scripts/grade_dlog.sh` ("grade 7"): curva para D-Log, saturación 1,3, balance apenas cálido en medios y luces, viñeta suave. Natural, nada dramático. No usar el look "cine teal" (a Nacho no le gustó).
- **Selfie de celular (Rec.709, luz cálida de interior):** `GRADE=grade_selfie.sh python3 scripts/build_base.py ...` (baja un poco el amarillo de la lámpara, contraste y vida leves). En selfie el zoom va muy leve (`"zoom": [[1.0,1.015],[1.045,1.06]]`), con cortes extra de encuadre cada 2–3 s en vez de zoom, y los textos más abajo (`"y": [1360,1430]`) porque la cara queda más grande.
- **"Cine suave" (aprobado dic 2026, el que Nacho pide ahora):** `GRADE=grade_cine_suave.sh` — solo corrección: un poco más de intensidad, altas luces un poco más bajas y orange-teal apenas. Con luz de lámpara muy cálida ya viene sin calentar los medios para que la piel no se ponga naranja. Nada de suavizar la piel.
- **"Cine pastel" (lo último que pidió, dic 2026: "más cinematográfico, más pastel, que no sea tan digital"):** `GRADE=grade_pastel.sh` — negros apenas lavados, luces que caen suave, color un poco más apagado, sombras frías / luces cálidas apenas, una pizca de desenfoque (le saca lo filoso del celular) y grano fino. Es el look por defecto para los reels de Nacho desde el EXTRA.
- **Selfie con la cabeza alta en el cuadro:** si los íconos, gráficos o cadenas tapan el pelo, subirlos y achicarlos con `"pos"` en el spec: `{"ictop":165,"icsc":0.75,"gtop":150,"gsc":0.7,"fltop":160,"flsc":0.84,"phl":60,"phr":160}`.
- Si pide "más vida": sumar `vibrance=intensity=0.35,eq=saturation=1.16:contrast=1.06:gamma=0.97` (versión B) o la suave `vibrance=intensity=0.18,eq=saturation=1.08:contrast=1.03:gamma=0.98` (A). Cuidar que la piel no se ponga naranja.

## Paso 3 — Subtítulos (el spec)
Un JSON con `total`, `cuts` (inicio de cada toma), `sections` (cambios de bloque), `ph` (frases), y opcional `zoom` e `y`. Ver `ejemplo/spec.json`.

Cada frase `ph`:
- `a` = cuándo entra la línea chica; `top` = línea chica (lo que dice antes de la palabra clave).
- `key` = **palabra clave gigante** (1–2 palabras o una cifra: `US$100-300`, `«CLASE»`); `k` = el segundo exacto en que la dice.
- `bot` / `b` = línea chica de abajo, opcional (se alinea a la derecha).
- **CTA al final:** la frase del CTA (`comentame «PALABRA»`) queda en pantalla hasta el final del video, aunque él siga hablando (si después dice "y te mando la clase…", va como línea de abajo de esa misma frase). **Nada de imagen congelada al final**: Nacho (dic 2026) dijo que los 3-5 s quietos "quedan súper raros"; el video termina 0,6 s después de la última palabra (`"hold"` en el spec, por defecto 0,6) y se recorta el silencio que deja la música.
- Una frase cada 1,5–3 s. Que la línea chica + la clave lean como la frase que dice.

Colores (sólidos, nunca degradé, con brillo suave del mismo color):
| Uso | Campo | Color |
|---|---|---|
| Idea normal | — | azul `#2a8be6` |
| Positivo: plata, comisiones, gratis, dólares, resultados | `pos: true` | verde `#2fd27a` |
| Negativo: lo que NO, riesgo, errores | `neg: true` | rojo `#ff3b30` (+ golpe hit_shattered) |
| El momento clave ("escuchá esto"), uno por video | `white: true` | blanco (+ riser y deep_woosh) |

Letra: **Nimbus Sans** (clon gratis de Helvetica; `apt-get install fonts-urw-base35`). Línea chica: itálica regular blanca, máx. 72 px (se achica sola si es larga). Clave: Bold Italic, máx. 245 px (se achica según el largo). Nacho pidió letra un poco más grande (dic 2026): claves cortas, de 1-2 palabras, para que salgan grandes. No usar blanco sobre remera blanca.

Animación (ya está en la plantilla):
- Línea chica: **palabra por palabra al ritmo en que la dice** (repartidas entre `a` y `k`), cada palabra con fade + desenfoque en 0,4 s, entrando desde abajo o desde arriba (alterna por frase). Nunca aparece toda junta y quieta.
- Clave: **letra por letra**, cada letra 0,3 s con fade + desenfoque y sube 26 px (desfase ≤ 35 ms entre letras).
- Mientras está, la frase flota hacia arriba muy despacio. Sale con fade + desenfoque mientras entra la siguiente (0,25 s), sin corte seco.
- Dos alturas alternadas (`y`, por defecto 1040 / 1120 px). Si tapa la boca, bajar con `"y": [1130, 1210]`.

### Zonas que tapa Instagram (revisar SIEMPRE antes de exportar)
En 1080×1920, Instagram tapa: arriba 0–200 px (título "Reels" y cámara), abajo 1500–1920 px (usuario, texto del reel y audio) y a la derecha x > 940 entre y 1000–1650 (botones de me gusta, comentar, compartir). Los subtítulos tienen que quedar enteros entre y 1100 y 1500 y entre x 60 y 920:
- en selfie con la cara grande: `"y": [1130, 1185]` y en `"pos"`: `"phl": 60, "phr": 160` (margen derecho para no chocar con los botones);
- íconos, gráficos y cadenas arriba de la cabeza, empezando en y ≥ 150.
Para revisarlo: sacar fotos sueltas de las frases más largas y pintar esas tres zonas encima (ver `trabajo/reels-extra/zonas de Instagram.jpg`).

## Paso 4 — Blanco y negro
- Se activa solo en `neg`, `white` y `bw: true`: desde la palabra clave hasta 1,2 s después.
- En esos tramos la imagen va a **15 fps** (cuadro por medio) y con **grano** (overlay 0,32). El color de la palabra resalta sobre el gris.
- Uno cada 3–7 s, nunca dos seguidos (`nobw: true` para evitarlo).

## Paso 5 — Íconos y gráficos (arriba de la cabeza, tarjetas de vidrio)
- **Íconos:** `"ic": ["laptop", "wifi-high"]` (1 a 3) en la frase; opcional `"ict"` = segundo en que entran (por defecto con la clave). Entran con pop suave + desenfoque y se van con la frase. **Pocos: 5–7 íconos por video** (Nacho: "te abusaste de la cantidad de íconos"), solo en las ideas más visuales; nunca dos frases seguidas con ícono.
- **Cadenas de íconos (`"flows"` en el spec, lo que más le gustó a Nacho para "que los recursos acompañen lo que digo"):** íconos que aparecen al ritmo de lo que dice, unidos por una línea con flecha que se dibuja; la fila se mantiene centrada mientras crece. Sirve para explicar un proceso ("la empresa → me trae interesados → los asesoro → comisión") o una cuenta ("US$2.000 → 10% → US$200"). Con `"x": true` cada ícono se tacha en rojo y van sin línea: para listas de lo que NO ("sin call center, sin llamar a desconocidos, sin perseguir a nadie"). Formato: `{"a": inicio, "end": fin, "nodes": [{"ic": "buildings", "t": seg, "label": "empresa"}, ...], "link": true, "col": "pos|neg|base"}`. 3-4 cadenas por video reemplazan los íconos sueltos y las barras de esos tramos (no mezclar en el mismo momento).
- **Gráficos** (`"g"`), 3–4 por video en los momentos de plata o resultados:
  - Línea que sube (verde) con contador opcional: `{"type":"line","dir":"up","label":"por mes","to":6000,"pre":"US$"}`.
  - Línea que baja (roja), para riesgo o pérdida: `{"type":"line","dir":"down","label":"trading / e-commerce"}`.
  - Barras que crecen: `{"type":"bars","vals":[100,200,300],"labels":["US$100","US$200","US$300"],"label":"por venta"}`; con `"to":1000,"pre":"US$"` suma un contador.
- Set de íconos: **Phosphor Icons** (phosphoricons.com), estilo *fill*, licencia MIT (gratis, uso comercial, sin crédito). En `scripts/iconos/`. Para sumar uno: bajar `https://raw.githubusercontent.com/phosphor-icons/core/main/assets/fill/<nombre>-fill.svg` y guardarlo como `scripts/iconos/<nombre>.svg`.
- Mapa útil: trabajo → briefcase · plata → money · comisión → hand-coins · cifra por venta → gráfico de barras · empresa → buildings · afuera/dólares → globe-hemisphere-west + currency-dollar · producto → package · publicidad → megaphone · interesados → users · llamada → phone-call / video-camera · guion → file-text · pagar → credit-card · casa → house · viajar → airplane-tilt · años → calendar-check · experiencia → graduation-cap · negocio propio → storefront · computadora → laptop + wifi-high · clase gratis → play-circle · CTA → chat-circle-dots.

- **Comprobantes / capturas** (`"img": ["c1.jpg", ...]` en la frase, opcional `"ict"`): cuando habla de resultados. Primero **tapar los datos sensibles** (nombres, CUIT/CUIL, CBU/CVU, cuentas, números de operación y códigos) con pixelado + desenfoque, y **recortar a la parte del monto** (logo, fecha, monto). Van en `public/comp/`; entran apilados uno debajo del otro, apenas girados, con pop + desenfoque, y el fondo se oscurece un poco. Los originales y los tapados quedan en `trabajo/` (nunca al repo). En selfie con la cara grande, la pila tapa la cara: usar los recortes al monto (`*_monto.jpg`, solo logo + monto + fecha) y mandarlos al costado con `"pos"`: `"imgw": 340, "imgtop": 170, "imgal": "flex-end", "imgpr": 60` (columna a la derecha, arriba de la lámpara).

## Paso 6 — Cámara
- **Arranque que corta el scroll** (Nacho, dic 2026): `"zoomhook": [1.32, 1.0, 0.55]` → la primera toma entra muy cerca (1,32) y se aleja rápido a 1,0 en 0,55 s, con un woosh suave que pica justo al terminar.
- **Zooms con más variedad** (lo que le gusta: "hace el zoom y se va alejando de a poquito"): `"zoompat"` = encuadres que rotan toma por toma, `[inicio, fin]`; si inicio > fin, el corte entra cerca y se va alejando despacio. Patrón aprobado para selfie: `[[1.13,1.04],[1.0,1.045],[1.1,1.02],[1.05,1.12],[1.15,1.06],[1.02,1.0]]`. Reemplaza a `"zoom"`.
- Zoom suave con curva (bezier 0.45, 0, 0.55, 1) a lo largo de cada toma, alternando dos encuadres para que cada corte se note: por defecto `[[1.0,1.05],[1.07,1.11]]`.
- Si se ve la pierna o la piel de abajo: `"zoom": [[1.2,1.25],[1.27,1.32]]` (centro en y = 600). El zoom NO agranda los textos.
- Nada de temblores, flashes ni golpes secos.

## B-roll (2-3 por video, no más)
Clips de Nacho a pantalla completa en palabras clave, para sumar dinamismo junto con los íconos. En el spec: `"br": "archivo.mp4"` en la frase (opcional `brd` duración, default 1,7 s; `bro` desde qué segundo del clip, default 0,4). `gen.py` busca el archivo en `trabajo/brolls/**` (catálogo en `trabajo/brolls/CATALOGO.md`), lo copia a `public/broll/`, lo hace entrar en la palabra clave con fundido + desenfoque y empuje suave, y le suma un woosh bajito. En esa frase sacar íconos/gráficos y poner `nobw`. Elegir clips que ilustren lo que dice (llamada → notebook, casa → sillón, viajar/cambió la vida → avión, aprender → iPad). Nunca en el gancho (los primeros 2 s se ve a la persona). Lo que está en `trabajo/brolls/_no_usar/` no se usa nunca (ej.: el de las escaleras, "muy fantasma").

**Fotos de Nacho** (viajando, en el avión, usando la compu): van como tarjetas que aparecen arriba, igual que los comprobantes (`"img": [...]` en la frase). Nacho prefiere fotos a B-rolls para mostrar estilo de vida.

## Variantes para trial reels
Cambian solo el gancho (primeros ~2 s); el resto del reel y el audio quedan idénticos, así se prueba una sola cosa por variante. En el spec: `"hook": {"type": ..., "dur": 2.2}` con type `broll` (+`br`), `bw` (blanco y negro con grano desde el cuadro 1), `grafico` (+`g`), `iconos` (+`ic`) o `comprobantes` (+`img`). Se exporta solo hasta el primer corte después del gancho (`--frames=0-N`), se acelera 1,1× y se empalma sobre el reel final en ese corte con `scripts/variante_gancho.sh proyecto spec corte final salida` (render parcial → 1,1× → concat con `trim` del final, audio del final). Después volver a generar el Main.tsx del spec original. ~4 min por variante. Nombre: `Reel N - variante X (tipo).mp4`.

## Paso 7 — Sonidos (solo el pack de Nacho)
**Solo los sonidos del pack de Nacho** (los de Mixkit no le gustaron: "no son los que estoy acostumbrado a ver en virales"; mezclarlos con Openverse tampoco sumó nada). Uno por palabra clave, **rotando entre todos los del pack** para que no se repitan siempre los mismos 2, bajitos y de un solo golpe:
finger_snap (.12) · woosh (.07) · sun_shine (.09) · ui_riser (.06) · finger_snap (.11) · deep_woosh (.09) · sun_shine_2 (.11) · outro_logo_instagram (.05).
Negativo: hit_shattered (.07). Momento clave: riser (.09) + deep_woosh (.16). Cambio de bloque: alternan woosh y deep_woosh.
**Nunca** flicker_text_animation, ui_animation, ui_animations ni typing: suenan a varios golpes juntos.
Las líneas chicas no llevan sonido. `gen.py` los pone solo, alineados al pico de cada archivo. Van en `proyecto/public/fx/` (carpeta `sonidos/` del zip).

## Paso 8 — Proyecto y exportación
1. `proyecto/`: `npm install` (Remotion 4.0.542). En `proyecto/public/`: `base.mp4`, `voz.wav` (audio de la base, 48 kHz) y `fx/` (los sonidos).
2. `python3 scripts/gen.py spec.json proyecto/src/Main.tsx`.
3. Revisar fotos sueltas: `npx remotion still src/index.ts Reel chk/f.png --frame=N --scale=0.3` (que no tape la cara, que no se salga del borde).
4. Exportar: `bash scripts/exportar.sh proyecto/ musica/tema.mp3 final.mp4 [inicio_musica] [6] [1.15 | 1.1 | 1]` (el último es la velocidad, por defecto 1,1). Hace:
   - imagen sin música → **la velocidad que eligió Nacho**: 1,15×, 1,1× (`setpts=PTS/1.1`) o normal (1). En videos con pausas largas, 1,15 puede comerse las pausas: revisarlas;
   - voz + efectos con `atempo` a la misma velocidad (no cambia el tono);
   - mezcla (`musica_mix.sh`): voz con compresión suave + presencia en 3,2 kHz (más fuerte y clara para Reels), música **6 dB debajo de la voz** (`BED=6`, se mide sola) que baja cuando habla (sidechain), fundidos de entrada y salida;
   - master ≈ −13,5/−14 LUFS, picos ≈ −2 dB.

## Música
Temas que pasó Nacho (carpeta `musica/` del zip, no van al repo): Timeless (The Weeknd, instrumental), Laugh Now Cry Later (Drake, instrumental), Runaway (Kanye West, instrumental), Thinkin' Bout Me (Morgan Wallen, instrumental), Shock The World (instrumental), A Good Man with a Broken Heart.
Son temas comerciales: Instagram puede silenciar el audio o bajar el alcance. Si pasa, exportar sin música y elegir el tema desde la biblioteca de Instagram.

## Checklist antes de mandar
- [ ] Gancho del guion al principio; CTA con la palabra exacta (`«CLASE»`, `«CLOSER»`, `«YO»`).
- [ ] Ninguna toma con error o repetida.
- [ ] Textos legibles, sin tapar la cara; nada blanco sobre la remera blanca.
- [ ] Verde en lo positivo, rojo en lo negativo, un solo momento blanco.
- [ ] 5–7 íconos y 3–4 gráficos en todo el video, sin cifras inventadas.
- [ ] El CTA queda en pantalla hasta el final, sin imagen congelada (termina ~0,6 s después de la última palabra).
- [ ] Sonidos suaves, ninguno de varios golpes.
- [ ] Velocidad la que eligió (normal o 1,1×), voz clara, música presente pero debajo, −13,5/−14 LUFS.

Referencias y análisis: `referencias/` (Maurito, los dos reels de subtítulos, notas de cada pedido).

- **Video de prueba en tarjeta** (scroll de llamadas, pantalla de ventas, etc.): `bash scripts/tarjeta_video.sh reel_final.mp4 clip.mp4 <segundo final> salida.mp4 [crop] [velocidad]`. Tarjeta redondeada con sombra arriba de la cabeza, 3,6 s, tapa el gráfico de esa frase. Para el scroll de Fathom en 4K: crop `2640:2160:600:0`, velocidad 1.6. Va en "hice más de 3.000 llamadas". En selfie con la cara grande: `CW=540 CX=230 CY=130` (tarjeta más chica, arriba de la cabeza) y `CD` = duración en pantalla (por defecto 3,6 s; acortarla si después vienen los comprobantes, para que no se pisen).
