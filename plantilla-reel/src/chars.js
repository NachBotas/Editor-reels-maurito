// Chibi characters with soft "3D" shading drawn in Canvas 2D: gradients for volume, rim light, contact shadow.
const lg = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rg = (ctx, x, y, r0, r1, stops, fx = x, fy = y) => { const g = ctx.createRadialGradient(fx, fy, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const SKIN = [[0, '#ffd2b0'], [0.55, '#f0a982'], [1, '#c97b57']];
function capsule(ctx, x, y, w, h, fill) { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, w / 2); ctx.fillStyle = fill; ctx.fill(); }
function contactShadow(ctx, x, y, w, a = 0.22) { ctx.save(); ctx.fillStyle = rg(ctx, x, y, 0, w, [[0, `rgba(90,50,30,${a})`], [1, 'rgba(90,50,30,0)']]); ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(x, y / 0.22, w, 0, 7); ctx.fill(); ctx.restore(); }

// p: {blink 0..1, mouth:'smile'|'open'|'o'|'flat', wave 0..1, waveT, squash, look -1..1, brow 0..1 (raised)}
export function drawGuy(ctx, x, y, s, p = {}) {
  const { blink = 0, mouth = 'smile', wave = 0, waveT = 0, squash = 1, look = 0, brow = 0 } = p;
  ctx.save(); contactShadow(ctx, x, y + 4 * s, 95 * s);
  ctx.translate(x, y); ctx.scale(s / squash ** 0.5, s * squash); ctx.translate(0, -0);
  // legs + sneakers
  for (const d of [-1, 1]) {
    capsule(ctx, d * 26, -120, 30, 92, lg(ctx, d * 26 - 15, 0, d * 26 + 15, 0, [[0, '#f6b993'], [0.6, '#e49a74'], [1, '#bf7350']]));
    ctx.beginPath(); ctx.roundRect(d * 26 - 24 + d * 4, -40, 48, 34, [16, 16, 10, 10]); ctx.fillStyle = lg(ctx, 0, -40, 0, -6, [[0, '#3b3b40'], [1, '#141416']]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(d * 26 - 25 + d * 4, -14, 50, 12, 6); ctx.fillStyle = '#f4f1ec'; ctx.fill();
    ctx.fillStyle = '#c62f2f'; ctx.fillRect(d * 26 - 6 + d * 4, -32, 12, 6);
  }
  // shorts
  ctx.beginPath(); ctx.roundRect(-58, -185, 116, 78, [10, 10, 18, 18]); ctx.fillStyle = lg(ctx, -58, 0, 58, 0, [[0, '#2c2c31'], [0.45, '#1a1a1e'], [1, '#0d0d0f']]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -110); ctx.stroke();
  // back arm (left)
  ctx.save(); ctx.translate(-66, -300); ctx.rotate(0.12);
  capsule(ctx, 0, 0, 34, 70, lg(ctx, -17, 0, 17, 0, [[0, '#2e2e33'], [1, '#141417']]));
  capsule(ctx, 0, 52, 30, 78, lg(ctx, -15, 0, 15, 0, SKIN.map(([o, c]) => [o, c])));
  ctx.fillStyle = 'rgba(40,40,60,0.55)'; for (let i = 0; i < 3; i++) ctx.fillRect(-9, 70 + i * 10, 14 - i * 3, 3); // tattoo
  ctx.fillStyle = rg(ctx, -4, 128, 2, 20, SKIN); ctx.beginPath(); ctx.arc(0, 130, 19, 0, 7); ctx.fill(); ctx.restore();
  // torso (black tee)
  ctx.beginPath(); ctx.moveTo(-70, -330); ctx.quadraticCurveTo(0, -350, 70, -330); ctx.lineTo(62, -180); ctx.quadraticCurveTo(0, -170, -62, -180); ctx.closePath();
  ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#34343a'], [0.35, '#202024'], [1, '#0b0b0d']]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(-30, -290, 22, 40, 0.2, 0, 7); ctx.fill();
  // neck + collar
  ctx.fillStyle = lg(ctx, 0, -360, 0, -325, [[0, '#c97b57'], [1, '#e39a74']]); ctx.beginPath(); ctx.roundRect(-20, -362, 40, 36, 10); ctx.fill();
  ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -340, 24, 0.25, Math.PI - 0.25); ctx.stroke();
  // front arm (right) — waves
  ctx.save(); ctx.translate(66, -300); const ang = -0.12 - wave * (2.5 + Math.sin(waveT * 14) * 0.25); ctx.rotate(ang);
  capsule(ctx, 0, 0, 34, 70, lg(ctx, -17, 0, 17, 0, [[0, '#2e2e33'], [1, '#141417']]));
  capsule(ctx, 0, 52, 30, 78, lg(ctx, -15, 0, 15, 0, SKIN));
  ctx.fillStyle = '#d9d9de'; ctx.fillRect(-15, 112, 30, 9); ctx.fillStyle = '#7c7c86'; ctx.fillRect(-7, 110, 14, 13); // watch
  ctx.fillStyle = rg(ctx, -4, 128, 2, 20, SKIN); ctx.beginPath(); ctx.arc(0, 132, 19, 0, 7); ctx.fill(); ctx.restore();
  // head
  const hy = -470; ctx.save(); ctx.translate(look * 4, 0);
  for (const d of [-1, 1]) { ctx.fillStyle = rg(ctx, d * 92, hy + 10, 2, 24, SKIN); ctx.beginPath(); ctx.ellipse(d * 92, hy + 10, 16, 22, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = rg(ctx, 0, hy + 10, 10, 120, SKIN, -30, hy - 30); ctx.beginPath(); ctx.roundRect(-92, hy - 92, 184, 196, [70, 70, 90, 90]); ctx.fill();
  // hair: curly cluster
  const curls = [[-80, -70, 34], [-50, -95, 36], [-12, -104, 38], [28, -100, 36], [62, -86, 34], [86, -58, 28], [-92, -36, 26], [-70, -40, 22], [92, -28, 22], [-30, -80, 30], [10, -82, 30], [45, -74, 28], [-96, -6, 18], [98, 0, 16]];
  for (const [cx, cy, r] of curls) { ctx.fillStyle = rg(ctx, cx, hy + cy, 1, r, [[0, '#7a5038'], [0.6, '#4a2e1e'], [1, '#2a180e']], cx - r * 0.35, hy + cy - r * 0.4); ctx.beginPath(); ctx.arc(cx, hy + cy, r, 0, 7); ctx.fill(); }
  // brows
  ctx.fillStyle = '#2d1a10'; for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 36, hy - 22 - brow * 10); ctx.rotate(d * (0.1 + brow * 0.12)); ctx.beginPath(); ctx.roundRect(-20, -6, 40, 12, 6); ctx.fill(); ctx.restore(); }
  // eyes
  for (const d of [-1, 1]) { const ex = d * 36 + look * 5, ey = hy + 6, eh = 15 * (1 - blink) + 2; ctx.fillStyle = '#1c120c'; ctx.beginPath(); ctx.ellipse(ex, ey, 10, eh, 0, 0, 7); ctx.fill();
    if (blink < 0.5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 3, ey - 5, 3.5, 0, 7); ctx.fill(); } }
  // nose
  ctx.fillStyle = 'rgba(176,96,64,0.55)'; ctx.beginPath(); ctx.ellipse(look * 4, hy + 36, 10, 8, 0, 0, 7); ctx.fill();
  // cheeks
  ctx.fillStyle = 'rgba(240,110,90,0.25)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 58, hy + 40, 16, 10, 0, 0, 7); ctx.fill(); }
  // moustache + goatee
  ctx.fillStyle = lg(ctx, 0, hy + 46, 0, hy + 64, [[0, '#4a2e1e'], [1, '#2a180e']]);
  ctx.beginPath(); ctx.moveTo(-36, hy + 62); ctx.quadraticCurveTo(-20, hy + 44, 0, hy + 52); ctx.quadraticCurveTo(20, hy + 44, 36, hy + 62); ctx.quadraticCurveTo(18, hy + 56, 0, hy + 60); ctx.quadraticCurveTo(-18, hy + 56, -36, hy + 62); ctx.fill();
  // mouth
  const my = hy + 70; ctx.fillStyle = '#7a2e22';
  if (mouth === 'open') { ctx.beginPath(); ctx.ellipse(0, my + 4, 15, 11, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#e8746a'; ctx.beginPath(); ctx.ellipse(0, my + 9, 8, 4, 0, 0, 7); ctx.fill(); }
  else if (mouth === 'o') { ctx.beginPath(); ctx.ellipse(0, my + 6, 8, 10, 0, 0, 7); ctx.fill(); }
  else if (mouth === 'flat') { ctx.fillRect(-12, my + 2, 24, 5); }
  else { ctx.strokeStyle = '#7a2e22'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, my - 4, 13, 0.35, Math.PI - 0.35); ctx.stroke(); }
  ctx.fillStyle = lg(ctx, 0, my + 12, 0, my + 46, [[0, '#4a2e1e'], [1, '#22130a']]); ctx.beginPath(); ctx.moveTo(-22, my + 16); ctx.quadraticCurveTo(0, my + 10, 22, my + 16); ctx.quadraticCurveTo(14, my + 46, 0, my + 48); ctx.quadraticCurveTo(-14, my + 46, -22, my + 16); ctx.fill();
  // rim light on head
  ctx.strokeStyle = 'rgba(255,240,220,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-10, hy + 10, 96, Math.PI * 0.75, Math.PI * 1.05); ctx.stroke();
  ctx.restore(); ctx.restore();
}

// Original mascot: soft orange gumdrop with nub arms, antenna and three stubby feet.
// p: {blink, mood:'happy'|'angry'|'wow', squash, gloves}
export function drawBlob(ctx, x, y, s, p = {}) {
  const { blink = 0, mood = 'happy', squash = 1, gloves = false, armT = 0 } = p;
  ctx.save(); contactShadow(ctx, x, y + 4 * s, 80 * s);
  ctx.translate(x, y); ctx.scale(s / squash ** 0.5, s * squash);
  const B = [[0, '#ffb48a'], [0.5, '#f07c4f'], [1, '#b8492a']];
  for (const fx of [-34, 0, 34]) { ctx.fillStyle = rg(ctx, fx, -16, 2, 20, B, fx - 6, -24); ctx.beginPath(); ctx.roundRect(fx - 14, -40, 28, 40, 12); ctx.fill(); }
  // arms
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 78, -100); ctx.rotate(d * (0.3 + Math.sin(armT * 10) * 0.2));
    if (gloves) { ctx.fillStyle = rg(ctx, d * 14, 0, 3, 30, [[0, '#ff6b6b'], [0.6, '#d62828'], [1, '#8a1414']], d * 8, -10); ctx.beginPath(); ctx.arc(d * 14, 0, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(d * 14 - 14, 22, 28, 8); }
    else { ctx.fillStyle = rg(ctx, d * 8, 0, 2, 26, B, 0, -10); ctx.beginPath(); ctx.ellipse(d * 8, 0, 24, 18, 0, 0, 7); ctx.fill(); }
    ctx.restore(); }
  // body
  ctx.fillStyle = rg(ctx, 0, -110, 10, 120, B, -36, -160); ctx.beginPath(); ctx.roundRect(-82, -200, 164, 168, [76, 76, 46, 46]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-40, -170, 22, 12, -0.5, 0, 7); ctx.fill();
  // antenna
  ctx.strokeStyle = '#b8492a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -198); ctx.quadraticCurveTo(10, -232, 4, -246); ctx.stroke();
  ctx.fillStyle = rg(ctx, 4, -250, 1, 13, [[0, '#fff3c4'], [0.5, '#ffcf4a'], [1, '#e09a10']], 0, -255); ctx.beginPath(); ctx.arc(4, -250, 12, 0, 7); ctx.fill();
  // face
  const ey = -122;
  for (const d of [-1, 1]) { const eh = (mood === 'wow' ? 19 : 15) * (1 - blink) + 2; ctx.fillStyle = '#2a140c'; ctx.beginPath(); ctx.ellipse(d * 30, ey, 11, eh, 0, 0, 7); ctx.fill();
    if (blink < 0.5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d * 30 - 3, ey - 6, 4, 0, 7); ctx.fill(); }
    if (mood === 'angry') { ctx.save(); ctx.translate(d * 30, ey - 26); ctx.rotate(-d * 0.45); ctx.fillStyle = '#6b2410'; ctx.beginPath(); ctx.roundRect(-16, -5, 32, 10, 5); ctx.fill(); ctx.restore(); } }
  ctx.fillStyle = 'rgba(255,90,90,0.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 52, ey + 24, 13, 8, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#2a140c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
  if (mood === 'happy') ctx.arc(0, ey + 14, 12, 0.3, Math.PI - 0.3); else if (mood === 'angry') { ctx.moveTo(-12, ey + 30); ctx.quadraticCurveTo(0, ey + 22, 12, ey + 30); } else { ctx.ellipse(0, ey + 30, 8, 10, 0, 0, 7); }
  ctx.stroke();
  ctx.restore();
}
