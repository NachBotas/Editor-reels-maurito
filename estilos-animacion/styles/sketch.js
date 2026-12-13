import { rng, prog, easeOut } from './util.js';
// Hand-drawn doodle on notebook paper: "line boil" at 8 fps, strokes revealed progressively.
let R;
function wline(ctx, pts, prog_ = 1, wob = 3) {
  // resample polyline, jitter each point, draw up to prog_
  const seg = []; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 18));
    for (let k = 0; k < n; k++) seg.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); } seg.push(pts.at(-1));
  const m = Math.min(seg.length, Math.max(2, Math.floor(seg.length * Math.min(1, prog_)))); ctx.beginPath(); for (let i = 0; i < m; i++) { const x = seg[i][0] + (R() - .5) * wob, y = seg[i][1] + (R() - .5) * wob; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
}
const circle = (cx, cy, r, a0 = 0, a1 = Math.PI * 2.1) => { const p = []; for (let a = a0; a <= a1; a += 0.25) p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); return p; };
export function render(ctx, t, W, H) {
  const f = Math.floor(t * 8); R = rng(200 + f);
  ctx.fillStyle = '#fbfaf3'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(80,130,220,0.35)'; ctx.lineWidth = 2; for (let y = 140; y < H; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,70,70,0.5)'; ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(90, H); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = 7;
  // stick figure
  const sp = prog(t, 0, 0.6); const cx = 230, base = 1060;
  wline(ctx, circle(cx, base - 380, 70), Math.min(1, sp * 3));
  if (sp > 0.3) { wline(ctx, [[cx, base - 310], [cx, base - 130]], (sp - .3) / .3); }
  if (sp > 0.5) { wline(ctx, [[cx, base - 130], [cx - 60, base]], 1); wline(ctx, [[cx, base - 130], [cx + 60, base]], 1);
    const wave = Math.sin(t * 9) * 30; wline(ctx, [[cx, base - 260], [cx - 90, base - 190]]); wline(ctx, [[cx, base - 260], [cx + 80, base - 330], [cx + 110 + wave * .3, base - 430 + wave]]); }
  if (sp > 0.6) { ctx.lineWidth = 6; wline(ctx, [[cx - 25, base - 395], [cx - 25, base - 380]], 1, 2); wline(ctx, [[cx + 25, base - 395], [cx + 25, base - 380]], 1, 2); wline(ctx, circle(cx, base - 370, 34, 0.4, Math.PI - 0.4), 1, 2); }
  // zigzag chart
  ctx.lineWidth = 8; ctx.strokeStyle = '#1f9d55'; const cp = easeOut(prog(t, 0.5, 1.4));
  wline(ctx, [[360, 860], [430, 760], [490, 800], [560, 640], [610, 690], [680, 470]], cp);
  if (cp > 0.97) { wline(ctx, [[640, 480], [680, 470], [690, 515]]); }
  ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = 5; wline(ctx, [[350, 900], [350, 440]], prog(t, 0.4, 0.7)); wline(ctx, [[350, 900], [690, 900]], prog(t, 0.4, 0.7));
  // circled handwritten note
  const tp = prog(t, 1.1, 1.6); if (tp > 0) { ctx.save(); ctx.translate(390 + (R() - .5) * 3, 300 + (R() - .5) * 3); ctx.rotate(-0.06);
    ctx.font = 'italic 700 78px Carlito'; ctx.fillStyle = '#d6336c'; const s = '¡sube!'; ctx.fillText(s.slice(0, Math.ceil(tp * s.length)), -100, 20); ctx.restore();
    ctx.strokeStyle = '#d6336c'; ctx.lineWidth = 6; const e = []; for (let a = -0.3; a <= Math.PI * 2.2; a += 0.2) e.push([400 + Math.cos(a) * 170, 290 + Math.sin(a) * 75]); wline(ctx, e, tp, 6);
    wline(ctx, [[440, 380], [520, 470]], tp, 4); }
  // doodle stars
  ctx.strokeStyle = '#f0a500'; ctx.lineWidth = 5; if (t > 1.4) for (const [x, y] of [[610, 380], [180, 520], [650, 760]]) { wline(ctx, [[x - 22, y], [x + 22, y]], 1, 3); wline(ctx, [[x, y - 22], [x, y + 22]], 1, 3); wline(ctx, [[x - 15, y - 15], [x + 15, y + 15]], 1, 3); }
}
