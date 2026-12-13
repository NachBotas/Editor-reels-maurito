import { prog, easeOut, easeInOut, rr, rng } from './util.js';
// Premium motion graphics: dark stage, glass card, line chart, kinetic type, counter.
const A = '#3DFF8F';
export function render(ctx, t, W, H) {
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W / 2, 640, 0, W / 2, 640, 700); g.addColorStop(0, 'rgba(61,255,143,0.22)'); g.addColorStop(1, 'rgba(61,255,143,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // kinetic words
  const words = [['EL MERCADO', '#fff', 0.05], ['NO ESPERA', A, 0.3]];
  words.forEach(([w, col, d], i) => { const p = easeOut(prog(t, d, d + 0.45)); ctx.save(); ctx.globalAlpha = p; ctx.translate(60, 230 + i * 100 + (1 - p) * 60);
    ctx.font = '900 92px Inter'; ctx.letterSpacing = '-5px'; ctx.fillStyle = col; if (col === A) { ctx.shadowColor = A; ctx.shadowBlur = 30 * p; } ctx.fillText(w, 0, 0); ctx.restore(); });
  // glass card
  const cp = easeOut(prog(t, 0.35, 0.9)); ctx.save(); ctx.globalAlpha = cp; ctx.translate(W / 2, 760 + (1 - cp) * 80); ctx.scale(0.92 + 0.08 * cp, 0.92 + 0.08 * cp);
  const cw = 600, ch = 520; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  g = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); g.addColorStop(0, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(255,255,255,0.03)'); ctx.fillStyle = g; rr(ctx, -cw / 2, -ch / 2, cw, ch, 36); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '600 30px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('BTC / USD', -cw / 2 + 40, -ch / 2 + 64);
  // live chip
  const pulse = 0.5 + 0.5 * Math.sin(t * 8); ctx.fillStyle = 'rgba(255,59,59,0.15)'; rr(ctx, cw / 2 - 150, -ch / 2 + 32, 110, 46, 23); ctx.fill();
  ctx.fillStyle = `rgba(255,59,59,${0.5 + pulse * 0.5})`; ctx.beginPath(); ctx.arc(cw / 2 - 124, -ch / 2 + 55, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#ff5b5b'; ctx.font = '700 24px Inter'; ctx.fillText('LIVE', cw / 2 - 106, -ch / 2 + 64);
  // counter
  const v = Math.round(127 * easeInOut(prog(t, 0.6, 1.6))); ctx.font = '900 110px Inter'; ctx.letterSpacing = '-4px'; ctx.fillStyle = A; ctx.shadowColor = A; ctx.shadowBlur = 24; ctx.fillText(`+${v}%`, -cw / 2 + 36, -ch / 2 + 190); ctx.shadowBlur = 0; ctx.letterSpacing = '0px';
  // chart
  const r = rng(4), N = 40, pts = []; let y = 0; for (let i = 0; i < N; i++) { y += (r() - 0.38) * 22; pts.push([-cw / 2 + 40 + i * (cw - 80) / (N - 1), ch / 2 - 60 - y - i * 3]); }
  const lp = easeInOut(prog(t, 0.6, 1.6)) * (N - 1), k = Math.floor(lp);
  const vis = pts.slice(0, k + 1); if (k < N - 1) { const f = lp - k; vis.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]); }
  if (vis.length > 1) { g = ctx.createLinearGradient(0, -40, 0, ch / 2 - 40); g.addColorStop(0, 'rgba(61,255,143,0.35)'); g.addColorStop(1, 'rgba(61,255,143,0)');
    ctx.beginPath(); ctx.moveTo(vis[0][0], ch / 2 - 40); vis.forEach(p => ctx.lineTo(...p)); ctx.lineTo(vis.at(-1)[0], ch / 2 - 40); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); vis.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.strokeStyle = A; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.shadowColor = A; ctx.shadowBlur = 16; ctx.stroke();
    const e = vis.at(-1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e[0], e[1], 9, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(61,255,143,${1 - (t * 2 % 1)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e[0], e[1], 9 + (t * 2 % 1) * 30, 0, 7); ctx.stroke(); }
  ctx.restore();
  // cursor clicking button
  const bp = easeOut(prog(t, 1.2, 1.6)); if (bp > 0) { ctx.save(); ctx.globalAlpha = bp; const press = t > 1.75 && t < 1.85 ? 0.94 : 1; ctx.translate(W / 2, 1150); ctx.scale(press, press);
    ctx.fillStyle = A; rr(ctx, -200, -46, 400, 92, 46); ctx.fill(); ctx.fillStyle = '#04140a'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.fillText('QUIERO EMPEZAR', 0, 13); ctx.restore();
    const cx = W / 2 + 120 + (1 - easeOut(prog(t, 1.3, 1.75))) * 160, cy = 1170 + (1 - easeOut(prog(t, 1.3, 1.75))) * 90;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 52); ctx.lineTo(cx + 14, cy + 40); ctx.lineTo(cx + 26, cy + 64); ctx.lineTo(cx + 36, cy + 58); ctx.lineTo(cx + 24, cy + 36); ctx.lineTo(cx + 42, cy + 34); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
