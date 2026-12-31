---
name: reel-pantalla-dividida
description: Edita un reel de Nacho en pantalla dividida - su cara arriba (cámara 4K) y la pantalla del iPad (Freeform/Miro) abajo, sincronizados por audio, con una franja negra en el medio con subtítulos blancos tranquilos, cortes apretados por tomas, color "cine suave", sonidos del pack, música con ducking, miniatura de la clase y botón animado «Comentá PALABRA» al final. Usala cuando Nacho mande dos videos (cámara + iPad) y pida "pantalla dividida", "tipo Miro", "como el de VENTAS/HOY".
---

# Reel en pantalla dividida (cara arriba, iPad abajo)

Aprobado por Nacho en dic 2026 (reels VENTAS y HOY). Seguir punto por punto.

## Diseño (1080×1920)
- Cámara arriba: 0–860 px. Recorte centrado en la cara, que se vea la lámpara y **no el pizarrón**. Zoom alternado 1,0 / 1,08 por toma.
- Franja negra: 860–1010 px, con los subtítulos centrados en y=935.
- iPad abajo: 1010–1679 px (recorte `2100:1296:150:342` del iPad, sin la barra ni el botón de deshacer). Negro debajo.
- Zonas que tapa Instagram: la barra de arriba (0–130), los botones de la derecha (x>950, y 1150–1650) y el texto de abajo (y>1600). Ahí no va nada importante.

## Pasos
1. **Bajar los dos videos** (Drive con gdown: tienen que estar compartidos "cualquiera con el enlace").
2. **Sincronizar por audio**: correlación de envolventes + correlación fina. Da `ipad = cámara + offset` (en VENTAS fue +3,533 s; en HOY, −4,979 s).
3. **Transcribir por tomas** (faster-whisper, cortando por silencios a −38 dB) y elegir **la última toma buena** de cada frase. Ojo: si una "toma" trae dos intentos pegados ("Entonces… Entonces quizás"), quedarse con el segundo. Releer con el modelo `medium` las tomas dudosas.
4. **Cortes apretados**: `scripts/islas.py` saca los silencios y respiraciones dentro de cada toma (umbral −46 dB, pausas >0,22 s, margen 0,08 s). Nunca cortar una palabra: revisar el nivel en los bordes.
5. **Base**: `CAMH=860 IPY=1010 python3 scripts/armar_base.py DIR camara ipad OFFSET islas.json x0,y0,W,H,caraX,caraY`. Lee el color de `DIR/grade2.txt`.
6. **Frases de subtítulos**: un JSON `[[0,0,"texto","palabra clave","g|r|b"], …]` con el texto como lo dice Nacho; la última es el CTA (no se muestra como subtítulo: la reemplaza el botón). La palabra clave solo marca dónde va un sonido (rojo = golpe negativo). Ejemplo: `scripts/ejemplo_frases_VENTAS.json`.
7. **Final**: `WORD=VENTAS FX=/ruta/fx PYW=python-con-faster-whisper CAMH=860 IPY=1010 SUBF=62 SUBY=935 THY=1050 THW=840 PILLY=935 bash scripts/final.sh DIR frases.json N_SUBS IDX_MINIATURA 1.2 musica.mp3 salida.mp4`
   - Alinea las frases al audio cortado, quema los subtítulos, pone los sonidos, aplica la velocidad, congela 3 s el final, superpone la miniatura (`DIR/thumb_card.png`) desde "te armé una clase gratis" y el botón animado desde el CTA, y mezcla la música.
   - Los sonidos se preparan una vez con `scripts/preparar_fx.sh pack_de_Nacho carpeta_fx`.
8. **Cartel de entrada** (si lo pide): `scripts/cartel_historia.py "¿Querés ser closer?" "Escuchá esto" cartel.png`, superpuesto **de golpe, sin fundido**, del cuadro 0 a 3,5 s, con la base del cartel en y=848 (debajo de la cara, arriba de la franja).
9. Revisar cuadros marcando las zonas de Instagram, y escuchar los cortes.

## Reglas que pidió Nacho
- Velocidad **1,2×** (preguntar si duda).
- Subtítulos **todos blancos**, TeX Gyre Heros Bold 62, máximo 2 líneas (las frases largas se parten), entrada tranquila con fundido y desenfoque. En este formato no van palabras de color.
- Botón final: pastilla blanca con ícono de comentario verde y «PALABRA» en verde, con rebote al entrar y un pulso suave. Queda 3 s después de que termina de hablar.
- Color: ver `estilos-color/cine-suave-pantalla-dividida.md` (solo corrección: un poco más de intensidad, altas luces un poco más bajas, orange-teal apenas). Nada de suavizar la piel ni subir el contraste.
- Sonidos: solo el pack de Nacho, pocos, en las palabras clave. Música: un tema distinto por video, con la voz siempre por encima (BED 8).
- Drive acepta hasta ~7 MB por este conector: subir versión liviana (`clips-videos-largos/scripts/liviano.sh`) y mandar la de calidad completa por el chat.
