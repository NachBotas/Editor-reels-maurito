# Estilos de animación (muestras)

Ocho estilos dibujados 100% con código (Canvas 2D y three.js), 2 s cada uno, 720×1280.

| # | Estilo | Archivo |
| --- | --- | --- |
| 1 | Pixel art 16-bit | `styles/pixel.js` |
| 2 | 3D low-poly estilo PS2 | `styles/ps2.js` |
| 3 | Vectorial plano | `styles/flat.js` |
| 4 | Motion graphics premium | `styles/glass.js` |
| 5 | Collage / papel recortado | `styles/paper.js` |
| 6 | Synthwave 80s | `styles/synth.js` |
| 7 | Terminal + VHS | `styles/vhs.js` |
| 8 | Dibujo a mano | `styles/sketch.js` |

`hoja.png` es una captura de cada uno y `muestras.mp4` el video con los 8.

## Cómo renderizar

```bash
cd estilos-animacion && npm init -y && npm i three@0.160.0
python3 -m http.server 8765 --bind 127.0.0.1 &
node render.js pixel 30 2   # cuadros en frames/pixel/
ffmpeg -framerate 30 -i frames/pixel/%04d.png -c:v libx264 -pix_fmt yuv420p pixel.mp4
```
