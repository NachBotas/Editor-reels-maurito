# Subtítulos "palabra gigante detrás de la persona" (análisis de 2 referencias)

Referencias analizadas cuadro por cuadro (diciembre 2026):
- **A**: reel de una creadora con regalo de máscara LED (26 s, 1080×1920, 29,97 fps). Estilo editorial: serif itálica verde.
- **B**: reel inmobiliario con drone (86 s). Estilo "cristal": sans itálica con degradé metálico/brillante.

## Estructura de cada frase (las dos referencias)
- Dos niveles de texto: **línea chica** (lo que conecta) + **UNA palabra gigante** (la idea).
- La línea chica se apoya sobre el borde superior de la palabra gigante y la pisa un poco (interlineado negativo).
  Lo que sigue de la frase va debajo, alineado a la derecha ("I am going to be / *honest* / with you").
- **La palabra gigante va DETRÁS de la persona**: el pelo y la cabeza la tapan. Se lee igual porque es enorme.
  Es lo que más "premium" se ve. Necesita recortar a la persona cuadro por cuadro (máscara) y poner el texto entre el fondo y la persona.
- Sin cajas, sin fondos detrás del texto. Solo sombra muy suave en el blanco.

## A — editorial (serif verde)
- Línea chica: sans limpia (tipo SF Pro / Inter Medium), minúscula, blanca, ~65–75 px.
- Palabra gigante, dos variantes:
  - Serif display itálica (tipo Playfair Display Bold Italic), **minúscula**, color **#174C47** (verde petróleo, medido), alto de letra ~250–330 px, ocupa 60–90 % del ancho.
  - Sans negra blanca enorme (~280 px) para palabras de énfasis ("terrible", "too…", "should", "learning", "Merry").
- Palabras gigantes elegidas: la idea de cada frase (honest, resting, something, rest, naturally, lazy, God, to do, myself, 10 minutes, away, kids, glow, story, like, following, Christmas).
- Ubicación (medida en % del alto):
  - Zona alta, detrás de la cabeza: 13–45 %.
  - Zona media, detrás del torso: 53–72 %.
  - Alterna entre las dos. Nunca abajo del 80 %, nunca arriba del 10 %.
  - A veces conviven dos frases (una arriba, otra abajo) durante ~1 s.
- Entrada ("cristal"): 4–5 cuadros (~0,15 s). La palabra entra muy desenfocada y estirada en vertical, semitransparente, y se enfoca mientras sube ~150–200 px con frenado suave (ease-out). Mide el doble de alto en el primer cuadro (estela) y se asienta.
  Algunas entran deslizando de costado (x 0 → 114 px en 0,5 s).
- Ritmo: una frase nueva cada 1,5–2,5 s. La palabra aparece **justo cuando se dice** (±2 cuadros); la línea chica, 2–4 cuadros antes.
- Salida: corte seco cuando arranca la frase siguiente (sin animación de salida).
- CTA: "comment" chico + **"glow"** gigante entre comillas, queda fijo 5 s en la zona alta (22–45 %).

## B — "cristal" (degradé brillante)
- Sans **itálica bold condensada** (tipo Helvetica Neue Bold Italic, tracking apretado), mayúsculas en la palabra fuerte.
- Relleno con **degradé brillante** de 2 tonos, como vidrio/metal: naranja-cobre ("WON'T", "UNDER"), cian con brillo ("$600,000"), blanco → celeste ("assure").
- Palabras chicas en itálica blanca ("you", "find", "like").
- También detrás de la persona, y en tomas de drone el texto va "pegado" al piso en perspectiva (seguimiento 3D).

## Sonido
- **A**: casi no tiene efectos. Música suave de fondo (campanitas/piano) unos 10–13 dB por debajo de la voz. Los textos entran **sin sonido**. Solo un whoosh suave en el flash blanco de transición (~4,2 s).
- **B**: lo empuja una canción con beat (batería marcada). La voz entra en 3 tramos y la música baja debajo. Tampoco hay un efecto por texto.
- Conclusión: en este estilo el texto se luce solo. Efectos: 0–2 cada 10 s, en transiciones. La música hace el trabajo.

## Cámara (lo que pidió Nacho en vez de lo de las referencias)
- Zooms suaves con curva: ease-in-out (cubic-bezier 0.45, 0, 0.55, 1), 100 % → 106–108 % en 1,2–2 s. Nada de golpes secos.

## Versión elegida por Nacho (corte closer, dic 2026)
- Letra: **Helvetica Neue** (pedido de Nacho). En la nube no está (es paga): uso **Nimbus Sans**, clon libre de Helvetica (`apt-get install fonts-urw-base35`).
  - Línea chica: Nimbus Sans Italic 64 px, blanca, sombra suave.
  - Palabra clave: Nimbus Sans Bold Italic, tracking −5,5 %, tamaño automático (máx. 300 px) para ocupar ~90 % del ancho.
- Color "cristal" (degradé claro arriba → saturado → profundo abajo):
  - Idea / positivo: **azul** `#f2fbff → #9fe3ff → #3fb2f2 → #1767c9 → #3d8fe0`.
  - Negativo (lo que NO): **rojo** `#fff0ee → #ff9d93 → #f2483c → #b5161b → #d93a33`.
  - Énfasis ("escuchá esto"): blanco Nimbus Sans Bold, sin degradé.
- La palabra va detrás de la persona (recorte por cuadro con rembg `isnet-general-use`, ~1,3 s por cuadro); el pelo tapa solo la parte de abajo. La línea de abajo va **adelante** de la persona para que la cabeza no la tape.
- Zoom: curva ease-in-out por toma (100 → 105–110 %), sin golpes.
- Sonido: el texto entra en silencio; solo whoosh suave en los cortes y riser + deep woosh en el momento clave.

## Ajuste v7: fluidez y neón (pedido de Nacho)
- Entrada: fade (seno, 0,36 s) + desenfoque 22 px → 0 + sube 90 px (palabra) / 40 px (líneas chicas) + escala 1,06 → 1, ease-out largo de 0,5 s. Arranca 0,06 s antes de la palabra.
- Salida: la frase anterior se va con fade + desenfoque 18 px + sube 70 px en 0,25 s mientras entra la nueva (fundido cruzado, nunca corte seco).
- Mientras está en pantalla, la frase flota 14 px hacia arriba muy lento.
- Brillo (no neón): letras limpias como antes, sin contorno, más un halo suave y ancho del mismo color (drop-shadow 0 0 34px, 45 % de opacidad: azul `rgba(70,175,255)`, rojo `rgba(255,70,55)`) y una sombra oscura suave para que se lea. El blanco lleva un halo blanco de 26 px al 30 %. El neón con contorno se descartó: se veían bordes raros y costaba leer.
