# Corrección D-Log (DJI Osmo) → look cine cálido/teal

Referencia analizada: reel con clave baja, fondo verde azulado oscuro, piel cálida anaranjada, luces amarillo verdosas.

Medidas de la referencia (Lab):
- Negros: L≈2 (RGB ~5-8), no negro puro. Mediana de la imagen L≈9: casi todo en sombra.
- Sombras: casi neutras, con un toque frío (croma ~2).
- Pared/fondo: RGB ≈ [18,24,29], verde azulado.
- Piel: RGB ≈ [125,82,60], L≈38-44, tono (hue) ≈52°, croma ≈25.
- Remera negra: neutra, L≈11.
- Luces: amarillo verdosas (hue ≈95°).
- Acento de subtítulos: lima #bfec3c.

Receta (ffmpeg): ver `filter.txt` del corte. Pasos:
1. Curva base D-Log → contraste.
2. Dos pasadas: cara (más luz, más cálida) y fondo (más oscuro, verde azulado en medios, luces cálidas para que la lámpara siga naranja).
3. Se mezclan con `maskedmerge` usando `mascara_cara.png` (elipse difusa en cara + torso).
4. Global: saturación 1.35, contraste 1.03.

```
FG  curves=all='0/0 0.2/0.23 0.45/0.61 0.7/0.84 1/0.97',colorbalance=rm=0.07:gm=-0.005:bm=-0.07:rh=0.03:bh=-0.05
BG  curves=all='0/0 0.25/0.08 0.5/0.22 0.75/0.4 0.9/0.62 1/0.86',colorbalance=rs=-0.05:bs=0.06:rm=-0.07:gm=0.01:bm=0.05:rh=0.06:gh=0.015:bh=-0.09
BASE curves=all='0/0.0 0.06/0.02 0.2/0.17 0.4/0.47 0.62/0.74 0.86/0.92 1/0.97'
GLOBAL colorbalance=rs=-0.01:bs=0.012,eq=saturation=1.35:contrast=1.03
```
La máscara es fija: sirve cuando la cara está centrada (gimbal con seguimiento).
