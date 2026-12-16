# Problemas conocidos

| Qué pasa | Por qué | Qué hacer |
|---|---|---|
| `edits` no sale en /mcp | El servidor está apagado o el token es incorrecto | Edits › Ajustes › Automation; ejecuta `insta-edits doctor` |
| No importa el vídeo | La ruta está fuera de ~/Movies o usa `~` | Copia el vídeo a ~/Movies y pasa la ruta completa |
| Faltan las herramientas de edición | No hay ningún proyecto abierto | Abre el proyecto y vuelve a buscar las herramientas |
| La exportación sale sin música | Canción de la biblioteca de Edits con exportación automática | Exporta desde la ventana de Edits |
| Mete otra canción | Se pidió la canción por su ID | Pídela por su título exacto |
| Una herramienta cambia de nombre o falla tras actualizar Edits | La API no está documentada | Vuelve a buscar las herramientas, ejecuta `insta-edits doctor --json` y repórtalo |
| Se corta la conexión | Edits se ha cerrado | Abre Edits; el puente vuelve a conectar solo cada 5 s |
