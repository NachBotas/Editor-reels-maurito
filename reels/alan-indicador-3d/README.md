# Alan · "No pego una" (3D estilo juguete)

Reel 3D (three.js dentro de Remotion): Alan falla 3 intentos de trading, Claude (bichito de cubitos naranja) le arma un indicador de 3 fases (acumulación, manipulación, expansión). CTA "Comentá INDICADOR".

- Voces ElevenLabs (ya generadas, NO regenerar): Alan = Nahuel, Claude = Juanchi. Diálogo armado en `voz/dialogo.wav` con `timeline.py`.
- Estilo: habitación cozy violeta, todo redondeado tipo plastilina, desenfoque (BokehPass). Referencia: instagram.com/p/Dg8DBQSBH-W
- Render: copiar `src/` a un proyecto Remotion con three@0.160.0, `public/voz.wav` = `voz/dialogo.wav`, sfx y música; `npx remotion render src/index.ts Reel out.mp4 --gl=swangle`.
