---
name: reel-detras-del-sujeto
description: Edita un video real de cabeza parlante (vertical, celular o DJI en D-Log) con el estilo aprobado por Nacho: corrección de color natural, palabra clave GIGANTE detrás de la persona con color "cristal" (azul = idea, rojo = negativo) y brillo suave, línea chica en Helvetica itálica, entradas con fade + desenfoque, zooms suaves con curva y pocos sonidos. Úsala cuando Nacho pida editar un video suyo o de un cliente "con el estilo de las letras detrás", "como el corte del closer", o "con el estilo que armamos".
---

# Reel "palabra detrás del sujeto"

Estilo aprobado por Nacho en diciembre de 2026 (corte del closer, versión v8).
Referencias analizadas: ver `referencias/ANALISIS.md` (y los videos en el zip privado, no en el repo).
Todo lo que sigue es obligatorio salvo que Nacho diga otra cosa.

## Reglas de Nacho que no se negocian
1. **Nada de ilustraciones dibujadas en código.** Solo texto, zooms y el video. Si hace falta mostrar algo, se le pide el asset.
2. **Color natural**, nunca dramático ni oscuro (paso 2).
3. **Pocos sonidos**: el texto entra en silencio (paso 7).
4. **Zooms suaves con curva**, nunca golpes secos (paso 6).
5. Material de clientes (videos, transcripciones, cortes) va en `trabajo/`, **nunca** al repo público.

## Paso 0 · Preparar la máquina
- `bash instalar.sh` (ffmpeg, Remotion, Whisper, fuente Nimbus Sans).
- Recorte de persona: `python3 -m venv rmbg && rmbg/bin/pip install "rembg[cpu]"`.
- Fuente: **Nimbus Sans** (`apt-get install fonts-urw-base35`) = clon libre de Helvetica. Si Nacho pasa el archivo de Helvetica Neue, se instala en `~/.fonts` y se cambia `'Nimbus Sans'` por `'Helvetica Neue'` en `Main.tsx`.

## Paso 1 · Elegir las tomas (guion)
0. Cortar todo el crudo por silencios (`silencedetect=n=-35dB:d=0.45`) y transcribir **cada toma** con Whisper (palabra por palabra).
   Así se ven las repeticiones lado a lado: de cada frase se queda la **última toma completa y sin errores**; las demás se descartan.
   Cortes limpios y rápidos: cada toma se recorta a 0,1 s antes de la primera palabra y 0,05 s después de la última.
1. Transcribir: `python herramientas/transcribir.py crudo.mp4 trabajo/x/transcripcion.txt`.
   Si hay muchas repeticiones, Whisper alucina: primero cortar por silencios (`silencedetect=n=-35dB:d=0.35`) y transcribir cada toma por separado.
2. De cada frase repetida, quedarse con **la última toma completa y sin trabas** (suele ser la mejor).
3. Sacar silencios, "eh", arranques en falso. Entre tomas dejar 0–3 cuadros de aire.
4. Armar `list.txt` (concat de ffmpeg) con [inicio, duración] de cada toma.
5. Mostrarle a Nacho el texto final antes de editar si cambia algo del guion.

## Paso 2 · Color (D-Log → natural)
`bash scripts/grade_dlog.sh crudo.mp4 toma01.mov INICIO DURACION` por toma, y después concat → `public/base.mp4` (1080×1920, 30 fps).
Curvas + saturación 1.3 + balance leve (sombras frías, luces cálidas) + viñeta suave. **No** tocar la receta salvo pedido.
(La receta "cine oscuro verde azulado" de `estilos-color/DLOG_CINE.md` fue RECHAZADA: "quedó feo".)

## Paso 3 · Tiempos de cada palabra
Whisper con `return_timestamps='word'` sobre `voz.wav` (audio de base.mp4) → `words.json`.
Cada palabra clave se anima en su segundo exacto (±1 cuadro). Revisar a mano los tiempos de las claves.

## Paso 4 · Recorte de la persona
`rmbg/bin/python -I scripts/recorte_persona.py public/base.mp4 public/matte/` (~1,3 s por cuadro: 1 min de video ≈ 40 min).
Verificar 2–3 máscaras: pelo y manos tienen que estar en blanco.

## Paso 5 · Frases (el corazón del estilo)
Cada frase = **línea chica arriba** + **UNA palabra gigante** + (opcional) **línea chica abajo**. Todas las palabras dichas aparecen.
- **Qué palabra va gigante:** la idea de la frase (un número, el beneficio, el sustantivo fuerte). Una sola por frase.
  - Azul (`neg` vacío): la idea / lo positivo.
  - Rojo (`neg: true`): lo negativo, lo que NO (Lamborghini, millonario, "perder", "estafa").
  - Blanco (`white: true`): un solo énfasis por video ("escuchá esto").
- **Línea chica:** Nimbus Sans Italic 64 px (se achica sola si la línea es larga; ideal ≤ 30 letras), blanca, minúscula, sombra suave. La de arriba alineada a la izquierda y pisando un poco la palabra; la de abajo alineada a la derecha y **adelante** de la persona.
- **Palabra gigante:** Nimbus Sans Bold Italic, tracking −5,5 %, tamaño automático según las letras (mayúsculas y números pesan más) para que entre en ~880 px; máx. 300 px.
  - Relleno "cristal" (degradé vertical claro → saturado → profundo):
    - azul `#f2fbff → #9fe3ff → #3fb2f2 → #1767c9 → #3d8fe0`
    - rojo `#fff0ee → #ff9d93 → #f2483c → #b5161b → #d93a33`
  - Brillo suave del mismo color: `drop-shadow(0 0 34px)` al 45 % (azul `rgba(70,175,255)`, rojo `rgba(255,70,55)`) + sombra oscura `0 4px 14px` al 30 % para que se lea. Blanco: halo blanco 26 px al 30 %.
  - **Sin contorno, sin neón** (se probó y "tiene bordes raros, no se lee").
- **Detrás de la persona:** la palabra va entre el fondo y la persona (máscara del paso 4). Ajustar `y` (250–420 px) para que el pelo tape **solo la parte de abajo** de la palabra. Si se tapa más de un tercio, subirla.
- **Zona: ALTERNAR arriba / abajo** (si todo va arriba "queda raro", dijo Nacho):
  - Arriba (13–40 % del alto): detrás de la cabeza, el pelo tapa la parte de abajo de la palabra.
  - Abajo (`low: true`, y ≈ 1130 px, ~59–70 %): sobre el pecho, **adelante** de la persona (no se recorta). Sobre ropa oscura se lee perfecto.
  - Una frase arriba, la siguiente abajo. Nunca sobre la cara ni debajo del 78 % (interfaz de Instagram).
- **Ritmo:** una frase nueva cada 1,5–2,5 s; la línea chica arranca con la frase, la gigante cuando se dice.

## Paso 6 · Movimiento (fluidez)
- **Entrada:** fade (seno, 0,36 s) + desenfoque 22 px → 0 + sube 90 px (palabra) / 40 px (línea chica) + escala 1,06 → 1. Ease-out largo de 0,5 s. Arranca 0,06 s antes de la palabra.
- **Salida:** fundido cruzado con la frase siguiente: fade + desenfoque 18 px + sube 70 px en 0,25 s. Nunca corte seco.
- **En pantalla:** la frase flota 14 px hacia arriba muy lento.
- **Zoom (cámara):** un tramo por toma; alternar el encuadre entre tomas (1,00→1,06 y 1,08→1,12) para que cada corte se note limpio; curva ease-in-out `cubic-bezier(0.45,0,0.55,1)`, de 1,00 a 1,05–1,10. En el momento clave, toma corta en 1,13 → 1,17. Punto de zoom: `540px 820px` (cara). Nada de golpes, temblores ni flashes.

## Paso 7 · Sonido
- Pack de Nacho (`public/fx/`, del Drive): `woosh`, `deep_woosh`, `riser`, `finger_snap`, `sun_shine`…
- El texto entra **en silencio** (así lo hacen las dos referencias).
- Whoosh suave (volumen 0,12) solo en los cambios de tema (≈1 cada 8 s), no en cada corte; riser (0,10) + deep_woosh (0,18) en el único momento clave.
- Máximo ~4–5 efectos cada 10 s; menos es mejor. Música: solo si Nacho pasa un tema (las referencias usan música suave 10–13 dB debajo de la voz).

## Paso 8 · Exportar y revisar
1. `npx remotion render src/index.ts Reel out/raw.mp4 --crf=16 --concurrency=4` (con `--browser-executable` en la nube).
2. `bash scripts/master.sh out/raw.mp4 out/final.mp4` → −14 LUFS, picos ≤ −1,5 dB.
3. Revisar capturas de cada frase (`npx remotion still … --frame=N --scale=0.5`): que se lea, que el pelo no tape de más, que la línea de abajo no quede tapada.
4. Guardar en `trabajo/<cliente>/` y mandárselo a Nacho.

## Archivos
- `plantilla/` – proyecto Remotion (copiar, `npm install`, poner `public/base.mp4`, `public/voz.wav`, `public/matte/`, `public/fx/`, editar el bloque "EDITAR POR VIDEO" de `src/Main.tsx`).
- `scripts/grade_dlog.sh` – color. `scripts/recorte_persona.py` – máscaras. `scripts/master.sh` – audio.
- `referencias/ANALISIS.md` – análisis cuadro por cuadro de las dos referencias.

## Variante rápida sin recorte (estilo Maurito adaptado)
Ver `estilos-subtitulos/MAURITO.md`. Sin paso 4 (no hay máscaras): todo va adelante sobre el pecho, palabra clave en color SÓLIDO con brillo, letra por letra con fade + desenfoque, y blanco y negro a 15 fps con grano en las palabras fuertes. Es la opción cuando hay que entregar rápido.
