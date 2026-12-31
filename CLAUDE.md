# Editor de reels (Nacho)

Responder siempre en español rioplatense. Nacho edita reels y ads para educadores de trading (Alan Miqueas y otros).

## Regla número uno
La máquina de Claude Code en la nube es temporal: se borra cuando la sesión queda sin uso.
**Todo lo que sirva para después se sube a este repo (commit + push) en el momento.** Lo privado (consultorías, transcripciones de clientes) va en `trabajo/`, que no se sube.

## Al arrancar una sesión nueva
`bash instalar.sh` (ffmpeg, Remotion, three.js, Whisper, SpeechBrain, yt-dlp). Ver `HERRAMIENTAS.md`.

## Reels animados (el flujo que usamos)
1. Guion con el método de la skill `videos-explicativos` (gancho → contexto → mecanismo 2–4 pasos → giro → cierre; 90–120 palabras; 3 ganchos para elegir). Esperar el OK.
2. Voz: ElevenLabs, voz fija **Nahuel** (`AYsCmpDhPcHnzDaY1aUt`) → `python herramientas/voz_elevenlabs.py guion.txt salida/`. La clave está guardada en el entorno (proxy); nunca pedirla ni escribirla en archivos.
3. Animación: `plantilla-reel/` (Remotion). Personaje: `plantilla-reel/src/trader.js` (`drawTrader`). Cada animación anclada a la palabra de `words.json`. Algo nuevo cada 1–2 s, efecto de sonido en cada cambio.
4. Export: `bash herramientas/render.sh salida.mp4` (1080×1920, audio −14 LUFS).
5. Subir el resultado y el código a `reels/<nombre>/`.

Estilo visual: fondo beige con bokeh, tarjetas blancas redondeadas, Inter 900 + serif itálica naranja (#e0643a) de acento, subtítulos palabra por palabra, CTA tipo "Comentá «PALABRA»" con pill naranja.

Estilo preferido para reels de público adulto: **vector plano editorial**, ver `estilos-animacion/vector-plano/ESTILO.md`. No usar cartoon de contorno grueso.

## Edición de videos reales (cabeza parlante) — reglas de Nacho

- **Edición aprobada (la de siempre, rápida): skill `.claude/skills/edicion-nacho/`** (estilo Maurito sin recorte: color natural, subtítulos de dos niveles con color sólido y brillo, blanco y negro 15 fps con grano, íconos y gráficos de vidrio, 1,1×, música con ducking). Seguirla punto por punto.
  - Siempre respetar las **zonas que tapa Instagram** (arriba 0–200 px, abajo desde 1500 px, botones a la derecha x > 940 entre y 1000–1650): ningún texto ni recurso ahí. Revisarlo con fotos sueltas antes de exportar.
  - Letra grande (línea chica hasta 72 px, palabra clave hasta 245 px), claves cortas de 1–2 palabras.
  - Recursos que acompañan lo que dice: **cadenas de íconos que se van conectando con una línea** cuando explica un concepto o un proceso (y tachados en rojo para lo que NO).
  - Color por defecto: "cine pastel" (`grade_pastel.sh`). Sin imagen congelada al final y la música sonando hasta el último segundo.
- Reel en **pantalla dividida** (cara arriba, iPad/Miro abajo, franja negra con subtítulos): skill `.claude/skills/reel-pantalla-dividida/`. Seguirla punto por punto.
- Variante con la palabra detrás de la persona (más lenta, con recorte): skill `.claude/skills/reel-detras-del-sujeto/` (palabra gigante detrás de la persona, cristal azul/rojo con brillo suave, Helvetica, fade + desenfoque, zooms suaves). Seguirla punto por punto.
- **No dibujar ilustraciones propias** (autitos, bolsas de plata, íconos hechos a mano, emojis dibujados). Quedan "pedorras".
- Para mostrar algo se usan **clips, imágenes o assets que pasa Nacho** (o que consigamos juntos). Si falta un asset, pedirlo en vez de inventarlo.
- Lo único hecho en código: subtítulos, carteles de texto sobrios y zooms (guía `.claude/skills/editar-reels-edits/`).
- El timing de sonidos se aprende de los reels de referencia que manda Nacho: analizarlos antes de editar.
- Color: corrección natural (no dramática). Receta en `estilos-color/`.
- Sonidos: el pack propio de Nacho (Drive), no los del kit de Viegas. **Pocos**: unos 4-5 cada 10 s, solo en los momentos clave (golpe de zoom, revelación, dato importante). Nada de un efecto por cada palabra o cada corte.

## Clips de videos largos (llamadas de Fathom, clases)
Guía completa en `clips-videos-largos/GUIA.md` (formato, qué momentos sirven, cortes dinámicos, color, paso a paso y scripts). Seguirla punto por punto. Los videos y transcripciones de las llamadas son privados: fuera del repo.
