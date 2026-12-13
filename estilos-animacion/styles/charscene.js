import { drawGuy, drawBlob } from './chars.js';
import { prog, easeOut, easeBack, rr } from './util.js';
export function bg(ctx, t, W, H) {
  ctx.fillStyle = '#f3e9df'; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, a] of [[140, 300, 260, .5], [600, 900, 300, .4], [200, 1150, 220, .35]]) { const g = ctx.createRadialGradient(x + Math.sin(t + x) * 20, y, 0, x, y, r); g.addColorStop(0, `rgba(255,170,130,${a * 0.5})`); g.addColorStop(1, 'rgba(255,170,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = 'rgba(120,90,70,0.13)'; for (let y = 20; y < H; y += 28) for (let x = 20; x < W; x += 28) ctx.fillRect(x, y, 2.5, 2.5);
}
const blinkAt = (t, times) => times.reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / 0.07), 0);
export function render(ctx, t, W, H) {
  bg(ctx, t, W, H);
  // speech bubble
  const bp = easeBack(prog(t, 0.7, 1.05)); if (bp > 0) { ctx.save(); ctx.translate(360, 330); ctx.scale(bp, bp); ctx.shadowColor = 'rgba(120,70,40,0.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#fffaf5'; rr(ctx, -300, -95, 600, 170, 34); ctx.fill(); ctx.beginPath(); ctx.moveTo(-190, 70); ctx.lineTo(-215, 120); ctx.lineTo(-150, 74); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.font = '800 44px Inter'; ctx.letterSpacing = '-1.5px'; ctx.fillStyle = '#1d1a17'; ctx.fillText('¿Por qué mis videos', -260, -18); ctx.fillStyle = '#e0643a'; ctx.fillText('no tienen vistas?', -260, 38); ctx.restore(); }
  // guy
  const gp = easeBack(prog(t, 0.0, 0.45)); const breathe = 1 + Math.sin(t * 3) * 0.012;
  const surprised = t > 2.6; const wave = easeOut(prog(t, 1.1, 1.4)) * (1 - easeOut(prog(t, 2.2, 2.5)));
  if (gp > 0) drawGuy(ctx, 210, 1080, 0.75 * gp, { squash: breathe, wave, waveT: t, blink: blinkAt(t, [1.5, 3.4]), mouth: surprised ? 'o' : wave > 0.2 ? 'open' : 'smile', brow: surprised ? 1 : 0.2 * wave, look: surprised ? 0.8 : 0 });
  // blob hops in
  const bp2 = easeBack(prog(t, 0.35, 0.8)); const hopT = prog(t, 1.9, 2.5); const hop = Math.sin(hopT * Math.PI) * 120;
  const sq = hopT > 0 && hopT < 1 ? 1 + Math.sin(hopT * Math.PI) * 0.12 : (t > 2.5 && t < 2.65 ? 0.86 : 1 + Math.sin(t * 4 + 1) * 0.02);
  if (bp2 > 0) drawBlob(ctx, 530, 1070 - hop, 1.15 * bp2, { squash: sq, blink: blinkAt(t, [1.2, 3.0]), mood: t > 2.6 ? 'wow' : 'happy', armT: t });
  // small pop bubble for blob
  const sp = easeBack(prog(t, 2.75, 3.05)); if (sp > 0) { ctx.save(); ctx.translate(530, 690); ctx.scale(sp, sp); ctx.fillStyle = '#e0643a'; rr(ctx, -130, -44, 260, 88, 44); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 38px Inter'; ctx.textAlign = 'center'; ctx.fillText('¡Te ayudo!', 0, 13); ctx.restore(); }
  // caption word by word
  const words = ['Te', 'explico', 'en', '30', 'segundos']; const shown = words.filter((_, i) => t > 2.9 + i * 0.16);
  if (shown.length) { ctx.font = '800 50px Inter'; ctx.letterSpacing = '-1px'; ctx.textAlign = 'center'; let line = shown.join(' '); ctx.fillStyle = '#1d1a17'; ctx.fillText(line, W / 2, 1210); }
}
