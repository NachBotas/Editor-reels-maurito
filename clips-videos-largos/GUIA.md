# Clips de videos largos (llamadas de Fathom, clases, consultorías)

Sacar de una grabación larga (llamada de Meet grabada con Fathom, roleplay, clase grupal) clips
cortos donde Nacho **aporta valor**, con el formato de la referencia que aprobó.
No confundir con el "formato clip" que Nacho va a enseñar más adelante: esto es **clips de videos largos**.

Todo lo de clientes (videos de las llamadas, transcripciones, `clips.json` con el texto) es privado:
va en `trabajo/` o en la carpeta temporal, **nunca al repo**.

---

## 1. Formato (aprobado)

Referencia de estilo: un reel de IG con título arriba y la llamada en una franja (ver la sección 8).

| Elemento | Valor |
|---|---|
| Lienzo | 1080×1920, fondo negro |
| Franja de video | arranca en y=622, ancho 1080, alto = 1080·h/w del recorte (máx. 675) |
| Título | fijo todo el clip, Inter SemiBold 58 px, centrado en y=571, blanco + **palabra clave amarilla** (`*así*` en el título). Si no entra en 990 px baja a 50 px, y si igual no entra va en 2 líneas (y=537) |
| Subtítulos | Inter Bold Italic 44, amarillo #F8ED04, borde negro 3,2, abajo de la franja (borde inferior − 38 px), de a 2–3 palabras, cortan en pausas > 0,35 s o puntuación |
| Audio | solo la voz, `loudnorm=I=-14:TP=-1.5:LRA=11`, AAC 192k |
| Video | libx264 crf 18 (bajar el peso si hay que subirlo a Drive por el conector: máx. ~7 MB) |
| Duración | lo que pida la idea completa: 45 s a ~2 min. Mejor un poco más largo que cortado antes del remate |

Solo el **cuadro de Nacho**. Nunca las caras de prospectos o alumnos (sí se puede escuchar su voz cuando da contexto).

### Color (suave, natural)
```
curves=all='0/0 0.06/0.04 0.25/0.22 0.5/0.51 0.75/0.79 0.94/0.95 1/0.98',
colorbalance=rs=-0.02:bs=0.025:rm=0.035:gm=0.005:bm=-0.035:rh=0.02:bh=-0.02,
eq=saturation=1.16
```
y después `unsharp=5:5:0.5` leve. Piel un poco más cálida, un toque de contraste y color. Nada dramático.

### Calidad
**Nada de reescalado con IA** (Real-ESRGAN y parecidos): Nacho lo probó y "queda horrible, como una pincelada".
Solo `scale` con lanczos + unsharp leve. Si el cuadro es chico (pantalla compartida), se acepta así.

---

## 2. Qué momentos sirven (lo más importante)

Un clip vale si cumple **al menos una**:
- **Rompe una creencia** ("vender online no funciona", "si no tiene plata no compra").
- **Marca una mala práctica** ("nunca cortes el discovery por anticiparte a las objeciones").
- **Da un insight o una herramienta concreta**: una pregunta, una respuesta a una objeción, una analogía que se entiende sola.

No sirve: consejos genéricos u obvios. Nacho rechazó "Hacé tus preguntas en orden cronológico" ("no siento que aporte mucho").

Reglas:
- **Siempre con el contexto antes.** Que se entienda de qué se habla: la duda del alumno, la situación o la objeción, aunque sea una frase. Si hay una parte anterior que da contexto, se deja.
- **Que cierre con el remate**, no a la mitad. Nacho marcó varios cortados antes de tiempo: "todas tus llamadas iguales" (faltaba la analogía de Messi), "sacar el deseo" (faltaba el 1 al 10 y "me falta esto, esto y esto"), "discovery" (faltaba *cómo* hacer que el lead esté de acuerdo), "la parte más difícil de la cualificación" (faltaba desarrollar: capas, película, orden, arquetipo). Antes de cerrar un clip, leer qué dice después y preguntarse: ¿el que mira se queda con el "¿y cómo lo hago?" sin responder?
- "No tengas miedo de que sea un poquito más largo": si el desarrollo vale, se deja.
- Si dos llamadas tocan lo mismo (pasa seguido: los "2 miedos", "todas tus llamadas tienen que ser iguales"), se queda la mejor versión.

### Títulos
Arriba, cortos, en rioplatense, con curiosidad o el insight directo. La palabra clave va entre asteriscos (sale en amarillo).
Ejemplos aprobados o en la línea:
- Nunca cortes el discovery por anticiparte *objeciones*
- La pregunta que hago *en objeciones*
- Así desarmo el "vender online *no funciona*"
- Las 2 cosas a las que *le tiene miedo* tu lead
- Si pensás la pregunta, *no escuchás* al lead
- ¿Te parece caro? *¿Comparado con qué?*
- ¿Cómo sacar el deseo *fácil*?  (Nacho prefirió este a "La pregunta que uso para sacar el deseo")

---

## 3. Ritmo: cortes dinámicos

Nacho: "hacelos dinámicos, hacé un poco de corte".
- Se sacan silencios (> 0,32 s), muletillas, repeticiones, arranques en falso y los "sí, sí" del otro.
- Se hace solo: el clip conserva **únicamente lo que está en el texto corregido** (`txt`). Lo que no escribís, se corta.
- Zoom suave alternado 1,0 ↔ 1,08 en los cortes (como mucho cada ~3 s), centrado en el cuadro de Nacho, para tapar el salto.
- **Los cortes se miden en el audio real, no en la transcripción** (`ritmo()` en `render_lote.py`, por defecto; `RITMO=0` vuelve al método viejo):
  cada palabra se estira hasta donde termina la voz de verdad, se deja 0,08 s antes y 0,12 s después,
  y también se acortan los silencios largos que la transcripción esconde adentro de una palabra "estirada".
  Nacho pidió más dinamismo pero **sin cortarlo mientras habla**: "estate muy atento a eso, no cortes mientras hablo".
  Ej.: "Las 3 garantías" pasó de 82 s (20 s de pausas) a ~69 s (menos de 4 s de pausas).
- **Verificar siempre:** volver a transcribir el clip terminado (`MOD=medium transcribir_fw.py clip.mp4 chk.json`) y compararlo
  con `txt`: si aparece algo que se sacó o falta el final de una frase, hay un corte mal.

### Velocidad 1,1×
Nacho: "metamos un 1.1 de velocidad a todos los videos… siempre asegúrate que se entiendan todas las palabras".
- `render_lote.py` ya lo aplica solo (`VEL=1.1` por defecto, con `setpts` + `atempo`, sin cambiar el tono). `VEL=1.0` lo deja normal.
- La primera y la última palabra esperan a que la voz arranque y se apague del todo (no se come la primera sílaba ni la cola de la última).

### Arranque con el pico de interés
Nacho: "identificar el pico de interés de los videos y arrancar por esa parte sin perder el contexto".
- Si la frase más picante está en el medio, se arma el clip en 2 partes: `A5a` = esa frase sola (va primero) y `A5b` = el resto
  **sin** esa frase (así no se repite). Se renderizan por separado y se unen.
- Para un adelanto ("teaser") en **blanco y negro** (15 fps + grano): `BN=1 render_lote.py carpeta A3a`.
  Ej.: "No desactives una bomba que no existe" arranca en B/N con "no quieras desactivar una bomba que todavía no está…" y sigue con el contexto.
- Recortar ejemplos largos que no suman (Nacho: "ajustarlo un poquito porque no aporta tanto valor").

---

## 4. Paso a paso

1. **Links.** Nacho pasa links de Fathom.
   - `fathom.video/share/...` se baja con `yt-dlp` (tiene extractor de Fathom).
   - `fathom.video/calls/...` pide login: no se puede bajar. Hay que pedirle el link de **Compartir (Share)**.
   - Los links de compartir no siempre son la llamada que uno cree: resolver cada uno con el conector de Fathom (`get_recording_by_url`) y anotar carpeta → llamada.
2. **Bajar** en orden, uno por vez: `scripts/bajar_cola.sh <carpeta-trabajo>` lee `cola.txt` ("nombre link") y deja `<nombre>/call.mp4`. Pesan 100–600 MB, así que van fuera del repo.
3. **Elegir momentos** con la transcripción de Fathom (`get_meeting_transcript`). Con muchas llamadas se reparte entre subagentes (prompt en la sección 7) y cada uno devuelve JSON:
   `{ini, fin, inicio_texto, fin_texto, titulo, de_que_va}` por clip, ~8 por llamada de 1 hora.
4. **Tiempos exactos por palabra.** Los tiempos de Fathom vienen en bloques y corridos unos segundos (+2 a +6 s).
   `MOD=medium scripts/ventanas_fw.py call.mp4 a-b a-b ...` (faster-whisper; ventana = inicio − 20 s a fin + 12 s) → `w_<a>_medium.json`.
   "small" sirve para ubicar, pero para subtítulos va "medium" (unos 2–3 min por ventana en 4 núcleos).
5. **Recorte del cuadro de Nacho.** Sacar un fotograma y medir los bordes. Grabaciones de Meet a 1280×720:
   - pantalla compartida, cuadro chico arriba a la derecha: `952,110,284,148`;
   - grilla, cuadro grande: medirlo (ej. `24,232,630,308` o `22,206,618,330`).
   Dejar afuera el borde, el nombre y el ícono de micrófono.
6. **`clips.json`** en la carpeta de la llamada. Por clip:
   - `n`, `a`, `b` (segundos aprox.);
   - `t` (título con `*clave*`);
   - `crop`;
   - `w` (archivo de palabras, o lista);
   - `txt`: el texto **corregido a mano**, en rioplatense, con lo que se dice y sin muletillas. Se alinea solo con el audio (difflib) y el clip se recorta a la primera y última palabra.
   - Opcional: `sin_cortes: true` para no cortar.
7. **Render:** `scripts/render_lote.py <carpeta> [n ...]` (salida en `../clips/` o en `$SALIDA`).
   Usa `scripts/clip_fathom.py render`.
8. **Revisar** 3–4 fotogramas por clip (título, subtítulos, recorte, zoom) antes de mostrar.
9. **Mostrar primero** a Nacho y después subir a la carpeta de Drive que él pase.
   El conector de Drive sube hasta ~7 MB por archivo: `scripts/liviano.sh in.mp4 out.mp4` lo deja en ~6,7 MB a 2 pasadas
   (Nacho aprobó subirlos así; a ojo no se nota la diferencia ni en un clip de 2 min). Nombre del archivo = título sin asteriscos.
   Por tandas: `scripts/prep_drive.sh driveN carpeta1 carpeta2` (desde la carpeta de trabajo) hace todas las versiones livianas y deja `driveN/hashes.txt` para subir.
   Antes de avisar que está todo, comparar cada `lista.txt` contra lo subido: así se detectó que se salteaba el último clip de cada tanda.
10. **Control final de cada clip antes de subir** (Nacho: "no cortes mientras hablo"):
   - `TRANSCRIBIR=1 scripts/revisar_bordes.py clips/*.mp4`: mide el nivel al principio y al final y transcribe los primeros y últimos 3 s.
     Que arranque con la voz fuerte no es error si la frase empieza entera; lo que no puede pasar es media palabra ("…ioné un poquito").
   - Si termina a mitad de idea: `scripts/colas.py <carpeta> <n>` muestra qué se dice antes y después en la llamada.
     Subir `b` y sumar al `txt` el resto de la frase hasta una pausa real (si cae fuera de la ventana, transcribir ese tramo y unirlo al archivo de palabras).
   - Volver a transcribir el clip entero y compararlo con `txt`.
11. **Nombres en Drive numerados**: `01 - Título.mp4`, `02 - …`, en orden; los nuevos siguen la numeración (Nacho: "ponerlos por números, así me guío").
   Para reemplazar un clip corregido: subir el nuevo con el mismo número y mandar el viejo a la papelera (`trash_file`), nunca dejar dos con el mismo número.
12. **Lo que Nacho borra de Drive no se vuelve a subir** ni se rehace: antes de cada tanda, listar la carpeta y anotar lo que falta como borrado.

---

## 5. Problemas conocidos

- **Whisper de transformers** con tiempos por palabra alucina ("que... que...") y usa 11 GB de RAM: no usarlo. Va faster-whisper.
- **faster-whisper + PyAV** puede romper (`metadata_errors`): por eso los scripts le pasan el audio por `ffmpeg` (f32le 16 kHz) como numpy.
- Whisper escucha mal palabras de la jerga (closer, discovery, seña): siempre corregir en `txt`.
- Si una palabra se dice pero no está en `txt`, se corta. Para dejarla, escribirla.
- Cortes viejos (margen −0,15/+0,28 s sobre los tiempos de whisper) dejaban pausas largas o se comían finales: ahora se mide el audio (ver sección 3).
- Si whisper oye más palabras que las del texto en un tramo (porque se sacó algo), la alineación empareja por parecido palabra a palabra; antes repartía el tiempo y lo sacado volvía a aparecer.
- **Final cortado:** si el clip termina con la voz alta (los últimos 50 ms por encima de −25 dB), revisar qué se dice justo después en la llamada. Casos vistos: `b` cae antes de que termine la última palabra (subir `b` hasta el silencio siguiente) o el texto termina a mitad de frase y Nacho sigue hablando sin pausa (sumar al `txt` el resto de la frase hasta una pausa real).
- **Clips con muchos tramos lejanos** (texto armado con partes separadas por minutos) se quedaban sin RAM: ahora `render_lote.py` renderiza por tandas de hasta 8 tramos / 40 s y las une.
- **Nunca correr dos renders del mismo clip a la vez** (por ejemplo, el lote y uno a mano): se pisan los archivos y sale un video cortado.

## 6. Herramientas

`scripts/`:
- `clip_fathom.py`: render de un clip (formato completo);
- `render_lote.py`: lote, alineación, cortes y zoom;
- `ventanas_fw.py`: tiempos por palabra;
- `transcribir_fw.py`: transcripción entera;
- `bajar_cola.sh`: cola de descargas;
- `revisar_bordes.py`: control de arranque y final de clips terminados;
- `colas.py`: qué se dice antes y después de un clip en la llamada.

Instalación: `bash instalar.sh` (agrega Inter y `.venv-fw` con faster-whisper).
`render_lote.py` llama a `python3` del sistema y `ventanas_fw.py` corre con `.venv-fw/bin/python -I`.

## 7. Prompt para el subagente que elige momentos

> Leé la transcripción de Fathom de estas llamadas (recording_id …). Nacho es el que enseña ventas/closing.
> Elegí hasta 8 momentos por llamada donde Nacho aporta valor: rompe una creencia, marca una mala práctica o da una
> herramienta concreta (pregunta, respuesta a objeción, analogía). Cada uno de 30–60 s, con el contexto previo incluido
> (la duda o situación que lo dispara) y con el remate completo. Nada genérico.
> Devolvé JSON: `{"<carpeta>": [{"ini":"MM:SS","fin":"MM:SS","inicio_texto":"…","fin_texto":"…","titulo":"… *clave* …","de_que_va":"…"}]}`.
> Títulos cortos, en rioplatense, con curiosidad o el insight directo.

## 8. Referencia de estilo

Reel de referencia: https://www.instagram.com/p/Dg7yQw9TmXt/
Medidas tomadas de esa referencia: título blanco con palabra clave amarilla arriba de la franja,
subtítulos chicos amarillos en itálica con borde negro, video en el centro, sin música.

## 9. Registro: temas ya hechos y rechazados (para no repetir)

Antes de elegir momentos de una llamada nueva, comparar con esta lista. Si el tema ya está, solo se hace si la versión nueva es claramente mejor (y se reemplaza la vieja).

**Hechos y aprobados (dic. 2026, 92 clips en Drive):** todos tus leads tienen el mismo miedo · la gente le compra a tu certeza ·
tu trabajo es despertar a la gente · hasta hoy me pongo nervioso · más directo, más te respetan · decí el precio con las cuotas ·
por qué pido seña · vendé las vacaciones, no el aeropuerto · la pregunta para encontrar el propósito · el secreto del buen vendedor ·
el precio que te da miedo ya lo estás pagando · no tengas miedo a quemar el lead · "es mucha plata" · toda llamada es una película ·
del ¿lo hago? al ¿cómo lo hago? · nunca abras con esta pregunta · ¿tiempo o plata? su palanca · no cuestiones lo que nunca hiciste ·
¿dijo que sí y desapareció? llamalo · cómo poner tus 3 precios · si te da vueltas preguntale esto · emoción y lógica ·
con más clientes perdés el miedo · la prospección es matemática · prueba social externa · "¿tenés certificado?" ·
¿tus leads no tienen plata? lo que te decís · ¿por qué ahora? · ¿no tiene plata? más razón · la pregunta que más palanca da ·
no desactives una bomba que no existe (anticiparse a objeciones) · no preguntes cuánto tiene antes del pitch ·
volver a cualificar como respuesta a objeción · llamadas como fábrica · no sos asesor, sos la autoridad · ¿no tiene tiempo? reprogramá ·
momento de impacto (2 versiones) · cuánto quiere ganar para que valga la pena · oferta espejo · primera cita y ya querés el beso ·
el millonario tiene tus mismos miedos · "el mes que viene" · ¿ahorrar mil o ganar 24 mil? · ¿qué haría tu versión 10? ·
semana sin ventas, estás sembrando · ¿no tiene la plata? (3 versiones: preguntale esto / con cuánto cuenta / te falta info) ·
tres meses de esfuerzo o toda la vida · ¿te dicen que presionás? buenísimo · quién le vende a quién · juego de volumen ·
por qué no hago segundas llamadas · "eso ya lo sé" · ¿jugás para ganar o para no perder? · "lo tengo que pensar" ·
¿800 dólares más? lo que ya perdió · "tengo que hacer números" · una víctima no le vende a otra víctima · las 3 garantías ·
"me estás presionando" · vas a ser bueno cuando te aburra · ¿te dicen caro? no les des la razón · practicá objeciones con el cuerpo ·
si te presiono es porque te puedo ayudar · una venta es como una película · si no te convence la respuesta, profundizá ·
todas tus llamadas iguales · si pensás la pregunta no escuchás · los 2 miedos del lead · cómo sacar el deseo fácil ·
no preguntes facturación, preguntá bolsillo · dejá de decir oportunidad · avisale al inicio que le vas a vender ·
¿tiene 200? avanzá con 200 · la pregunta que saca la objeción real · "¿qué garantía me das?" · "no decido en caliente" ·
"lo hablo con mi mujer": A o B · nunca cortes el discovery por anticiparte · la pregunta que hago en objeciones ·
la parte más difícil de la cualificación · sin situación actual el costo no pesa · la pregunta después de cada punto ·
debilitar una objeción antes de que aparezca · "vender online no funciona" · la pregunta que hace que se venda solo ·
si ratoneás te llegan ratas · la frase del marco que te salva en objeciones · preguntas cortas.

**Rechazados por Nacho (no rehacer):** Hacé tus preguntas en orden cronológico · El detalle que te hace ver más profesional ·
Nunca te pongas a la par del lead · Nunca tires el precio solo · Para vender más, que parezca simple ·
Sabé si tiene plata sin preguntárselo · Sin contexto no hay buenas preguntas · Vendé el qué, no el cómo · No le preguntes si cree que funciona.

Títulos que Nacho cambió (usar ese estilo): "Tu lead tiene una batería de presión" → "Closer: decí el precio directamente con las cuotas";
"No pienses en un elefante rosa" → "Evitá esto para comisionar más como closer"; "La pregunta que uso para sacar el deseo" → "¿Cómo sacar el deseo fácil?";
"Nunca cortes el discovery por objeciones" → "Nunca cortes el discovery por anticiparte objeciones".

## 10. B-roll de llamadas (prueba social)
- 10 s por llamada, **sin audio ni subtítulos**, 1920×1080. **La llamada entera, sin desenfocar a nadie** (caras y nombres a la vista: Nacho lo pidió así, es prueba social).
- Elegir momentos en **vista de galería** (gente en cámara), no con pantalla compartida.
- Comando directo: `ffmpeg -ss <t> -t 10 -i call.mp4 -an -vf "scale=1920:1080:flags=lanczos,fps=30,eq=contrast=1.04:saturation=1.08,fade=t=in:d=0.25,fade=t=out:st=9.75:d=0.25,format=yuv420p" -c:v libx264 -b:v 4.2M salida.mp4`
- Momento: dentro de un tramo donde Nacho explica (clips.json), con el cuadro quieto 10 s y la cámara prendida.
- **Si aparece Nicolás González en la llamada, ese momento no va** (el script lee los nombres de los cuadros y lo descarta; igual revisar la hoja de control).
- `scripts/broll_llamada.py <carpeta> -` sirve para proponer un momento (guarda una foto de control); la versión con desenfoque quedó descartada.
- Drive: "B-roll llamada NN.mp4" en la carpeta "Dando consultoria".
