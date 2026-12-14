import { drawTrader } from './trader.js';
import { bg } from './charscene.js';
export function render(ctx, t, W, H) {
  bg(ctx, t, W, H);
  ctx.textAlign = 'left'; ctx.font = '900 52px Inter'; ctx.fillStyle = '#1d1a17'; ctx.fillText('Tu personaje', 50, 100);
  ctx.font = 'italic 400 52px "DejaVu Serif"'; ctx.fillStyle = '#e0643a'; ctx.fillText('trader', 420, 100);
  const poses = [
    ['normal', { mouth: 'smile' }],
    ['explica', { mouth: 'open', armR: 2.3, handR: 'point', brow: 0.3, look: 0.4 }],
    ['duda', { mouth: 'flat', brow: -0.8, look: -0.6, tilt: -0.08, armL: 0.6, armR: 0.6, handL: 'open', handR: 'open' }],
    ['festeja', { mouth: 'grin', armL: 2.7, armR: 2.7, handL: 'open', handR: 'open', brow: 0.6 }],
    ['sorprendido', { mouth: 'o', brow: 1, armL: 1.0, armR: 1.0, handL: 'open', handR: 'open' }],
    ['serio', { mouth: 'flat', brow: -0.3, armR: 1.55, handR: 'point' }],
  ];
  poses.forEach(([name, p], i) => { const x = 130 + (i % 3) * 230, y = 620 + Math.floor(i / 3) * 560;
    drawTrader(ctx, x, y, 0.5, p); ctx.textAlign = 'center'; ctx.font = '600 26px Inter'; ctx.fillStyle = '#8a7b70'; ctx.fillText(name, x, y + 50); });
}
