# editar-reels-edits · instalación

Skill gratuita de **Viegas Estudio** para editar tus Reels **dentro de Edits para Mac** (la app de Instagram) pidiéndoselo a Claude Code.

> Funciona solo en un **Mac con chip M1 o posterior**. Usa «Insta Edits for Claude», un puente gratuito y no oficial (no es de Meta ni de Anthropic). Si Edits se actualiza, puede dejar de funcionar durante un tiempo.

## 1. Instalar la skill
**Opción A: copiar la carpeta**
1. Descomprime el `.zip`. Tendrás la carpeta `editar-reels-edits` (dentro está `SKILL.md`).
2. Cópiala en `~/.claude/skills/editar-reels-edits`. En Finder, pulsa Cmd+Mayús+G y escribe `~/.claude/skills`. La carpeta `.claude` está oculta: pulsa Cmd+Mayús+. para verla.
3. Comprueba que queda así: `.claude/skills/editar-reels-edits/SKILL.md`, sin una carpeta repetida dentro.

**Opción B: que lo haga Claude Code.** Abre Claude Code en la carpeta donde descargaste el `.zip` y escribe:
> Descomprime editar-reels-edits.zip y copia la carpeta editar-reels-edits en mi carpeta ~/.claude/skills

## 2. Conectar Edits (una sola vez)
1. En Edits: **Ajustes › Automation › Enable Automation Server**. Copia el **Access token** y no se lo enseñes a nadie.
2. En Claude Code escribe:
   ```
   /plugin marketplace add faisalkhanzemi/insta-edits-for-claude
   /plugin install insta-edits@insta-edits
   ```
   Pega el token cuando te lo pida.
3. Reinicia Claude Code y escribe `/mcp`. Tiene que salir **edits** como conectado.

## 3. Tu primer reel
1. Guarda tu toma en **Películas** (`~/Movies`). Edits no abre vídeos de Descargas ni del Escritorio.
2. Abre Edits y deja la ventana abierta.
3. En Claude Code escribe:
   > Usa editar-reels-edits: edita mi último reel en Edits con subtítulos palabra clave y zooms suaves.

Claude te hará 4 preguntas y editará en pasadas, enseñándote una vista previa en cada una.

## 4. Más motion graphics (opcional)
Si además instalas la skill gratuita **motion-graphics-claude**, Claude puede crear tarjetas, listas, logos 3D y el CTA «Comenta X» en código e importarlos a Edits como capa.

## Lo que hay dentro
- `SKILL.md`: las instrucciones para Claude.
- `docs/estilos-subtitulos.md`: 6 estilos de subtítulos.
- `docs/motion-y-efectos.md`: zooms, textos, transiciones y sonido.
- `docs/prompts.md`: frases listas para usar.
- `docs/problemas.md`: problemas conocidos y cómo resolverlos.
- `scripts/check_edits.sh`: comprueba que todo está conectado.
