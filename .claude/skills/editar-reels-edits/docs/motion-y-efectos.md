# Motion graphics, zooms y sonido

Primero intenta hacerlo con las herramientas nativas de Edits (fotogramas clave, animaciones de texto, transiciones y efectos). Si Edits no lo permite, hazlo en código e impórtalo como capa.

## Zooms (fotogramas clave de escala y posición)
- **Punch-in:** de 100 % a 110 % en 0,12 s, mantenido hasta el final de la frase. Encuadre centrado en los ojos (tercio superior).
- **Zoom lento:** de 100 % a 104 % a lo largo de 3-6 s en los tramos sin cortes.
- **Zoom de golpe** (antes de una revelación): de 100 % a 125 % en 0,08 s, con pop o whoosh.
- **Reencuadre de cortes:** alterna 100 % y 108 % entre cortes seguidos para disimular el salto.
- Curva suave de entrada y salida. Si Edits tiene rebote, úsalo solo en los textos, no en el vídeo.

## Textos y tarjetas
- **Gancho (0-2 s):** titular de 2 a 5 palabras arriba, al 20 % de la altura. Entra deslizando 40 px desde abajo, con rebote.
- **Tarjeta de dato:** caja con radio de 28 px, número grande (120 px, coral) y etiqueta debajo (40 px). Entra escalando de 0,8 a 1 con rebote y sale con un fundido.
- **Lista:** 3 puntos que aparecen uno a uno cada 0,3 s, al ritmo de la voz.
- **CTA final:** píldora estilo Instagram con «Comenta X» y una flecha que rebota, en los últimos 2-3 s.
- **Stickers y emojis** de Edits: como mucho 1 cada 5 s, y nunca encima de la cara.

## Transiciones
- Cortes dentro de la misma toma: corte seco con reencuadre, sin transición.
- Cambio de tema: barrido rápido (whip) o zoom de 0,2 s, con whoosh.
- Entrada de b-roll: deslizamiento lateral de 0,25 s.

## Motion graphics propios (en código)
Para lo que Edits no hace (3D, logos animados, gráficas, interfaces, cristal líquido):
1. Créalos con `motion-graphics-claude`, `motion-graphics-viegas` o `hyperframes` a 1080×1920, a 30 o 60 fps.
2. Exporta un MOV ProRes 4444 con transparencia: `-c:v prores_ks -profile:v 4 -pix_fmt yuva444p10le`. Si Edits no respeta la transparencia, renderiza sobre verde #00FF00 y quítalo con la clave de color de Edits, o haz la pieza a pantalla completa.
3. Guárdalo en `~/Movies/Reels con Edits/Graficos/` e impórtalo como capa superpuesta en su segundo exacto.

## Sonido
- Whoosh en las transiciones, a -14 dB.
- Pop o click en cada palabra clave, a -20 dB.
- Riser 1 s antes del CTA.
- Música a -18 dB bajo la voz; sube a -12 dB cuando no hay voz y termina con un fundido de 1 s.
- Para efectos propios, genéralos por síntesis (como en `editar-reels-claude`) o con ElevenLabs y guárdalos en `Sonidos/`.
