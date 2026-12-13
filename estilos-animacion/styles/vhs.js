import { rng, prog } from './util.js';
// Hacker terminal recorded on VHS: typing, RGB split, tracking band, noise, OSD.
let off, o, chans;
export function init() { off = document.createElement('canvas'); off.width = 720; off.height = 1280; o = off.getContext('2d');
  chans = ['#ff0000', '#00ff00', '#0000ff'].map(c => { const k = document.createElement('canvas'); k.width = 720; k.height = 1280; return [k, k.getContext('2d'), c]; }); }
const LINES = [['> conectando al mercado...', 0.0], ['> BTC/USD   ▲ +4.21%', 0.45], ['> señal detectada: RUPTURA', 0.8], ['> ejecutando estrategia_v2', 1.15], ['> ORDEN COMPRADA ✓', 1.5]];
export function render(ctx, t, W, H) {
  o.fillStyle = '#020a04'; o.fillRect(0, 0, W, H);
  const g = o.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900); g.addColorStop(0, 'rgba(30,90,40,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); o.fillStyle = g; o.fillRect(0, 0, W, H);
  o.font = '700 36px "JetBrains Mono"'; o.shadowColor = '#33ff66'; o.shadowBlur = 14;
  let lastY = 300, lastX = 40;
  LINES.forEach(([s, d], i) => { const n = Math.floor(prog(t, d, d + 0.35) * s.length); if (n <= 0) return; const y = 300 + i * 70; const txt = s.slice(0, n);
    o.fillStyle = i === 4 ? '#b6ffc8' : i === 1 ? '#7dff9e' : '#33ff66'; o.fillText(txt, 40, y); lastY = y; lastX = 40 + o.measureText(txt).width; });
  if (Math.floor(t * 3) % 2 === 0) { o.fillStyle = '#33ff66'; o.fillRect(lastX + 6, lastY - 30, 20, 36); }
  // mini chart ascii
  o.font = '700 30px "JetBrains Mono"'; o.fillStyle = 'rgba(51,255,102,0.7)'; const bars = '▁▂▂▃▅▄▆▇█'; const k = Math.floor(prog(t, 0.5, 1.7) * bars.length); o.fillText(bars.slice(0, k), 40, 760);
  o.shadowBlur = 0;
  // OSD
  o.font = '700 44px "DejaVu Sans Mono"'; o.fillStyle = '#fff'; o.shadowColor = '#000'; o.shadowOffsetX = 3; o.shadowOffsetY = 3; o.fillText('PLAY ▶', 40, 110); const s = 83 + Math.floor(t);
  o.fillText(`SP   00:01:${String(s % 60).padStart(2, '0')}`, 40, 1220); o.fillText('REC', 560, 110); o.shadowOffsetX = o.shadowOffsetY = 0;
  if (Math.floor(t * 2) % 2 === 0) { o.fillStyle = '#ff3030'; o.beginPath(); o.arc(535, 95, 14, 0, 7); o.fill(); }
  // RGB split
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const shift = 4 + Math.abs(Math.sin(t * 13)) * 5;
  chans.forEach(([k, kc, col], i) => { kc.globalCompositeOperation = 'source-over'; kc.drawImage(off, 0, 0); kc.globalCompositeOperation = 'multiply'; kc.fillStyle = col; kc.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(k, (i - 1) * shift, 0); });
  ctx.globalCompositeOperation = 'source-over';
  // tracking band: slices displaced horizontally
  const r = rng(Math.floor(t * 30)); const band = (t * 520) % (H + 200) - 100;
  for (let y = band; y < band + 90; y += 6) { const dx = (r() - .5) * 60; ctx.drawImage(ctx.canvas, 0, y, W, 6, dx, y, W, 6); ctx.fillStyle = `rgba(255,255,255,${r() * 0.15})`; ctx.fillRect(0, y, W, 2); }
  // noise + scanlines + vignette
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(255,255,255,${r() * 0.12})`; ctx.fillRect(r() * W, r() * H, 2, 1); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  const v = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
