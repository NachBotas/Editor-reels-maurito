import { rng, prog, easeBack } from './util.js';
// Paper cut-out / collage stop motion at 12 fps with per-frame jitter.
let grain;
export function init() { grain = document.createElement('canvas'); grain.width = 720; grain.height = 1280; const g = grain.getContext('2d'); const r = rng(5);
  for (let i = 0; i < 26000; i++) { g.fillStyle = r() < .5 ? 'rgba(80,50,20,0.10)' : 'rgba(255,255,255,0.12)'; g.fillRect(r() * 720, r() * 1280, 1 + r() * 3, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(90,60,30,0.07)'; g.lineWidth = 1; g.beginPath(); const y = r() * 1280; g.moveTo(0, y); g.lineTo(720, y + (r() - .5) * 40); g.stroke(); } }
function torn(ctx, x, y, w, h, seed, col, rot = 0, shadow = true) {
  const r = rng(seed), pts = []; const edge = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const f = i / n; pts.push([ax + (bx - ax) * f + (r() - .5) * 7, ay + (by - ay) * f + (r() - .5) * 7]); } };
  edge(0, 0, w, 0, 14); edge(w, 0, w, h, 10); edge(w, h, 0, h, 14); edge(0, h, 0, 0, 10);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  if (shadow) { ctx.shadowColor = 'rgba(40,20,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 8; }
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
export function render(ctx, t, W, H) {
  const f = Math.floor(t * 12), tq = f / 12, j = rng(1000 + f); const jit = (a = 3) => (j() - .5) * a;
  ctx.fillStyle = '#d8c09a'; ctx.fillRect(0, 0, W, H); ctx.drawImage(grain, jit(6), jit(6));
  // background paper strips
  torn(ctx, -40, 120, 820, 260, 1, '#c84b31', -0.04 + jit(.01)); torn(ctx, -30, 860, 800, 200, 2, '#2d4263', 0.03 + jit(.01));
  // coin cut-out
  const cp = easeBack(prog(tq, 0.1, 0.5)); if (cp > 0) { ctx.save(); ctx.translate(530 + jit(), 300 + jit()); ctx.rotate(tq * 0.8); ctx.scale(cp, cp);
    ctx.shadowColor = 'rgba(40,20,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 8; ctx.fillStyle = '#f2b134'; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#a8701a'; ctx.lineWidth = 8; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#7a4d10'; ctx.font = '900 140px "DejaVu Serif"'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 50); ctx.restore(); }
  // ransom-note letters
  const word = [['S', '#f6f1e9', '#111', 'DejaVu Serif'], ['U', '#111', '#f2b134', 'Inter'], ['B', '#c84b31', '#fff', 'DejaVu Sans Mono'], ['E', '#f6f1e9', '#2d4263', 'Carlito']];
  word.forEach(([ch, bg, fg, font], i) => { const p = easeBack(prog(tq, 0.35 + i * 0.12, 0.6 + i * 0.12)); if (p <= 0) return; const r = rng(50 + i);
    const x = 60 + i * 150, y = 560 + (r() - .5) * 40, rot = (r() - .5) * 0.35 + jit(.03);
    ctx.save(); ctx.translate(x + 65, y + 80); ctx.scale(p, p); ctx.translate(-65, -80); torn(ctx, 0, 0, 130, 160, 60 + i, bg, rot);
    ctx.translate(65, 80); ctx.rotate(rot); ctx.fillStyle = fg; ctx.font = `900 ${110 + i * 6}px "${font}"`; ctx.textAlign = 'center'; ctx.fillText(ch, 0, 40); ctx.restore(); });
  // arrow cut-out
  const ap = prog(tq, 1.0, 1.4); if (ap > 0) { ctx.save(); ctx.translate(360 + jit(), 820 - ap * 40 + jit()); ctx.rotate(-0.5 + jit(.02)); ctx.scale(ap, ap);
    ctx.shadowColor = 'rgba(40,20,0,0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 8; ctx.fillStyle = '#f6f1e9';
    ctx.beginPath(); ctx.moveTo(-160, 22); ctx.lineTo(60, 22); ctx.lineTo(60, 60); ctx.lineTo(160, 0); ctx.lineTo(60, -60); ctx.lineTo(60, -22); ctx.lineTo(-160, -22); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // tape pieces
  const tp = prog(tq, 1.3, 1.5); if (tp > 0) { ctx.save(); ctx.globalAlpha = 0.75 * tp; ctx.fillStyle = '#efe6c8'; ctx.translate(120, 1120); ctx.rotate(-0.2); ctx.fillRect(0, 0, 180, 50); ctx.restore();
    torn(ctx, 140, 1080, 470, 120, 9, '#f6f1e9', 0.02 + jit(.01)); ctx.save(); ctx.translate(375, 1160); ctx.rotate(0.02); ctx.fillStyle = '#111'; ctx.font = '700 italic 54px Carlito'; ctx.textAlign = 'center'; ctx.fillText('collage · stop motion', 0, 0); ctx.restore(); }
}
