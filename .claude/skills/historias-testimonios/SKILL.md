---
name: historias-testimonios
description: Arma historias de Instagram (1080×1920) de testimonios y resultados de clientes con la estructura de los destacados de referencia — foto de fondo "lifestyle" en primera persona, captura del win recortada como tarjeta en el centro, y 2 o 3 textos con estilo de texto nativo de Instagram (gancho arriba, resultado abajo). Usala cuando Nacho pida "historias de testimonios", "destacada de resultados", "subí estos comprobantes como historias" o "como las historias de referencia".
---

# Historias de testimonios (estructura aprobada)

Referencia analizada: un destacado de 31 historias de una agencia de contenido (frames en `trabajo/referencias-historias/`, privado).
Son **fotos fijas** (se suben como imagen; Instagram las pasa a 15 s con música). No hay animación.

## Las 3 capas de cada historia

1. **Fondo: foto real en primera persona, a pantalla completa (1080×1920).**
   Auto (volante, piernas, consola), avión (ventanilla, pantalla del asiento), escritorio con notebook, café, living con ventanal, pileta, valija, reloj en la muñeca.
   Color cálido/teal tipo "preset" de celular. No se desenfoca. La foto cuenta "vida de resultado" sin decirlo.
   **Las fotos las pasa Nacho** (o salen de sus B-rolls). No inventar fondos.
2. **Tarjeta: la captura del win, recortada a lo importante.**
   - Solo el mensaje o el panel que prueba el resultado (no el chat entero): mensaje de Discord/WhatsApp/Whop con avatar + nombre + texto + reacciones, panel de ventas, tabla de cierre de mes, ranking del CRM.
   - Ancho ≈ 70–75 % de la pantalla (≈ 760–800 px), centrada, entre el 22 % y el 72 % del alto.
   - Esquinas redondeadas (≈ 24 px) y sombra suave; el fondo se ve alrededor.
   - Datos sensibles tapados con nuestra herramienta (`herramientas/tapar_datos.py`, cajas finitas rojo apagado). Los montos y el resultado quedan visibles.
3. **Textos (máximo 3 bloques), con los estilos de texto de Instagram:**
   - **Arriba — gancho corto (1 línea, 2–4 palabras):** "SEGUIMOS…", "CERRAMOS CON ESTA 💣", "VICTORIA ÉPICA ⤵️", "una más for the records", "empezamos tranqui…", "Y lo más importante…".
   - **Abajo — el resultado (1–2 líneas):** `@cliente` subrayado + número + plazo + condición difícil.
     Fórmula: **@quién + cuánto + en cuánto tiempo + "con/sin" algo que lo hace creíble**.
     Ej.: "@caro 40K en 3 meses con 6500 seguidores." / "17K con su consultoría con 9000 seguidores." / "Cuando nos contrató estaba en 5K/mes. Sólo 3 meses trabajando juntos."
   - **Remate opcional (1 línea):** opinión o golpe: "Andá a buscarla al ángulo." / "Es hora de ajustar las tuercas. Algo raro hay." / "Sin marca personal, sin anuncios, sin contenido."
   - Siempre con caja de fondo (nunca texto suelto sobre la foto). Estilos que usan, en este orden de frecuencia:
     1. Caja **blanca** con letra **negra** bold (gancho).
     2. Caja **negra** con letra **blanca** (resultado / remate).
     3. Caja negra con **resplandor de color** alrededor (amarillo es el principal; también rosa/violeta, celeste o verde) para el dato más fuerte.
     4. Caja **verde** para frases de festejo ("10K upfront BABY ✅").
     5. Letra condensada (estilo "Modern" de Instagram) para frases largas; bold itálica ("Strong") para CTA.
   - Emojis al final de frase, uno solo: ✅ 🔥 ⤵️ ❤️ 🏆 💣 ‼️ 🐋.
   - Primera persona del plural y tono de festejo: "seguimos", "cerramos", "tenemos a los mejores clientes".

## Cómo se arma la secuencia del destacado
- **Historia 1 = CTA:** "Si querés entender la estrategia con la que logramos días como estos ⤵️ … Respondé «PALABRA» ⤵️".
- Después, testimonios variados: mensaje con monto → panel con gráfico → tabla de fin de mes → ranking → "antes/después" de un mismo cliente (dos historias seguidas: "Cuando nos contrató estaba en 5K" y "Así está hoy, 3 meses después ⤵️").
- Cada 6–8 historias, una de interacción: encuesta/quiz ("¿En cuánto cierra el mes? 35/37/40", "VOTEN ⤵️") o un video corto a cámara.
- No repetir el mismo cliente ni el mismo tipo de captura dos veces seguidas.
- Cierre fuerte: el caso más grande con resplandor ("64K EN 4 MESES CON 8800 SEGUIDORES ‼️").

## Diferencias que aplicamos nosotros
- Ellos muestran nombres y @ de clientes; **nosotros tapamos apellidos, contactos y datos de cuenta** (pedido de Nacho). Si el cliente dio permiso, se puede poner su @.
- Nombres de empresas propias o del socio (Prestigio Pagos, Ecom, la mitad de "Growing ML") van tapados.

## Pasos
1. Recortar de cada captura el mensaje/panel que prueba el resultado (y tapar datos).
2. Elegir fondo de las fotos de Nacho, que no se repita seguido.
3. Escribir gancho + resultado (+ remate) con la fórmula; mostrarle los textos a Nacho antes de exportar.
4. Componer 1080×1920 (fondo → tarjeta con sombra → cajas de texto) y exportar JPG.
5. Subir a Drive en orden mezclado (`historia_01…`) y guardar el código en el repo.

## Plantilla CLOSERS CLUB (aprobada por Nacho, dic 2026)
- **Objetivo:** mostrar que los alumnos venden, que parezca natural y no armado.
- **Fondo:** negro con arcos dorados y logo CLOSERS CLUB arriba (privado: `trabajo/historias-closers/fondo_closers_club.png`).
- **La captura del chat va entera y tal cual** (una sola tarjeta, todo el ancho, encabezado + comprobante + mensaje). Se puede recortar arriba/abajo para que entre, pero que se vea natural. Datos sensibles tapados como siempre.
- **Un solo texto arriba, corto, en caja blanca:** "BOOM 💥", "TOP 🏆", "UNA MÁS 🔥", "SEGUIMOS 🔥", "OTRA VENTA DEL CLUB 🚀", "Y OTRA MÁS 💣". Ir alternando, sobre todo BOOM y TOP con el trofeo.
- **NO** poner en el texto el nombre de la persona, el país, la moneda ni explicaciones ("cobrado en guaraníes", "desde Perú": NO).
- **Emojis siempre de Apple** (PNG de Emojipedia), nunca los de Google/Noto.
- Herramienta: `herramientas/componer_historias.py`.
- **Antes de subir a cualquier lado (Drive, Instagram) preguntarle a Nacho dónde.**
- **Mechar con fotos de Nacho (aprobado):** cada 5-6 historias de fondo CLOSERS CLUB, una con foto suya de fondo (avión, viaje, ciudad de noche…), un poco oscurecida, mismo texto corto arriba y la tarjeta grande desde arriba (y≈300). Un testimonio por imagen. Herramienta: `herramientas/componer_historias_foto.py`.
- **Cada captura se usa una sola vez** en todo el destacado; descartar capturas repetidas (la misma venta mandada dos veces) y las que no son testimonios (SMS, códigos).
- Revisar siempre a ojo que no quede un apellido a la vista antes de entregar.
