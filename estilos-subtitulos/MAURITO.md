# Análisis de los reels de Maurito (dic 2026, 5 de 7 reels; 2 no se pudieron bajar)

## Subtítulos
- Dos niveles, como en el estilo "detrás": **línea chica** (1–4 palabras, sans blanca regular ~50–55 px, mayúsculas y minúsculas, sombra suave) + **palabra clave gigante** en MAYÚSCULAS, sans muy pesada, color sólido de acento con **brillo (glow) fuerte del mismo color**.
- Un solo color de acento por video (amarillo #f4f000 o verde #3ef04f); rojo para lo negativo ("AGENCIA").
- La línea chica cambia de golpe cada 1–3 palabras (sin animación); la palabra clave aparece **letra por letra** en ~7 cuadros (0,25 s), cada letra entra con un fundido.
- Posición: centro del pecho (≈50–60 % del alto), centrado. La línea chica pisa el borde de arriba de la palabra.
- CTA: "comentá" chico + **"CLASE"** gigante entre comillas.
- Usa íconos/emojis 3D y capturas reales (Alibaba, Amazon, Mercado Libre) como apoyo.

## Imagen
- **Blanco y negro** en los momentos fuertes: 1–4 s cada 3–7 s (medido: m2 2.2–3.0, 7.0–11.1, 14–18…; m5 4.1–6.4, 9.9–11.6…). En esos tramos la imagen va a **~15 fps** (cuadros repetidos) y con **grano**. El texto de color resalta sobre el gris.
- Cambios de ángulo/cámara y zooms; flashes de color (naranja) en algunas transiciones.

## Sonido
- **Música todo el tiempo** (en m5 entra un beat marcado a los ~30 s).
- Whoosh/brillo agudo en los momentos fuertes (entrada de palabra clave / paso a blanco y negro), aprox. 1 cada 3–5 s. No suena en cada subtítulo.

## Versión de Nacho (variante rápida, sin recorte)
- Todo adelante, sobre el pecho, alternando 2 alturas (y 1040 / 1120). Sin máscara → mucho más rápido.
- Letra: Nimbus Sans (Helvetica). Línea chica itálica blanca; palabra clave **Bold Italic, color SÓLIDO** (azul `#38a6ff`, rojo `#ff3b30` lo negativo, blanco el énfasis) con brillo suave del mismo color. **Sin degradé** ("queda feo").
- Palabra clave letra por letra con fade + desenfoque (cada letra 0,3 s, desfase ≤ 35 ms).
- Blanco y negro mientras está la palabra fuerte, con 15 fps y grano (opacidad 0,32, overlay).
- Zooms suaves con curva; whoosh en cortes, brillo suave (sun_shine) al entrar la palabra en blanco y negro.

### Sonido "dopamínico pero sin pasarse" (pedido de Nacho, v3)
Un sonido del pack en **cada palabra clave** que aterriza + whoosh en los cortes: ~9 cada 10 s. Ir variando:
finger_snap (.14) · ui_animation (.12) · hit_shattered (.09, palabras negativas) · flicker_text_animation (.12) ·
sun_shine / sun_shine_2 (.10–.12, palabras en blanco y negro) · riser + deep_woosh en el momento clave · woosh (.12) en cortes.
Las líneas chicas NO llevan sonido. Falta música: pedirle a Nacho un tema (Maurito usa música todo el tiempo).

### Música de fondo (pedido de Nacho)
Estilo Iman Gadzhi: piano + cuerdas cinematográficas, todo el video, ~20 dB debajo de la voz (volumen 0,16 sobre un tema de −19 LUFS),
fundido de entrada 0,7 s y de salida 1 s. No usar temas con derechos. Tema actual: "pianomotive (with strings)" de X3nus
(freesound, CC-BY) → poner "Música: X3nus (freesound), CC-BY" en la descripción. Generador y pasos: `.claude/skills/reel-detras-del-sujeto/variante-maurito/`.

**Actualización:** la música pasó a ambiental tipo binaural, más baja y con ducking. Ver `variante-maurito/LEEME.md` y `musica_mix.sh`.
