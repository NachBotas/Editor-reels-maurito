# Color "cine suave" (aprobado por Nacho, dic 2026)

Para la cámara 4K (iPhone/DJI en modo normal, no D-Log) de los reels de pantalla dividida (cara arriba, iPad abajo).
Es solo una corrección de color: más intensidad de color, la cara con un poco menos de brillo y un orange-teal muy leve.
Nada de suavizar la piel (Nacho lo rechazó) ni de subir el contraste (no le gusta el negro muy duro).

```
curves=all='0/0.015 0.25/0.245 0.5/0.49 0.75/0.73 1/0.96',
colorbalance=rs=-0.025:gs=0.005:bs=0.03:rm=0.012:bm=-0.012:rh=0.015:bh=-0.02,
vibrance=intensity=0.18,
eq=saturation=1.08:contrast=0.98
```

Se aplica después de recortar y escalar (`format=gbrp,<filtro>,format=yuv420p`).

Probado y rechazado:
- Curva en S con contraste 1.05 y viñeta: "muy saturado, mucho contraste".
- Look cine marcado (negros azulados levantados): "más suave, solo corrección de color".
- Suavizado de piel (smartblur): "lo del suavizado no".
