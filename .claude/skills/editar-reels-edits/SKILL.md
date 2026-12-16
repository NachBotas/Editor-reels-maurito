---
name: editar-reels-edits
description: Edita reels verticales de cabeza parlante DENTRO de la app Edits para Mac (de Instagram) controlándola desde Claude Code con el puente MCP «insta-edits». Comprueba el equipo y la conexión, hace una entrevista corta, y edita en pasadas dentro del proyecto de Edits - corte de silencios y falsos inicios, subtítulos con estilos Viegas (palabra clave, palabra a palabra, karaoke, titular, minimal, cristal), textos y tarjetas animadas, zooms suaves con fotogramas clave, transiciones, efectos de sonido y exportación 1080×1920. Cuando Edits no llega, crea motion graphics propios en código (motion-graphics-claude / motion-graphics-viegas / hyperframes), los exporta a ~/Movies y los importa como capas. Úsala cuando pida «edita mi reel en Edits», «usa la app Edits», «Edits para Mac con Claude», «conecta Edits» o preparar un reel para Instagram con Edits, aunque no nombre la skill. Solo macOS con Apple silicon. Kit gratuito de Viegas Estudio.
---

# Editar reels en Edits para Mac (método Viegas Estudio)

Habla en español claro y sin jerga. Antes de cada paso, explica en una frase qué vas a hacer. No pidas a la persona que escriba comandos: ejecútalos tú. La única excepción es copiar o introducir el token de Edits, que solo puede hacerlo ella.

`{SKILL}` es la carpeta de esta skill. Referencias:
- `{SKILL}/docs/estilos-subtitulos.md`: los 6 estilos de subtítulos, con valores exactos.
- `{SKILL}/docs/motion-y-efectos.md`: recetas de zooms, textos, tarjetas, transiciones, motion graphics y sonido.
- `{SKILL}/docs/prompts.md`: frases listas para usar.
- `{SKILL}/docs/problemas.md`: errores conocidos y cómo resolverlos.

## Paso A · Comprobar equipo y conexión
1. Ejecuta `uname -sm` y confirma que es **Darwin arm64**. Si no lo es, explica que Edits para Mac y su automatización solo funcionan en un Mac con chip M1 o posterior, y para. Ofrece la skill `editar-reels-claude` como alternativa.
2. Ejecuta `bash "{SKILL}/scripts/check_edits.sh"`.
3. Si no hay conexión, guía la instalación (pide permiso antes de instalar):
   - En Edits: **Ajustes › Automation › Enable Automation Server**. La persona copia el **Access token**. Nunca le pidas que lo pegue en el chat.
   - Plugin (recomendado): la persona escribe en Claude Code `/plugin marketplace add faisalkhanzemi/insta-edits-for-claude` y `/plugin install insta-edits@insta-edits`. Claude Code le pide el token sin enseñarlo.
   - O a mano: `pipx install insta-edits`. Después la persona ejecuta `insta-edits set-token` en su Terminal (así el token no pasa por el chat). Por último, `claude mcp add --scope user edits -- insta-edits serve`.
   - Reinicia Claude Code y comprueba con `/mcp` y `insta-edits doctor`.
4. **Descubre las herramientas.** Las herramientas de Edits **no están documentadas y cambian con cada versión**. Nunca supongas un nombre: búscalas (ToolSearch con «edits»). Hay unas 32 en la pantalla de inicio y unas 274 con un proyecto abierto. La lista cambia al abrir un proyecto, así que **vuelve a buscar después de abrirlo**. Si el plugin instaló su skill `edits`, léela primero. Apunta en `proyecto.json` → `herramientas` el nombre que uses para cada tarea (importar, cortar, texto, subtítulos, fotograma clave, transición, audio, exportar) para no tener que volver a buscarlo.

## Paso B · Preparar los archivos
- Edits solo importa desde **~/Movies**. Rechaza Descargas, Escritorio, carpetas temporales y carpetas de proyecto.
- Usa la carpeta `~/Movies/Reels con Edits/` con `Tomas/`, `Graficos/`, `Musica/`, `Sonidos/` y `Exportados/`. Si la toma está en otro sitio, **cópiala** ahí; nunca la muevas ni la modifiques.
- Pasa siempre **rutas absolutas** (`/Users/<usuario>/Movies/...`). Edits no entiende `~`.

## Paso C · Entrevista (AskUserQuestion, una tanda de 4 como máximo, tu recomendación primero)
No preguntes lo que ya sabes: mira `proyecto.json` y `Mi estilo/Reglas-de-estilo.md` si existen.
1. **Toma:** los vídeos más recientes de `Tomas/`.
2. **Subtítulos:** Palabra clave Viegas (recomendado) · Palabra a palabra · Karaoke · Titular + subtítulo · Minimal · Cristal · Sin subtítulos.
3. **Gráficos:** Equilibrado (recomendado: zooms + 3-5 textos o tarjetas) · Pocos (solo zooms y 1-2 textos) · Muchos (también motion graphics propios hechos en código).
4. **Música:** de la biblioteca de Edits (avisa de que la exportación final se hace desde la ventana de Edits) · la mía (`Musica/`) · sin música.

Guarda las respuestas en `~/Movies/Reels con Edits/<AAAA-MM-DD tema>/proyecto.json`. Si la sesión se corta, retoma desde ahí.

## Paso D · Edición en pasadas (cada pasada termina con una vista previa)
Antes de cada pasada, lee la línea de tiempo con la herramienta que la describe. Después de cada cambio, vuelve a leerla para confirmar que se hizo. Si una herramienta falla, no reintentes a ciegas: lee el error, vuelve a mirar las herramientas disponibles y busca otra.

1. **Montaje:** crea el proyecto 9:16 e importa la toma. Para la transcripción, usa los subtítulos automáticos de Edits si existen; si no, Whisper en local. Con ella quita silencios de más de 0,35 s, falsos inicios, tomas repetidas (deja siempre **el último intento** de cada frase) y muletillas evidentes. Antes de cortar, enseña la lista de cortes.
2. **Subtítulos:** aplica el estilo elegido. Propón primero las palabras clave (como máximo 1 por frase) y pide el visto bueno.
3. **Ritmo y zooms:** punch-in del 108-112 % en cada frase importante, con curva suave, y un zoom lento de 100 a 104 % en los tramos largos. Nunca cortes la cabeza ni tapes la cara con texto. Zona segura: 250 px arriba, 420 px abajo y 120 px a la derecha (los botones de Instagram).
4. **Textos y tarjetas:** titular del gancho en los primeros 2 s, tarjetas con datos o listas y el CTA final («Comenta X»). Usa las animaciones nativas de Edits.
5. **Motion graphics propios** (solo con «Muchos» o cuando Edits no tenga el efecto):
   - Si está instalada **`motion-graphics-claude`** (kit gratuito de Viegas Estudio), úsala en su modo reel con la toma **ya cortada** que exportes de Edits (1080×1920). Te devuelve `delante.mov` (palabras clave, tarjetas, lista, CTA), `detras.mov` (texto detrás de la cabeza) y `plan.json` con los tiempos. Copia `delante.mov` a `Graficos/` e impórtalo como capa superpuesta en el segundo 0. Para el texto detrás de la cabeza, Edits necesitaría recortar al sujeto: si tiene esa herramienta úsala; si no, pide a `motion-graphics-claude` que haga el reel completo y vuelve a importarlo a Edits solo para los subtítulos y la música.
   - Para piezas sueltas (logo 3D, contador, transición, interfaz), usa `motion-graphics-claude`, `motion-graphics-viegas` o `hyperframes` a 1080×1920.
   - Si Edits no respeta la transparencia, renderiza sobre verde #00FF00 o haz la pieza a pantalla completa. Colócalo todo en su segundo exacto, según `plan.json`.
6. **Sonido:** whoosh en las transiciones, pop en las palabras clave y riser antes del CTA. Pon la música a -18 dB bajo la voz. Si la canción es de la biblioteca de Edits, pídela por su **título exacto**.
7. **Vista previa y exportación:** genera la vista previa, saca 4-6 fotogramas y revísalos (texto legible, zona segura, cara libre). Exporta en 1080×1920 a `Exportados/`. Si hay música de la biblioteca, **no exportes desde la automatización** (sale en silencio): pide a la persona que exporte desde la ventana de Edits.

## Reglas
- **No publiques nunca** en Instagram, salvo que la persona te lo pida de forma explícita para un vídeo concreto.
- No borres proyectos de Edits sin preguntar. Antes de un cambio grande, duplica el proyecto.
- Edits tiene que estar abierto. Si la conexión cae, espera a que vuelva (el puente reintenta cada 5 s). No repitas acciones que quizá ya se hicieron: vuelve a leer la línea de tiempo.
- Al terminar, guarda en `Mi estilo/Reglas-de-estilo.md` lo que la persona haya aprobado (estilo de subtítulos, colores, tipografía, ritmo) para el próximo reel.
- El puente es un proyecto no oficial. Si algo deja de funcionar tras una actualización de Edits, ejecuta `insta-edits doctor --json` y propón reportarlo.
