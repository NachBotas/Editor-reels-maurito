// Code-drawn chibi of the trading presenter: short textured dark hair, stubble, black polo, wrist watch.
const lg = (ctx, x0, y0, x1, y1, st) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rg = (ctx, x, y, r0, r1, st, fx = x, fy = y) => { const g = ctx.createRadialGradient(fx, fy, r0, x, y, r1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const SKIN = [[0, '#f8d6bb'], [0.55, '#e6b08e'], [1, '#bd8062']];
const cap = (ctx, x, y, w, h, f) => { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, w / 2); ctx.fillStyle = f; ctx.fill(); };
const shadow = (ctx, x, y, w) => { ctx.save(); ctx.fillStyle = rg(ctx, x, y, 0, w, [[0, 'rgba(90,50,30,0.22)'], [1, 'rgba(90,50,30,0)']]); ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(x, y / 0.22, w, 0, 7); ctx.fill(); ctx.restore(); };
const POLO = (ctx, w) => lg(ctx, -w, 0, w, 0, [[0, '#3a3a41'], [0.35, '#222227'], [1, '#0c0c0e']]);

// one arm from shoulder; ang in radians (0 = hanging down, positive = swings outward), pose 'fist'|'point'|'open'
function arm(ctx, d, ang, pose, watch) {
  ctx.save(); ctx.translate(d * 68, -312); ctx.rotate(-d * ang);
  cap(ctx, 0, -6, 40, 66, POLO(ctx, 20));                      // short sleeve
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(-19, 50, 38, 4);
  cap(ctx, 0, 48, 30, 84, lg(ctx, -15, 0, 15, 0, SKIN));       // forearm
  if (watch) { ctx.fillStyle = '#1b1b1f'; ctx.beginPath(); ctx.roundRect(-16, 104, 32, 12, 4); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 100, 0, 120, [[0, '#e9e9ee'], [1, '#8b8b95']]); ctx.beginPath(); ctx.arc(0, 110, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(0, 110, 7, 0, 7); ctx.fill(); }
  ctx.fillStyle = rg(ctx, -4, 134, 2, 21, SKIN); ctx.beginPath(); ctx.arc(0, 136, 19, 0, 7); ctx.fill();
  if (pose === 'point') { cap(ctx, 0, 140, 11, 34, lg(ctx, -6, 0, 6, 0, SKIN)); }
  if (pose === 'open') for (let i = -1; i <= 1; i++) cap(ctx, i * 9, 142, 8, 22, lg(ctx, -5, 0, 5, 0, SKIN));
  ctx.restore();
}

// p: {blink, mouth:'smile'|'open'|'o'|'flat'|'grin', look, brow (-1 frown .. 1 raised), armL, armR, handL, handR, squash, tilt}
export function drawTrader(ctx, x, y, s, p = {}) {
  const { blink = 0, mouth = 'smile', look = 0, brow = 0, armL = 0.12, armR = 0.12, handL = 'fist', handR = 'fist', squash = 1, tilt = 0 } = p;
  ctx.save(); shadow(ctx, x, y + 4 * s, 95 * s);
  ctx.translate(x, y); ctx.scale(s / squash ** 0.5, s * squash);
  // legs: dark jeans + white sneakers
  for (const d of [-1, 1]) {
    cap(ctx, d * 25, -190, 40, 168, lg(ctx, d * 25 - 20, 0, d * 25 + 20, 0, [[0, '#3c4658'], [0.5, '#2a3242'], [1, '#161b25']]));
    ctx.beginPath(); ctx.roundRect(d * 25 - 26 + d * 5, -40, 52, 32, [16, 16, 8, 8]); ctx.fillStyle = lg(ctx, 0, -40, 0, -8, [[0, '#ffffff'], [1, '#d9d6d0']]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(d * 25 - 27 + d * 5, -12, 54, 10, 5); ctx.fillStyle = '#bdb8b0'; ctx.fill();
  }
  // belt line
  ctx.fillStyle = '#121216'; ctx.beginPath(); ctx.roundRect(-60, -200, 120, 16, 6); ctx.fill();
  if (armL < 0.6) arm(ctx, -1, armL, handL, false);
  if (armR < 0.6) arm(ctx, 1, armR, handR, true);
  // torso: black polo
  ctx.beginPath(); ctx.moveTo(-72, -338); ctx.quadraticCurveTo(0, -356, 72, -338); ctx.lineTo(64, -196); ctx.quadraticCurveTo(0, -186, -64, -196); ctx.closePath();
  ctx.fillStyle = POLO(ctx, 72); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(-32, -290, 22, 44, 0.2, 0, 7); ctx.fill();
  // neck
  ctx.fillStyle = lg(ctx, 0, -372, 0, -336, [[0, '#b97b5d'], [1, '#dea684']]); ctx.beginPath(); ctx.roundRect(-21, -374, 42, 40, 10); ctx.fill();
  // placket + buttons
  ctx.fillStyle = '#18181c'; ctx.beginPath(); ctx.roundRect(-9, -344, 18, 58, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.strokeRect(-9, -344, 18, 58);
  ctx.fillStyle = '#3d3d44'; for (const by of [-326, -304]) { ctx.beginPath(); ctx.arc(0, by, 3.5, 0, 7); ctx.fill(); }
  // collar flaps
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 4, -344); ctx.lineTo(d * 30, -360); ctx.lineTo(d * 42, -334); ctx.lineTo(d * 10, -318); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -360, 0, -318, [[0, '#33333a'], [1, '#16161a']]); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke(); }
  if (armL >= 0.6) arm(ctx, -1, armL, handL, false);
  if (armR >= 0.6) arm(ctx, 1, armR, handR, true);
  // ---- head
  const hy = -478; ctx.save(); ctx.translate(0, hy + 60); ctx.rotate(tilt); ctx.translate(look * 4, -(hy + 60));
  for (const d of [-1, 1]) { ctx.fillStyle = rg(ctx, d * 86, hy + 12, 2, 22, SKIN); ctx.beginPath(); ctx.ellipse(d * 86, hy + 12, 15, 21, 0, 0, 7); ctx.fill(); }
  const face = new Path2D(); face.roundRect(-86, hy - 96, 172, 206, [72, 72, 84, 84]);
  ctx.fillStyle = rg(ctx, 0, hy + 10, 10, 120, SKIN, -30, hy - 30); ctx.fill(face);
  // stubble beard + jaw shadow (clipped to face)
  ctx.save(); ctx.clip(face);
  const beard = new Path2D(); beard.moveTo(-90, hy + 8); beard.quadraticCurveTo(-70, hy + 46, -46, hy + 52); beard.quadraticCurveTo(0, hy + 40, 46, hy + 52);
  beard.quadraticCurveTo(70, hy + 46, 90, hy + 8); beard.lineTo(90, hy + 130); beard.lineTo(-90, hy + 130); beard.closePath();
  ctx.fillStyle = 'rgba(52,34,26,0.34)'; ctx.fill(beard);
  for (let i = 0; i < 260; i++) { const a = (i * 2.399) % 6.283, r = (i * 37 % 100) / 100; const bx = Math.cos(a) * 80 * Math.sqrt(r), byy = hy + 78 + Math.sin(a) * 34 * Math.sqrt(r);
    if (ctx.isPointInPath(beard, bx, byy)) { ctx.fillStyle = 'rgba(30,18,12,0.35)'; ctx.fillRect(bx, byy, 2, 2); } }
  ctx.restore();
  // hair: short sides + textured top pushed up
  ctx.save(); ctx.clip(face); ctx.fillStyle = 'rgba(40,26,18,0.55)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 82, hy - 30, 18, 46, 0, 0, 7); ctx.fill(); } ctx.restore();
  const hair = new Path2D(); hair.moveTo(-90, hy - 18); hair.quadraticCurveTo(-96, hy - 92, -50, hy - 112);
  const tips = [[-34, -132], [-14, -122], [4, -140], [22, -126], [42, -138], [58, -118], [76, -112]];
  let px = -50; for (const [tx, ty] of tips) { hair.quadraticCurveTo((px + tx) / 2 - 4, hy - 104, tx, hy + ty); px = tx; }
  hair.quadraticCurveTo(100, hy - 86, 90, hy - 18); hair.quadraticCurveTo(84, hy - 58, 58, hy - 66); hair.quadraticCurveTo(10, hy - 74, -30, hy - 66); hair.quadraticCurveTo(-78, hy - 60, -90, hy - 18); hair.closePath();
  ctx.fillStyle = rg(ctx, -20, hy - 110, 4, 130, [[0, '#4a3628'], [0.5, '#24180f'], [1, '#120c07']], -30, hy - 120); ctx.fill(hair);
  ctx.strokeStyle = 'rgba(140,105,80,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [a, b, c2, d2] of [[-40, -78, -26, -118], [-10, -80, 2, -124], [20, -80, 34, -120], [48, -76, 60, -108]]) { ctx.beginPath(); ctx.moveTo(a, hy + b); ctx.quadraticCurveTo(a + 2, hy + (b + d2) / 2, c2, hy + d2); ctx.stroke(); }
  // brows (thick, dark)
  ctx.fillStyle = '#1c120c'; for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 36, hy - 24 - Math.max(brow, 0) * 10 + Math.min(brow, 0) * -3); ctx.rotate(d * (0.06 + brow * 0.14));
    ctx.beginPath(); ctx.moveTo(-22 * d, 4); ctx.quadraticCurveTo(0, -9, 22 * d, -2); ctx.lineTo(22 * d, 5); ctx.quadraticCurveTo(0, -1, -22 * d, 9); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // eyes: almond, brown iris
  for (const d of [-1, 1]) { const ex = d * 36 + look * 5, ey = hy + 6, k = 1 - blink;
    if (k > 0.15) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 15, 11 * k, 0, 0, 7); ctx.fillStyle = '#fbf6f1'; ctx.fill(); ctx.clip();
      ctx.fillStyle = rg(ctx, ex + look * 3, ey, 1, 10, [[0, '#5a3a22'], [0.7, '#3a2414'], [1, '#1c100a']]); ctx.beginPath(); ctx.arc(ex + look * 3, ey, 9.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#0d0805'; ctx.beginPath(); ctx.arc(ex + look * 3, ey, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + look * 3 - 3, ey - 4, 2.6, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(ex, ey, 15, Math.max(11 * k, 1), 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,90,65,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ex, ey + 13, 11, 0.4, Math.PI - 0.4); ctx.stroke(); }
  // nose
  ctx.strokeStyle = 'rgba(150,88,62,0.7)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-3 + look * 4, hy + 14); ctx.quadraticCurveTo(-8 + look * 4, hy + 36, 2 + look * 4, hy + 40); ctx.stroke();
  ctx.fillStyle = 'rgba(150,88,62,0.35)'; ctx.beginPath(); ctx.ellipse(look * 4, hy + 40, 12, 6, 0, 0, 7); ctx.fill();
  // moustache (thin)
  ctx.fillStyle = 'rgba(34,22,15,0.75)'; ctx.beginPath(); ctx.moveTo(-28, hy + 58); ctx.quadraticCurveTo(-14, hy + 48, 0, hy + 52); ctx.quadraticCurveTo(14, hy + 48, 28, hy + 58); ctx.quadraticCurveTo(14, hy + 54, 0, hy + 57); ctx.quadraticCurveTo(-14, hy + 54, -28, hy + 58); ctx.fill();
  // mouth
  const my = hy + 68; ctx.lineCap = 'round';
  if (mouth === 'open' || mouth === 'grin') { ctx.fillStyle = '#6d2a20'; ctx.beginPath(); ctx.moveTo(-18, my - 2); ctx.quadraticCurveTo(0, my + (mouth === 'grin' ? 26 : 22), 18, my - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-13, my - 2, 26, 6); if (mouth === 'open') { ctx.fillStyle = '#e06e64'; ctx.beginPath(); ctx.ellipse(0, my + 12, 8, 4, 0, 0, 7); ctx.fill(); } }
  else if (mouth === 'o') { ctx.fillStyle = '#6d2a20'; ctx.beginPath(); ctx.ellipse(0, my + 4, 8, 10, 0, 0, 7); ctx.fill(); }
  else if (mouth === 'flat') { ctx.strokeStyle = '#7a3428'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-12, my + 2); ctx.quadraticCurveTo(0, my + 5, 12, my); ctx.stroke(); }
  else { ctx.strokeStyle = '#7a3428'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0, my - 8, 15, 0.45, Math.PI - 0.45); ctx.stroke(); }
  // chin tuft
  ctx.fillStyle = "rgba(34,22,15,0.22)"; ctx.beginPath(); ctx.ellipse(0, my + 24, 14, 9, 0, 0, 7); ctx.fill();
  // rim light
  ctx.strokeStyle = 'rgba(255,240,220,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-8, hy + 12, 92, Math.PI * 0.78, Math.PI * 1.02); ctx.stroke();
  ctx.restore(); ctx.restore();
}
