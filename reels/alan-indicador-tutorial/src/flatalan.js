// Flat-vector Nico: no outlines, one side shade, muted palette.
// Origin = top of the shoulders, feet at y≈483 (in local units).
// p.R / p.L = [elbowX, elbowY, handX, handY] (local units), p.mouth 0..1, p.blink, p.look -1..1, p.brow 0..1
const PAL = {tee: '#26262c', teeS: '#1b1b20', pants: '#2b3a4a', pantsS: '#223040', shoe: '#f4f1ea', skin: '#e6b896', skinS: '#d8a682', beard: '#4a382e', hair: '#1f1712', ink: '#1f2420', mouth: '#7a3b2e'};
export const POSE = {
  Rdown: [112, 140, 104, 232], Rpoint: [160, 20, 236, -36], Rup: [150, -20, 186, -112], Rhip: [132, 140, 82, 210],
  Ldown: [-112, 140, -104, 232], Lhip: [-132, 140, -82, 210], Lup: [-150, -20, -186, -112], Lpoint: [-160, 20, -236, -36],
};
function arm(ctx, sx, sy, a, P) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = P.tee; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(a[0], a[1]); ctx.stroke();
  ctx.strokeStyle = P.skin; ctx.lineWidth = 32; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[2], a[3]); ctx.stroke();
  ctx.fillStyle = P.skin; ctx.beginPath(); ctx.arc(a[2], a[3], 22, 0, 7); ctx.fill();
}
export function head(ctx, p = {}, P = PAL) {
  const look = (p.look || 0) * 7, brow = p.brow || 0;
  ctx.fillStyle = P.skin; ctx.beginPath(); ctx.ellipse(-74, -128, 14, 22, 0, 0, 7); ctx.ellipse(74, -128, 14, 22, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-72, -210, 144, 180, [60, 60, 70, 70]); ctx.fill();
  ctx.fillStyle = P.skinS; ctx.beginPath(); ctx.roundRect(14, -210, 58, 180, [0, 60, 70, 0]); ctx.fill();
  // moustache + goatee
  ctx.fillStyle = P.hair; ctx.beginPath(); ctx.roundRect(-30, -92, 62, 11, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-34, -78); ctx.quadraticCurveTo(-36, -30, 1, -26); ctx.quadraticCurveTo(38, -30, 36, -78); ctx.quadraticCurveTo(20, -62, 1, -62); ctx.quadraticCurveTo(-18, -62, -34, -78); ctx.fill();
  // short hair, tiny quiff, buzzed sides
  ctx.fillStyle = P.hair; ctx.beginPath(); ctx.moveTo(-76, -142); ctx.quadraticCurveTo(-80, -212, -22, -226); ctx.quadraticCurveTo(22, -250, 62, -230);
  ctx.quadraticCurveTo(84, -210, 76, -142); ctx.quadraticCurveTo(70, -184, 22, -190); ctx.quadraticCurveTo(-40, -192, -76, -142); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.roundRect(-76, -170, 10, 44, 5); ctx.roundRect(66, -170, 10, 44, 5); ctx.fill(); ctx.restore();
  // eyes
  ctx.fillStyle = P.ink;
  if (p.blink) { ctx.fillRect(-36 + look, -129, 16, 4); ctx.fillRect(22 + look, -129, 16, 4); }
  else { ctx.beginPath(); ctx.arc(-28 + look, -128, 7.5, 0, 7); ctx.arc(30 + look, -128, 7.5, 0, 7); ctx.fill(); }
  ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(-44, -150 - brow * 8); ctx.lineTo(-14, -154 - brow * 10); ctx.moveTo(16, -154 - brow * 10); ctx.lineTo(46, -150 - brow * 8); ctx.stroke();
  // nose shadow
  ctx.fillStyle = P.skinS; ctx.beginPath(); ctx.ellipse(4, -102, 8, 5, 0, 0, 7); ctx.fill();
  // mouth
  const m = p.mouth || 0;
  if (m > 0.08) { ctx.fillStyle = P.mouth; ctx.beginPath(); ctx.ellipse(1, -74, 15, 4 + m * 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-10, -74 - (4 + m * 11) + 1, 22, 4); }
  else { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, -80); ctx.quadraticCurveTo(1, (p.smile ?? 1) > 0.5 ? -66 : -76, 20, -80); ctx.stroke(); }
}
export function drawFlatAlan(ctx, x, y, s, p = {}) {
  const P = PAL; const R = p.R || POSE.Rdown, L = p.L || POSE.Ldown;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(p.lean || 0);
  // shadow on floor
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0, 486, 120 * (p.shadow ?? 1), 16, 0, 0, 7); ctx.fill();
  // legs
  ctx.fillStyle = P.pants; ctx.beginPath(); ctx.roundRect(-56, 240, 50, 232, 20); ctx.roundRect(6, 240, 50, 232, 20); ctx.fill();
  ctx.fillStyle = P.pantsS; ctx.beginPath(); ctx.roundRect(30, 240, 26, 232, [0, 20, 20, 0]); ctx.fill();
  ctx.fillStyle = P.shoe; ctx.beginPath(); ctx.roundRect(-72, 456, 68, 28, 14); ctx.roundRect(4, 456, 68, 28, 14); ctx.fill();
  // back arm (left) behind torso when down
  arm(ctx, -82, 40, L, P);
  // torso
  ctx.fillStyle = P.tee; ctx.beginPath(); ctx.moveTo(-96, 12); ctx.quadraticCurveTo(0, -20, 96, 12); ctx.lineTo(86, 262); ctx.lineTo(-86, 262); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.teeS; ctx.beginPath(); ctx.moveTo(24, -2); ctx.quadraticCurveTo(80, 4, 96, 12); ctx.lineTo(86, 262); ctx.lineTo(34, 262); ctx.closePath(); ctx.fill();
  // polo collar + buttons
  ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(0, 30); ctx.lineTo(40, -6); ctx.lineTo(26, -14); ctx.lineTo(0, 12); ctx.lineTo(-26, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a4a56'; ctx.beginPath(); ctx.arc(0, 48, 5, 0, 7); ctx.arc(0, 72, 5, 0, 7); ctx.fill();
  arm(ctx, 82, 40, R, P);
  { const wx = R[0] + (R[2] - R[0]) * 0.72, wy = R[1] + (R[3] - R[1]) * 0.72; ctx.fillStyle = '#1d1d1f'; ctx.beginPath(); ctx.arc(wx, wy, 19, 0, 7); ctx.fill(); ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.arc(wx, wy, 9, 0, 7); ctx.fill(); }
  // neck + head
  ctx.fillStyle = P.skin; ctx.fillRect(-22, -42, 44, 52); ctx.fillStyle = P.skinS; ctx.fillRect(6, -42, 16, 52);
  head(ctx, p, P);
  ctx.restore();
}
