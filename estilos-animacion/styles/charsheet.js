import { drawGuy, drawBlob } from './chars.js';
import { bg } from './charscene.js';
export function render(ctx, t, W, H) {
  bg(ctx, t, W, H);
  ctx.font = '900 54px Inter'; ctx.fillStyle = '#1d1a17'; ctx.letterSpacing = '-2px'; ctx.fillText('Personajes', 50, 110); ctx.font = 'italic 400 54px "DejaVu Serif"'; ctx.fillStyle = '#e0643a'; ctx.fillText('en código', 360, 110); ctx.letterSpacing = '0px';
  drawGuy(ctx, 130, 640, 0.5, { mouth: 'smile' }); drawGuy(ctx, 360, 640, 0.5, { mouth: 'open', wave: 1, brow: 0.3 }); drawGuy(ctx, 590, 640, 0.5, { mouth: 'o', brow: 1, look: 0.6 });
  drawBlob(ctx, 130, 1100, 0.85, { mood: 'happy' }); drawBlob(ctx, 360, 1100, 0.85, { mood: 'angry', gloves: true }); drawBlob(ctx, 590, 1100, 0.85, { mood: 'wow', blink: 0 });
  ctx.font = '600 26px Inter'; ctx.fillStyle = '#8a7b70'; ctx.textAlign = 'center';
  ['normal', 'saluda', 'sorprendido'].forEach((s, i) => ctx.fillText(s, 130 + i * 230, 690)); ['feliz', 'enojado', 'wow'].forEach((s, i) => ctx.fillText(s, 130 + i * 230, 1150));
}
