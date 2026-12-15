# Alan · "No pego una" (pixel art)

Misma historia y voces que `reels/alan-indicador-3d/` (usa `voz/dialogo.wav` de esa carpeta como `public/voz.wav`), en estilo videojuego 16-bit:
STAGE 1-2-3, vidas y saldo arriba, MISS / GAME OVER, "PLAYER 2 SE UNIÓ", cuadro de diálogo tipo RPG con texto a máquina, palabras de impacto, LEVEL UP, "¡Conseguiste el prompt!" y CTA arcade "Comentá INDICADOR".

- Todo se dibuja en 270×480 y se escala ×4 sin suavizado. Fuente: Press Start 2P (OFL).
- Sonidos y música chiptune generados con `chip.py` (numpy).
- Render: `npx remotion render src/index.ts Reel out.mp4` (no necesita WebGL, tarda ~5 min).
