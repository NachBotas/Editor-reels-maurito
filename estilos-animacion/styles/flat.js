import { prog, easeOut, easeBack, rr } from './util.js';
// Flat vector explainer: pastel palette, simple character, springy pops.
export function render(ctx, t, W, H) {
  ctx.fillStyle = '#FFF1E0'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FFD9B3'; ctx.beginPath(); ctx.arc(600, 260, 260 + Math.sin(t * 2) * 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#C9E8E3'; ctx.beginPath(); ctx.arc(80, 1100, 220, 0, 7); ctx.fill();
  // floor
  ctx.fillStyle = '#F4C89A'; ctx.fillRect(0, 1010, W, 270);
  // bar chart
  const bars = [['#FF6B6B', 160], ['#FFC145', 250], ['#2EC4B6', 360], ['#3D5AFE', 500]];
  bars.forEach(([col, h], i) => { const p = easeBack(prog(t, 0.15 + i * 0.14, 0.6 + i * 0.14)); const bh = h * p;
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; rr(ctx, 382 + i * 78, 1010 - bh + 12, 60, bh, 14); ctx.fill();
    ctx.fillStyle = col; rr(ctx, 370 + i * 78, 1010 - bh, 60, bh, 14); ctx.fill(); });
  // arrow
  const ap = easeOut(prog(t, 0.8, 1.3)); if (ap > 0) { ctx.save(); ctx.strokeStyle = '#1D1E2C'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pts = [[360, 760], [470, 690], [540, 720], [660, 560]]; ctx.beginPath(); ctx.moveTo(...pts[0]);
    const segs = pts.length - 1, upto = ap * segs; for (let i = 1; i <= Math.ceil(upto); i++) { const f = Math.min(1, upto - (i - 1)); ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); }
    ctx.stroke(); if (ap > 0.98) { ctx.beginPath(); ctx.moveTo(620, 560); ctx.lineTo(660, 560); ctx.lineTo(660, 600); ctx.stroke(); } ctx.restore(); }
  // character
  const cx = 190, by = 1010, bob = Math.sin(t * 5) * 4;
  ctx.fillStyle = '#1D1E2C'; rr(ctx, cx - 50, by - 200, 40, 200, 18); ctx.fill(); rr(ctx, cx + 10, by - 200, 40, 200, 18); ctx.fill();
  ctx.fillStyle = '#3D5AFE'; rr(ctx, cx - 75, by - 420 + bob, 150, 240, 60); ctx.fill();
  // arm waving
  ctx.save(); ctx.translate(cx + 60, by - 380 + bob); ctx.rotate(-2.3 + Math.sin(t * 7) * 0.35 * prog(t, 0.3, 0.6)); ctx.fillStyle = '#3D5AFE'; rr(ctx, -20, 0, 40, 150, 20); ctx.fill();
  ctx.fillStyle = '#F2B48C'; ctx.beginPath(); ctx.arc(0, 160, 26, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(cx - 62, by - 380 + bob); ctx.rotate(0.25); ctx.fillStyle = '#3D5AFE'; rr(ctx, -20, 0, 40, 150, 20); ctx.fill(); ctx.fillStyle = '#F2B48C'; ctx.beginPath(); ctx.arc(0, 160, 26, 0, 7); ctx.fill(); ctx.restore();
  // head
  const hy = by - 500 + bob; ctx.fillStyle = '#F2B48C'; ctx.beginPath(); ctx.arc(cx, hy, 82, 0, 7); ctx.fill();
  ctx.fillStyle = '#2B1B17'; ctx.beginPath(); ctx.arc(cx, hy - 30, 84, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  const blink = (t % 1.6) > 1.5 ? 0.15 : 1; ctx.fillStyle = '#1D1E2C';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 28, hy + 5, 9, 12 * blink, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#1D1E2C'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, hy + 28, 24, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,107,107,0.4)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 50, hy + 30, 14, 0, 7); ctx.fill(); }
  // speech bubble
  const bp = easeBack(prog(t, 0.6, 1.0)); if (bp > 0) { ctx.save(); ctx.translate(250, 300); ctx.scale(bp, bp);
    ctx.fillStyle = '#1D1E2C'; rr(ctx, -150, -80, 380, 150, 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(-80, 60); ctx.lineTo(-120, 130); ctx.lineTo(-20, 66); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 50px Inter'; ctx.textAlign = 'center'; ctx.fillText('¡Así se hace!', 40, 12); ctx.restore(); }
  // sparkles
  for (let i = 0; i < 5; i++) { const s = easeBack(prog(t, 1.2 + i * 0.08, 1.5 + i * 0.08)) * (1 - prog(t, 1.7 + i * .05, 2)); if (s <= 0) continue;
    const [x, y] = [[640, 470], [560, 420], [690, 640], [470, 560], [610, 380]][i]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FFC145';
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 8 : 26, a = k / 8 * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
}
