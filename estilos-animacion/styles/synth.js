import { prog, easeOut, rng } from './util.js';
// Synthwave / 80s neon: striped sun, moving perspective grid, chrome glowing type.
export function render(ctx, t, W, H) {
  const HZ = 760;
  let g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#07011a'); g.addColorStop(0.6, '#2b0548'); g.addColorStop(1, '#7a0f5c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ);
  const r = rng(9); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * ((i * 7 + Math.floor(t * 10)) % 10 > 2)})`; ctx.fillRect(r() * W, r() * 500, 2, 2); }
  // sun
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, HZ - 40, 250, 0, 7); ctx.clip(); g = ctx.createLinearGradient(0, HZ - 290, 0, HZ); g.addColorStop(0, '#ffe46b'); g.addColorStop(0.5, '#ff8a3d'); g.addColorStop(1, '#ff2a6d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = HZ - 170 + i * 26 + (t * 18 % 26); ctx.fillRect(0, y, W, 2 + i * 1.6); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; g = ctx.createRadialGradient(W / 2, HZ - 60, 100, W / 2, HZ - 60, 420); g.addColorStop(0, 'rgba(255,42,109,0.35)'); g.addColorStop(1, 'rgba(255,42,109,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  // mountains
  ctx.fillStyle = '#12002a'; ctx.beginPath(); ctx.moveTo(0, HZ); [[0, 640], [90, 600], [170, 680], [260, 610], [330, 700], [420, 650], [520, 590], [620, 670], [720, 620], [720, HZ]].forEach(p => ctx.lineTo(...p)); ctx.fill();
  ctx.strokeStyle = '#05d9e8'; ctx.lineWidth = 2; ctx.shadowColor = '#05d9e8'; ctx.shadowBlur = 10; ctx.beginPath(); [[0, 640], [90, 600], [170, 680], [260, 610], [330, 700], [420, 650], [520, 590], [620, 670], [720, 620]].forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke();
  // grid floor
  g = ctx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, '#1a0033'); g.addColorStop(1, '#05000f'); ctx.shadowBlur = 0; ctx.fillStyle = g; ctx.fillRect(0, HZ, W, H - HZ);
  ctx.strokeStyle = '#ff2a6d'; ctx.shadowColor = '#ff2a6d'; ctx.shadowBlur = 14; ctx.lineWidth = 3;
  for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 14, HZ); ctx.lineTo(W / 2 + i * 190, H); ctx.stroke(); }
  for (let i = 0; i < 14; i++) { const z = (i + (t * 2.2 % 1)) / 14; const y = HZ + Math.pow(z, 2.4) * (H - HZ); ctx.lineWidth = 1 + z * 3; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.shadowBlur = 0;
  // chrome title
  const p = easeOut(prog(t, 0.1, 0.7)), flick = (t > 0.9 && t < 0.97) || (t > 1.05 && t < 1.1) ? 0.35 : 1;
  ctx.save(); ctx.globalAlpha = p * flick; ctx.translate(W / 2, 250 + (1 - p) * -60); ctx.textAlign = 'center'; ctx.font = 'italic 900 128px Inter'; ctx.letterSpacing = '-4px';
  g = ctx.createLinearGradient(0, -110, 0, 10); g.addColorStop(0, '#e8f7ff'); g.addColorStop(0.48, '#5fb4ff'); g.addColorStop(0.5, '#1b1446'); g.addColorStop(0.75, '#ff7ad9'); g.addColorStop(1, '#fff');
  ctx.shadowColor = '#ff2a6d'; ctx.shadowBlur = 40; ctx.fillStyle = g; ctx.fillText('BULL RUN', 0, 0); ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText('BULL RUN', 0, 0);
  ctx.font = '700 44px "JetBrains Mono"'; ctx.letterSpacing = '14px'; ctx.fillStyle = '#05d9e8'; ctx.shadowColor = '#05d9e8'; ctx.shadowBlur = 20; ctx.fillText('· 1987 ·', 0, 80); ctx.restore();
  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
}
