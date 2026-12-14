import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
// @ts-ignore
import {drawTrader} from './trader.js';
// @ts-ignore
import {prog, easeOut, easeBack, easeInOut, clamp} from './util.js';
import WORDS from './words.json';

type C = CanvasRenderingContext2D;
const ACC = '#e0643a', RED = '#e5383b', GREEN = '#1fae6b', INK = '#1d1a17', MUTED = '#8a7b70', CARD = '#fffaf5';
const W = 720, H = 1280, CX = 360, CY = 470;
export const TOTAL = 47.4;
const Wd = WORDS as {w: string; s: number; e: number}[];

// ---------- sound design: every visual beat has a sound; `p` = camera punch strength
const EV: {t: number; f: string; v?: number; p?: number}[] = [
  {t: 0.02, f: 'pop-doble', v: .7}, {t: 2.15, f: 'error-zumbido', v: .55, p: 1}, {t: 3.12, f: 'whoosh-corto-1', v: .6},
  {t: 3.62, f: 'swish-abajo', v: .7, p: .6}, {t: 3.66, f: 'error-1', v: .5}, {t: 4.6, f: 'pop-doble', v: .8, p: 1},
  {t: 5.45, f: 'whoosh-medio-2', v: .6},
  ...Array.from({length: 10}, (_, i) => ({t: 6.71 + i * 0.1, f: ['tick-1', 'tick-2', 'tick-3'][i % 3], v: .6})),
  {t: 7.75, f: 'error-1', v: .35, p: .5},
  {t: 8.01, f: 'pop-3', v: .7, p: .4}, {t: 8.21, f: 'pop-4', v: .7, p: .4}, {t: 8.41, f: 'pop-5', v: .7, p: .4},
  {t: 10.4, f: 'pop-burbuja', v: .8, p: .3}, {t: 10.62, f: 'pop-burbuja', v: .8, p: .3}, {t: 10.84, f: 'pop-burbuja', v: .8, p: .3}, {t: 11.06, f: 'pop-burbuja', v: .8, p: .3},
  {t: 11.42, f: 'whoosh-corto-2', v: .6}, {t: 11.99, f: 'pop-1', v: .7, p: .7}, {t: 12.12, f: 'pop-2', v: .7}, {t: 12.25, f: 'pop-6', v: .7},
  {t: 13.28, f: 'error-1', v: .5, p: .6}, {t: 14.49, f: 'error-1', v: .5, p: .6}, {t: 16.73, f: 'error-zumbido', v: .55, p: 1},
  {t: 17.42, f: 'whoosh-medio-3', v: .6}, {t: 17.81, f: 'contador-rafaga', v: .45},
  {t: 19.35, f: 'click-1', v: .6}, {t: 20.45, f: 'click-2', v: .6},
  ...Array.from({length: 6}, (_, i) => ({t: 22.23 + i * 0.07, f: 'click-mecanico', v: .55})), {t: 22.25, f: 'error-zumbido', v: .55, p: 1.2},
  {t: 23.28, f: 'whoosh-corto-3', v: .6}, {t: 24.22, f: 'pop-2', v: .6, p: .4}, {t: 25.4, f: 'whoosh-largo-1', v: .55}, {t: 25.5, f: 'check-suave', v: .8, p: 1.4},
  {t: 26.5, f: 'swoosh-texto-2', v: .6}, {t: 27.9, f: 'click-mecanico', v: .7, p: .8},
  {t: 29.4, f: 'pop-1', v: .6}, {t: 30.12, f: 'correcto-1', v: .6, p: .6}, {t: 31.06, f: 'pop-1', v: .6}, {t: 31.85, f: 'correcto-1', v: .6, p: .6},
  {t: 32.4, f: 'pop-1', v: .6}, {t: 33.42, f: 'correcto-2', v: .6, p: .6}, {t: 34.87, f: 'cha-ching', v: .45, p: 1.1},
  {t: 35.83, f: 'swish-abajo', v: .7}, {t: 36.15, f: 'pop-3', v: .5}, {t: 36.9, f: 'error-zumbido', v: .6, p: 1.2},
  {t: 37.5, f: 'whoosh-medio-1', v: .6}, {t: 37.95, f: 'contador-rafaga', v: .45}, {t: 39.1, f: 'contador-rafaga', v: .45},
  {t: 39.9, f: 'whoosh-corto-1', v: .6}, {t: 40.99, f: 'caja-registradora', v: .6, p: 1.5}, {t: 41.1, f: 'monedas', v: .5},
  {t: 41.8, f: 'whoosh-medio-2', v: .6}, {t: 42.05, f: 'click-suave', v: .8, p: .5}, {t: 42.2, f: 'ding-1', v: .45},
  ...'“PLAN”'.split('').map((_, i) => ({t: 42.84 + i * 0.075, f: ['tecla-1', 'tecla-2'][i % 2], v: .7})), {t: 43.35, f: 'tecla-enter', v: .7, p: .8},
  {t: 43.71, f: 'swoosh-texto-3', v: .5}, {t: 45.4, f: 'mensaje-burbuja', v: .6, p: .5}, {t: 46.3, f: 'ding-doble', v: .4},
];

// ---------- helpers
const rr = (ctx: C, x: number, y: number, w: number, h: number, r: number | number[]) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r as any); };
const pop = (t: number, a: number, d = 0.32) => easeBack(prog(t, a, a + d));
const blink = (t: number) => { const ph = (t + 0.7) % 3.3; return ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0; };
function font(ctx: C, w: number, s: number, fam = 'Inter') { ctx.font = `${w} ${s}px ${fam}`; }
function serif(ctx: C, s: number) { ctx.font = `italic 400 ${s}px "DejaVu Serif"`; }
function card(ctx: C, x: number, y: number, w: number, h: number, r = 30, fill = CARD) {
  ctx.save(); ctx.shadowColor = 'rgba(140,80,40,0.22)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(80,40,20,0.07)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, r); ctx.stroke();
}
function pill(ctx: C, x: number, y: number, txt: string, bg: string, fg = '#fff', size = 30, pad = 26) {
  font(ctx, 800, size); const w = ctx.measureText(txt).width + pad * 2, h = size * 1.75;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.15)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillStyle = bg; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 1); ctx.textBaseline = 'alphabetic'; return w;
}
function label(ctx: C, x: number, y: number, txt: string) { font(ctx, 700, 17); ctx.letterSpacing = '3px'; ctx.fillStyle = MUTED; ctx.textAlign = 'left'; ctx.fillText(txt, x, y); ctx.letterSpacing = '0px'; }
function stamp(ctx: C, x: number, y: number, txt: string, col: string, p: number, rot = -0.12) {
  if (p <= 0) return; const s = 1 + (1 - easeOut(p)) * 1.6; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 2.5);
  font(ctx, 900, 46); ctx.letterSpacing = '-1px'; const w = ctx.measureText(txt).width + 50; ctx.fillStyle = 'rgba(255,250,245,0.92)'; rr(ctx, -w / 2, -40, w, 80, 16); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 16); ctx.letterSpacing = '0px'; ctx.restore();
}
function lock(ctx: C, x: number, y: number, s: number, open: number, col: string) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const lift = open * 12; ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-13, -12 - lift); ctx.arc(0, -12 - lift, 13, Math.PI, 0); ctx.lineTo(13, -12 - lift + (open > 0.5 ? -2 : 8)); ctx.stroke();
  ctx.fillStyle = col; rr(ctx, -19, -6, 38, 30, 7); ctx.fill(); ctx.restore();
}
function candles(ctx: C, x: number, y: number, w: number, h: number, n: number, seed: number, upTrend = 0.4, reveal = 1) {
  let v = 0.5; const pts: number[] = []; let r = seed * 1000; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) { const o = v; v = clamp(v + (rnd() - 0.5 + upTrend * 0.12) * 0.16, 0.08, 0.92); pts.push(o, v); }
  const bw = w / n; for (let i = 0; i < Math.floor(n * reveal); i++) { const o = pts[i * 2], c = pts[i * 2 + 1], up = c >= o, hi = Math.max(o, c) + 0.04, lo = Math.min(o, c) - 0.04;
    const X = x + i * bw + bw / 2; ctx.strokeStyle = up ? GREEN : RED; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, y + h * (1 - hi)); ctx.lineTo(X, y + h * (1 - lo)); ctx.stroke();
    ctx.fillStyle = up ? GREEN : RED; ctx.fillRect(X - bw * 0.32, y + h * (1 - Math.max(o, c)), bw * 0.64, Math.max(3, h * Math.abs(c - o))); }
}
// scene card transform: pop in at a, fly out at b
function enter(ctx: C, t: number, a: number, b: number, x = CX, y = CY, rot = 0): boolean {
  if (t < a - 0.01 || t > b + 0.22) return false;
  const pi = a <= 0 ? 1 : pop(t, a, 0.36), po = easeInOut(prog(t, b, b + 0.22));
  ctx.translate(x - po * 40, y - po * 260 + (1 - pi) * 80); ctx.rotate(rot + (1 - pi) * 0.18 - po * 0.12); const s = Math.max(0.001, (0.55 + 0.45 * pi) * (1 - po * 0.25)); ctx.scale(s, s);
  ctx.globalAlpha = Math.min(1, pi * 3) * (1 - po); return true;
}
const scene = (ctx: C, t: number, a: number, b: number, fn: () => void, x = CX, y = CY, rot = 0) => { ctx.save(); if (enter(ctx, t, a, b, x, y, rot)) fn(); ctx.restore(); };

function bg(ctx: C, t: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6ece2'); g.addColorStop(1, '#efe1d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const blobs = [[120, 260, 230, '255,160,120'], [620, 760, 260, '255,190,140'], [180, 1120, 240, '250,170,130'], [560, 180, 180, '255,205,170']];
  for (const [x, y, r, c] of blobs as any) { const X = x + Math.sin(t * 0.5 + x) * 30, Y = y + Math.cos(t * 0.4 + y) * 26; const gg = ctx.createRadialGradient(X, Y, 0, X, Y, r); gg.addColorStop(0, `rgba(${c},0.38)`); gg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H); }
  for (let i = 0; i < 16; i++) { const x = (i * 157 + t * (8 + i % 5 * 3)) % (W + 80) - 40, y = (i * 263 + Math.sin(t * 0.6 + i) * 30) % H, r = 6 + (i * 7) % 14;
    ctx.fillStyle = `rgba(255,255,255,${0.18 + (i % 3) * 0.08})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
}
function sparkles(ctx: C, t: number, a: number, x: number, y: number, n = 10, col = ACC, R = 200) {
  const p = prog(t, a, a + 0.8); if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) { const an = i / n * 6.28 + a, d = easeOut(p) * R * (0.6 + (i % 3) * 0.2); ctx.save(); ctx.globalAlpha = 1 - p; ctx.translate(x + Math.cos(an) * d, y + Math.sin(an) * d); ctx.rotate(p * 4 + i);
    ctx.fillStyle = [col, '#ffc94d', '#5aa2ff'][i % 3]; if (i % 2) { ctx.beginPath(); for (let k = 0; k < 8; k++) { const r2 = k % 2 ? 4 : 11; ctx.lineTo(Math.cos(k * 0.785) * r2, Math.sin(k * 0.785) * r2); } ctx.fill(); } else ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
}
function confetti(ctx: C, t: number, a: number) {
  const p = t - a; if (p < 0 || p > 3) return;
  for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, sp = 900 + (i * 53 % 500), an = -Math.PI / 2 + side * (-0.25 - (i * 17 % 40) / 100);
    const x = (side < 0 ? 40 : W - 40) + Math.cos(an) * sp * p * 0.8, y = H - 60 + Math.sin(an) * sp * p + 900 * p * p; if (y > H + 20) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(p * 9 + i); ctx.scale(1, Math.cos(p * 12 + i)); ctx.fillStyle = [ACC, GREEN, '#ffc94d', '#5aa2ff', '#ff7aa8'][i % 5]; ctx.fillRect(-8, -5, 16, 10); ctx.restore(); }
}
function title(ctx: C, t: number, a: number, b: number, l1: string, l2: string, y = 150, size = 76) {
  if (t < a || t > b + 0.2) return; const p = a <= 0 ? 1 : pop(t, a, 0.3), po = prog(t, b, b + 0.2);
  ctx.save(); ctx.globalAlpha = (a <= 0 ? 1 : Math.min(1, p * 2)) * (1 - po); ctx.translate(CX, y + (1 - p) * 30 - po * 40);
  font(ctx, 900, size); ctx.letterSpacing = '-3px'; const w1 = ctx.measureText(l1).width; serif(ctx, size * 1.02); ctx.letterSpacing = '-2px'; const w2 = ctx.measureText(l2).width;
  const tw = w1 + 18 + w2; ctx.textAlign = 'left'; font(ctx, 900, size); ctx.letterSpacing = '-3px'; ctx.fillStyle = INK; ctx.fillText(l1, -tw / 2, 0);
  serif(ctx, size * 1.02); ctx.letterSpacing = '-2px'; ctx.fillStyle = ACC; ctx.fillText(l2, -tw / 2 + w1 + 18, 0);
  ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------- scenes
function sWithdraw(ctx: C, t: number, unlocked: number, amount: string) {
  card(ctx, -250, -170, 500, 340); label(ctx, -215, -120, 'TU CUENTA');
  font(ctx, 600, 22); ctx.fillStyle = MUTED; ctx.textAlign = 'right'; ctx.fillText('Retiro de fondos', 215, -120);
  font(ctx, 900, 78); ctx.letterSpacing = '-3px'; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText(amount, -215, -30); ctx.letterSpacing = '0px';
  font(ctx, 600, 22); ctx.fillStyle = MUTED; ctx.fillText('saldo disponible', -213, 6);
  const shake = unlocked < 0 ? Math.sin(t * 80) * 10 * -unlocked : 0; const u = Math.max(0, unlocked);
  ctx.save(); ctx.translate(shake, 0);
  ctx.fillStyle = u > 0.5 ? GREEN : '#d8cfc7'; rr(ctx, -215, 48, 430, 86, 43); ctx.fill();
  font(ctx, 900, 36); ctx.fillStyle = u > 0.5 ? '#fff' : '#a3968b'; ctx.textAlign = 'center'; ctx.fillText('RETIRAR', 18, 104);
  lock(ctx, -120, 92, 0.9, u, u > 0.5 ? '#fff' : '#a3968b'); ctx.restore();
  if (unlocked < 0 || (t > 2.15 && t < 3.1)) { const p = pop(t, 2.15, 0.25); ctx.save(); ctx.translate(150, -60); ctx.scale(p, p); ctx.rotate(0.1); pill(ctx, 0, 0, 'Bloqueado', RED, '#fff', 22, 16); ctx.restore(); }
  if (u > 0.5) { const p = pop(t, 41.0, 0.3); ctx.save(); ctx.translate(140, -60); ctx.scale(p, p); ctx.rotate(0.08); pill(ctx, 0, 0, '+ $1.140', GREEN, '#fff', 26, 18); ctx.restore(); }
}
function sMarket(ctx: C, t: number) {
  card(ctx, -250, -150, 500, 300); label(ctx, -215, -100, 'LA CULPA ES DE…');
  const a = pop(t, 3.2); ctx.save(); ctx.translate(0, -20); ctx.scale(a, a); pill(ctx, 0, 0, 'EL MERCADO', INK, '#fff', 36);
  const sl = easeOut(prog(t, 3.6, 3.85)); if (sl > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-160, 10); ctx.lineTo(-160 + 320 * sl, -10); ctx.stroke(); } ctx.restore();
  const b = pop(t, 4.6); if (b > 0) { ctx.save(); ctx.translate(0, 85); ctx.scale(b, b); ctx.rotate(-0.04); pill(ctx, 0, 0, 'TU ESTRATEGIA', ACC, '#fff', 40, 30); ctx.restore(); }
}
const IND = ['#5aa2ff', '#ff7aa8', '#ffc94d', '#9b6bff', '#2ec4b6', '#ff9f1c', '#6c757d', '#e63946', '#3a86ff', '#80b918'];
function indicators(ctx: C, n: number, x: number, y: number, w: number, h: number, t: number) {
  for (let k = 0; k < n; k++) { ctx.strokeStyle = IND[k]; ctx.lineWidth = 3.5; ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const X = x + i / 40 * w, Y = y + h * (0.5 + 0.32 * Math.sin(i * (0.25 + k * 0.07) + k * 1.3 + t * 0.6) * (k % 2 ? 1 : 0.7)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); }
}
function sChart(ctx: C, t: number) {
  const tf = pop(t, 8.01, 0.4); if (tf > 0) for (const [i, r] of [[2, 0.1], [1, -0.08]] as any) { ctx.save(); ctx.translate(i * 26 * tf, -i * 30 * tf); ctx.rotate(r * tf); card(ctx, -260, -220, 520, 440); candles(ctx, -225, -120, 450, 260, 22, 7 + i * 5, -0.2); ctx.restore(); }
  card(ctx, -260, -220, 520, 440); label(ctx, -225, -170, 'BTC / USDT');
  ['1m', '15m', '4H'].forEach((s, i) => { const p = pop(t, 8.01 + i * 0.2, 0.3); if (p <= 0) return; ctx.save(); ctx.translate(40 + i * 72, -176); ctx.scale(p, p); ctx.fillStyle = i === 1 ? INK : '#efe6dd'; rr(ctx, -30, -20, 60, 36, 18); ctx.fill(); font(ctx, 800, 19); ctx.fillStyle = i === 1 ? '#fff' : INK; ctx.textAlign = 'center'; ctx.fillText(s, 0, 5); ctx.restore(); });
  candles(ctx, -225, -130, 450, 300, 26, 3, 0.4, prog(t, 5.5, 6.4));
  const n = Math.floor(clamp((t - 6.71) / 0.1 + 1, 0, 10)); indicators(ctx, n, -225, -130, 450, 300, t);
  if (n > 0) { const b = pop(t, 6.71, 0.25); ctx.save(); ctx.translate(150, 185); ctx.scale(b, b); ctx.rotate(0.06); pill(ctx, 0, 0, `${n} indicadores`, RED, '#fff', 28); ctx.restore(); }
  const bub: [number, number, string, boolean][] = [[-150, -40, 'COMPRÁ ↑', true], [130, -70, 'VENDÉ ↓', false], [-90, 110, 'VENDÉ ↓', false], [150, 60, 'COMPRÁ ↑', true]];
  bub.forEach(([x, y, s, up], i) => { const p = pop(t, 10.4 + i * 0.22, 0.28); if (p <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 9 + i) * 6); ctx.scale(p, p); ctx.rotate((i % 2 ? 1 : -1) * 0.08); pill(ctx, 0, 0, s, up ? GREEN : RED, '#fff', 28); ctx.restore(); });
}
function sTrades(ctx: C, t: number) {
  card(ctx, -260, -200, 520, 400); label(ctx, -225, -150, 'TU OPERACIÓN');
  const path = [[-220, 120], [-160, 90], [-110, 110], [-50, 20], [0, -40], [40, -10], [80, -90], [120, -60], [160, 10], [200, -20], [225, -70]];
  const rev = prog(t, 11.5, 12.6) * (path.length - 1); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let i = 0; i <= Math.min(rev, path.length - 1); i++) { const [x, y] = path[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  const fi = Math.floor(rev), fr = rev - fi; if (fi < path.length - 1) { const [x0, y0] = path[fi], [x1, y1] = path[fi + 1]; ctx.lineTo(x0 + (x1 - x0) * fr, y0 + (y1 - y0) * fr); } ctx.stroke();
  const marks: [number, number, string, number][] = [[80, -90, 'Entrás tarde', 13.28], [160, 10, 'Salís antes', 14.49], [225, -70, 'Revancha', 16.73]];
  marks.forEach(([x, y, s, a], i) => { const p = pop(t, a, 0.3); if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.translate(i === 2 ? -80 : -30, i === 1 ? 70 : -55); ctx.rotate(-0.05); pill(ctx, 0, 0, s, RED, '#fff', 24, 18); ctx.restore(); });
  if (t > 16.73) { const p = pop(t, 16.73); ctx.save(); ctx.translate(-120, -60); ctx.scale(p, p); font(ctx, 900, 62); ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.fillText('−$420', 0, 0); ctx.restore(); }
}
function sDecisions(ctx: C, t: number) {
  card(ctx, -260, -230, 520, 460); label(ctx, -225, -180, 'HOY');
  const n = Math.min(14, Math.max(1, Math.floor((t - 17.81) / 0.28) + 1)); font(ctx, 900, 30); ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(`${n} decisiones`, 225, -178);
  for (let i = 0; i < 6; i++) { const ri = Math.max(0, n - 6) + i; if (ri >= n) break; const y = -120 + i * 58; const p = pop(t, 17.81 + ri * 0.28, 0.25); if (p <= 0) continue;
    ctx.save(); ctx.translate(0, y); ctx.scale(1, p); ctx.fillStyle = '#f5ede6'; rr(ctx, -225, -22, 450, 46, 14); ctx.fill();
    font(ctx, 700, 22); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(`Decisión #${ri + 1}`, -205, 9); font(ctx, 600, 20); ctx.fillStyle = MUTED; ctx.fillText(['entro', 'salgo', 'muevo el stop', 'entro de nuevo', 'cierro la mitad', 'agrego más'][ri % 6], -40, 9);
    const x = pop(t, 22.23 + i * 0.07, 0.2); if (x > 0) { ctx.save(); ctx.translate(195, 0); ctx.scale(x, x); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11); ctx.stroke(); ctx.restore(); }
    ctx.restore(); }
  stamp(ctx, 0, 120, 'ERROR NUEVO', RED, prog(t, 22.5, 22.8), -0.1);
}
function sLess(ctx: C, t: number) {
  card(ctx, -260, -200, 520, 400); label(ctx, -225, -150, 'LOS QUE RETIRAN');
  const clean = prog(t, 25.46, 25.75); candles(ctx, -225, -110, 450, 280, 24, 11, 0.6);
  ctx.save(); ctx.globalAlpha *= 1 - clean; indicators(ctx, 10, -225, -110, 450, 280, t); ctx.restore();
  const p = pop(t, 24.22, 0.3); if (p > 0 && clean < 1) { ctx.save(); ctx.translate(120, -155); ctx.scale(p * (1 - clean), p * (1 - clean)); pill(ctx, 0, 0, 'no saben más', INK, '#fff', 22, 18); ctx.restore(); }
  if (clean > 0) { const q = pop(t, 25.5, 0.3); ctx.save(); ctx.translate(130, -155); ctx.scale(q, q); ctx.rotate(0.05); pill(ctx, 0, 0, 'hacen menos ✓', GREEN, '#fff', 24, 18); ctx.restore(); }
}
function icon(ctx: C, k: number) {
  ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (k === 0) { ctx.strokeStyle = GREEN; ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-4, 0); ctx.lineTo(4, 6); ctx.lineTo(16, -12); ctx.moveTo(6, -12); ctx.lineTo(16, -12); ctx.lineTo(16, -2); ctx.stroke(); }
  if (k === 1) { ctx.fillStyle = 'rgba(224,100,58,0.3)'; ctx.fillRect(-18, -8, 36, 16); ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.strokeRect(-18, -8, 36, 16); }
  if (k === 2) { ctx.strokeStyle = GREEN; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke(); ctx.fillStyle = GREEN; ctx.fillRect(-8, -10, 16, 20); }
}
function sChecklist(ctx: C, t: number) {
  card(ctx, -270, -250, 540, 500); label(ctx, -235, -200, 'TU ESTRATEGIA');
  font(ctx, 900, 44); ctx.letterSpacing = '-2px'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText('3 confirmaciones', -235, -145); ctx.letterSpacing = '0px';
  const sm = pop(t, 27.85, 0.3); if (sm > 0) { ctx.save(); ctx.translate(140, -205); ctx.scale(sm, sm); ctx.rotate(0.08); pill(ctx, 0, 0, 'SIEMPRE LAS MISMAS', ACC, '#fff', 17, 14); ctx.restore(); }
  const rows: [string, number, number][] = [['Tendencia', 29.4, 30.1], ['Zona', 31.06, 31.83], ['Vela de entrada', 32.4, 33.4]];
  const missing = prog(t, 35.83, 36.05);
  rows.forEach(([s, a, c], i) => { const p = pop(t, a, 0.3); if (p <= 0) return; const y = -70 + i * 92; ctx.save(); ctx.translate((1 - p) * -60, y); ctx.globalAlpha *= Math.min(1, p * 2);
    const off = i === 1 && missing > 0; ctx.fillStyle = off ? '#f6e1dc' : '#f5ede6'; rr(ctx, -235, -36, 470, 72, 20); ctx.fill();
    font(ctx, 900, 26); ctx.fillStyle = ACC; ctx.textAlign = 'left'; ctx.fillText(`${i + 1}`, -212, 9); ctx.save(); ctx.translate(-160, 0); icon(ctx, i); ctx.restore();
    font(ctx, 800, 30); ctx.fillStyle = off ? '#b9aaa0' : INK; ctx.textAlign = 'left'; ctx.fillText(s, -122, 10);
    let tick = pop(t, c, 0.3); if (i === 1) tick *= 1 - missing; ctx.save(); ctx.translate(195, 0);
    ctx.strokeStyle = off ? RED : '#d8cbbf'; ctx.lineWidth = 4; rr(ctx, -20, -20, 40, 40, 11); ctx.stroke();
    if (tick > 0.01) { ctx.scale(tick, tick); ctx.fillStyle = GREEN; rr(ctx, -20, -20, 40, 40, 11); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-2, 8); ctx.lineTo(10, -8); ctx.stroke(); }
    ctx.restore(); ctx.restore(); });
  if (t < 35.8) stamp(ctx, 0, 205, 'ENTRÁS ✓', GREEN, prog(t, 34.87, 35.12), -0.06);
  stamp(ctx, 0, 205, 'NO HAY TRADE', RED, prog(t, 36.9, 37.15), -0.08);
}
function sCounters(ctx: C, t: number) {
  card(ctx, -260, -170, 520, 340);
  const items: [string, number, number, number][] = [['Decisiones', 14, 3, 37.92], ['Errores', 9, 1, 39.1]];
  items.forEach(([s, a, b, at], i) => { const p = pop(t, at - 0.3, 0.3); if (p <= 0) return; const y = -80 + i * 150; ctx.save(); ctx.translate(0, y); ctx.scale(p, p);
    label(ctx, -215, -20, s.toUpperCase()); const v = Math.round(a + (b - a) * easeInOut(prog(t, at, at + 0.7)));
    font(ctx, 900, 84); ctx.letterSpacing = '-3px'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(String(v), -215, 66); ctx.letterSpacing = '0px';
    const bw = 230 * (v / a); ctx.fillStyle = '#efe6dd'; rr(ctx, -10, 20, 230, 22, 11); ctx.fill(); ctx.fillStyle = i ? RED : ACC; rr(ctx, -10, 20, Math.max(22, bw), 22, 11); ctx.fill();
    if (t > at + 0.7) { const q = pop(t, at + 0.7, 0.25); ctx.save(); ctx.translate(170, -25); ctx.scale(q, q); pill(ctx, 0, 0, '↓ menos', GREEN, '#fff', 20, 14); ctx.restore(); }
    ctx.restore(); });
}
function miniThumb(ctx: C, k: number) {
  card(ctx, -62, -90, 124, 180, 16);
  if (k === 0) { for (let i = 0; i < 3; i++) { ctx.fillStyle = '#f5ede6'; rr(ctx, -48, -60 + i * 44, 96, 34, 8); ctx.fill(); ctx.fillStyle = GREEN; rr(ctx, 18, -54 + i * 44, 22, 22, 6); ctx.fill(); } }
  if (k === 1) candles(ctx, -50, -60, 100, 120, 10, 4, 0.7);
  if (k === 2) { font(ctx, 900, 26); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('$2.380', 0, -10); ctx.fillStyle = GREEN; rr(ctx, -46, 20, 92, 34, 17); ctx.fill(); font(ctx, 900, 15); ctx.fillStyle = '#fff'; ctx.fillText('RETIRAR', 0, 43); }
  if (k === 3) { ctx.fillStyle = INK; rr(ctx, -40, -40, 80, 80, 20); ctx.fill(); font(ctx, 900, 22); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('PDF', 0, 8); }
}
function igIcon(ctx: C, x: number, y: number, s: number) {
  const g = ctx.createLinearGradient(x - s, y + s, x + s, y - s); g.addColorStop(0, '#feda75'); g.addColorStop(0.35, '#fa7e1e'); g.addColorStop(0.65, '#d62976'); g.addColorStop(1, '#4f5bd5');
  ctx.fillStyle = g; rr(ctx, x - s, y - s, s * 2, s * 2, s * 0.55); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.16; rr(ctx, x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2, s * 0.35); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, s * 0.28, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + s * 0.36, y - s * 0.36, s * 0.08, 0, 7); ctx.fill();
}
function sCTA(ctx: C, t: number) {
  const a = 41.85;
  for (let i = 0; i < 4; i++) { const p = pop(t, a + 0.15 + i * 0.12, 0.35); if (p <= 0) continue; ctx.save(); ctx.translate(-195 + i * 130, -250 + Math.abs(i - 1.5) * 14 + Math.sin(t * 2 + i) * 5); ctx.rotate((i - 1.5) * 0.12); ctx.scale(p * 0.95, p * 0.95); miniThumb(ctx, i); ctx.restore(); }
  const pc = pop(t, a, 0.35); ctx.save(); ctx.translate(0, -60); ctx.scale(pc, pc); card(ctx, -280, -55, 560, 110, 26);
  ctx.save(); ctx.beginPath(); ctx.arc(-228, 0, 34, 0, 7); ctx.fillStyle = '#f1d9c8'; ctx.fill(); ctx.clip(); drawTrader(ctx, -228, 150, 0.27, {mouth: 'smile'}); ctx.restore();
  ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-228, 0, 37, 0, 7); ctx.stroke();
  font(ctx, 900, 28); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText('Estrategia', -180, -4); const ew = ctx.measureText('Estrategia').width; serif(ctx, 28); ctx.fillStyle = ACC; ctx.fillText('3 confirmaciones', -180 + ew + 10, -4);
  font(ctx, 500, 17); ctx.fillStyle = MUTED; ctx.fillText('trading simple · sin 10 indicadores', -180, 26);
  const fol = t > 42.05; ctx.fillStyle = fol ? '#efe6dd' : '#4f5bd5'; rr(ctx, 160, 2, 104, 38, 12); ctx.fill(); font(ctx, 800, 17); ctx.fillStyle = fol ? INK : '#fff'; ctx.textAlign = 'center'; ctx.fillText(fol ? 'Siguiendo ✓' : 'Seguir', 212, 27);
  igIcon(ctx, 268, -50, 20); ctx.restore();
  const bc = pop(t, a + 0.35, 0.4); if (bc > 0) { ctx.save(); ctx.translate(0, 135); ctx.rotate(-0.03); ctx.scale(bc, bc);
    card(ctx, -280, -110, 560, 220, 32);
    font(ctx, 900, 54); ctx.letterSpacing = '-2px'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('Comentá', 0, -40); ctx.letterSpacing = '0px';
    const word = '“PLAN”'; const n = Math.floor(clamp((t - 42.84) / 0.075 + 1, 0, word.length)); const txt = word.slice(0, n);
    const pw = 380, ph = 92; ctx.save(); ctx.rotate(-0.025); const pulse = t > 43.4 ? 1 + Math.max(0, Math.sin((t - 43.4) * 6)) * 0.03 : 1; ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(224,100,58,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; const gg = ctx.createLinearGradient(0, 0, 0, ph); gg.addColorStop(0, '#ef7a4e'); gg.addColorStop(1, '#d4552c'); ctx.fillStyle = gg; rr(ctx, -pw / 2, 0, pw, ph, ph / 2); ctx.fill(); ctx.shadowColor = 'transparent';
    font(ctx, 900, 58); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 66); if (n < word.length || Math.floor(t * 3) % 2) { const tw = ctx.measureText(txt).width; ctx.fillRect(tw / 2 + 6, 22, 5, 52); } ctx.restore();
    ctx.restore(); }
  const hw = prog(t, 43.71, 44.3); if (hw > 0) { ctx.save(); ctx.translate(60, 320); ctx.rotate(-0.04); serif(ctx, 34); ctx.fillStyle = '#9a4a2c'; ctx.textAlign = 'center'; const s = 'y te la mando por DM ✦'; ctx.fillText(s.slice(0, Math.ceil(s.length * hw)), 0, 0); ctx.restore(); }
  sparkles(ctx, t, 43.35, 0, 180, 12, ACC, 260);
}

// ---------- character track
function trader(t: number) {
  const S: [number, number, any][] = [
    [0, 150, {mouth: 'flat', brow: -0.6, look: 0.8, armL: 0.6, armR: 0.6, handL: 'open', handR: 'open'}],
    [3.1, 140, {mouth: 'flat', brow: 0.2, look: 0.7}],
    [4.55, 140, {mouth: 'smile', brow: 0.5, look: 0.7, armR: 2.4, handR: 'point'}],
    [5.45, 580, {mouth: 'o', brow: 1, look: -0.8, armL: 1.0, armR: 1.0, handL: 'open', handR: 'open'}],
    [11.4, 360, {mouth: 'flat', brow: -0.8, look: -0.5, tilt: -0.08, armL: 0.6, armR: 0.6, handL: 'open', handR: 'open'}],
    [17.4, 150, {mouth: 'flat', brow: -0.4, look: 0.7}],
    [22.2, 150, {mouth: 'o', brow: 1, look: 0.7, armL: 1.0, armR: 1.0, handL: 'open', handR: 'open'}],
    [23.25, 575, {mouth: 'smile', brow: 0.2, look: -0.7}],
    [25.45, 575, {mouth: 'grin', brow: 0.5, look: -0.7, armL: 2.3, handL: 'point'}],
    [26.45, 140, {mouth: 'smile', brow: 0, look: 0.7, armR: 1.55, handR: 'point'}],
    [34.85, 140, {mouth: 'grin', brow: 0.6, look: 0.7, armR: 2.4, handR: 'open'}],
    [35.8, 140, {mouth: 'flat', brow: -0.7, look: 0.7, armR: 1.55, handR: 'point'}],
    [37.45, 580, {mouth: 'smile', brow: 0.3, look: -0.7, armL: 2.3, handL: 'point'}],
    [39.85, 570, {mouth: 'smile', brow: 0.3, look: -0.6}],
    [40.95, 570, {mouth: 'grin', brow: 0.7, armL: 2.7, armR: 2.7, handL: 'open', handR: 'open'}],
    [41.8, 360, {mouth: 'grin', brow: 0.5, look: 0, armR: 2.5, handR: 'open'}],
  ];
  let i = 0; while (i + 1 < S.length && t >= S[i + 1][0]) i++;
  const [ts, x, p] = S[i]; const prevX = i ? S[i - 1][1] : x; const k = easeInOut(prog(t, ts, ts + 0.4));
  return {x: prevX + (x - prevX) * k, moved: prevX !== x, k, since: t - ts, p};
}

const KEY = /retir|mercado|estrategia|diez|tres|distinto|dud|tarde|antes|recuperar|error|menos|confirmaciones|tendencia|zona|vela|entrás|trade/i;
function captions(ctx: C, t: number) {
  if (t > 41.8) return;
  let idx = -1; for (let i = 0; i < Wd.length; i++) if (Wd[i].s <= t) idx = i; if (idx < 0 || t > Wd[idx].e + 0.6) return;
  const brk = (w: string) => /[.?!…,:]$/.test(w);
  // chunks of up to 3 words, cut at punctuation
  const chunks: number[][] = []; let cur: number[] = []; Wd.forEach((w, i) => { cur.push(i); if (brk(w.w) || cur.length === 3) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  const ch = chunks.find(c => c.includes(idx))!; const words = ch.map(i => Wd[i]);
  const clean = (w: string) => w.replace(/[¿?…,.:]/g, '');
  font(ctx, 900, 50); ctx.letterSpacing = '-2px'; const widths = words.map(w => ctx.measureText(clean(w.w)).width); const tot = widths.reduce((a, b) => a + b, 0) + (words.length - 1) * 16;
  let x = CX - tot / 2; const y = 820;
  words.forEach((w, i) => { const on = t >= w.s; const p = on ? easeBack(prog(t, w.s, w.s + 0.16)) : 0; ctx.save(); ctx.translate(x + widths[i] / 2, y); const s = 0.85 + 0.15 * p; ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(246,236,226,0.95)'; ctx.globalAlpha = on ? 1 : 0.25; ctx.strokeText(clean(w.w), 0, 0);
    ctx.fillStyle = KEY.test(w.w) && on ? ACC : INK; ctx.fillText(clean(w.w), 0, 0); ctx.restore(); x += widths[i] + 16; });
  ctx.letterSpacing = '0px';
}

function drawFrame(ctx: C, t: number) {
  bg(ctx, t);
  let punch = 0; for (const e of EV) if (e.p) { const d = t - e.t; if (d >= 0 && d < 0.3) punch = Math.max(punch, e.p * 0.045 * (1 - d / 0.3) ** 2); }
  const zoom = 1 + 0.018 * Math.sin(t * 0.7) + punch, rot = Math.sin(t * 0.5) * 0.004 + punch * 0.15 * Math.sin(t * 40);
  ctx.save(); ctx.translate(CX, H / 2); ctx.scale(zoom, zoom); ctx.rotate(rot); ctx.translate(-CX, -H / 2);
  title(ctx, t, 0, 3.05, '¿Nunca', 'retirás?', 150, 84);
  title(ctx, t, 3.1, 5.4, 'No es', 'el mercado', 150);
  title(ctx, t, 5.45, 11.35, 'Mirá tu', 'gráfico', 140);
  title(ctx, t, 11.4, 17.35, 'Entonces', 'dudás', 140);
  title(ctx, t, 17.4, 23.2, 'Cada decisión', 'nueva…', 140, 62);
  title(ctx, t, 23.25, 26.4, 'Hacen', 'menos.', 140);
  title(ctx, t, 26.45, 37.4, 'Siempre', 'las mismas', 140, 70);
  title(ctx, t, 37.45, 40.9, 'Menos', 'errores', 140);
  title(ctx, t, 40.95, 41.75, 'Ahí sí…', 'retirás', 140);
  const unlock = t >= 2.15 && t < 3.1 ? -(1 - prog(t, 2.15, 2.6)) : 0;
  scene(ctx, t, 0, 3.05, () => sWithdraw(ctx, t, unlock, '$1.240'), CX, CY, -0.02);
  scene(ctx, t, 3.1, 5.4, () => sMarket(ctx, t), CX, CY, 0.02);
  scene(ctx, t, 5.45, 11.35, () => sChart(ctx, t), CX, CY + 10, -0.015);
  scene(ctx, t, 11.4, 17.35, () => sTrades(ctx, t), CX, CY, 0.02);
  scene(ctx, t, 17.4, 23.2, () => sDecisions(ctx, t), CX, CY, -0.02);
  scene(ctx, t, 23.25, 26.4, () => sLess(ctx, t), CX, CY, 0.015);
  scene(ctx, t, 26.45, 37.4, () => sChecklist(ctx, t), CX, CY + 10, -0.01);
  scene(ctx, t, 37.45, 39.85, () => sCounters(ctx, t), CX, CY, 0.02);
  scene(ctx, t, 39.9, 41.75, () => sWithdraw(ctx, t, prog(t, 40.99, 41.15), t < 40.99 ? '$1.240' : '$2.380'), CX, CY, -0.02);
  scene(ctx, t, 41.85, 60, () => sCTA(ctx, t), CX, CY + 20, 0);
  sparkles(ctx, t, 4.6, CX, CY + 90, 10); sparkles(ctx, t, 25.5, CX, CY, 14, GREEN, 300); sparkles(ctx, t, 30.12, CX + 200, CY - 60, 8, GREEN, 120);
  sparkles(ctx, t, 31.85, CX + 200, CY + 32, 8, GREEN, 120); sparkles(ctx, t, 33.42, CX + 200, CY + 124, 8, GREEN, 120); sparkles(ctx, t, 34.87, CX, CY + 215, 14, GREEN, 260);
  const tr = trader(t);
  if (t > 11.99 && t < 17.4) [0, 1, 2].forEach(i => { const p = pop(t, 11.99 + i * 0.13, 0.3); ctx.save(); ctx.translate(tr.x - 80 + i * 80, 900 - (i % 2) * 34 + Math.sin(t * 4 + i) * 8); ctx.rotate((i - 1) * 0.25); ctx.scale(p, p);
    font(ctx, 900, 66); ctx.fillStyle = [ACC, RED, ACC][i]; ctx.textAlign = 'center'; ctx.fillText('?', 0, 0); ctx.restore(); });
  {
    const speaking = Wd.some(w => t >= w.s && t <= w.e); const p = {...tr.p, blink: blink(t)};
    if (speaking && Math.sin(t * 30) > -0.1 && p.mouth !== 'grin') p.mouth = 'open';
    const hop = tr.moved ? Math.sin(tr.k * Math.PI) * 110 : 0; const land = tr.moved && tr.since > 0.4 && tr.since < 0.65 ? 1 - 0.08 * Math.sin((tr.since - 0.4) / 0.25 * Math.PI) : 1;
    const exit = 1; if (t > 41.8) p.armR = 2.45 + Math.sin(t * 11) * 0.3; const celebrate = t > 40.95 && t < 41.8 ? Math.abs(Math.sin((t - 40.95) * 7)) * 50 : 0;
    drawTrader(ctx, tr.x, 1240 - hop - celebrate, 0.62 * Math.max(0.001, exit), {...p, squash: (1 + Math.sin(t * 3.2) * 0.012) * land});
  }
  ctx.restore();
  captions(ctx, t);
  confetti(ctx, t, 40.99);
  for (const s of [25.46, 40.99]) { const f = 1 - Math.abs(t - s) / 0.1; if (f > 0) { ctx.fillStyle = `rgba(255,230,200,${f * 0.55})`; ctx.fillRect(0, 0, W, H); } }
  ctx.fillStyle = 'rgba(29,26,23,0.08)'; ctx.fillRect(0, H - 8, W, 8); ctx.fillStyle = ACC; ctx.fillRect(0, H - 8, W * clamp(t / 46.1), 8);
}

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps; const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.clearRect(0, 0, W, H); drawFrame(ctx, t); }, [t]);
  return <AbsoluteFill>
    <canvas ref={ref} width={1080} height={1920} />
    <Audio src={staticFile('voz.wav')} />
    <Audio src={staticFile('mus.wav')} volume={(f) => { const tt = f / fps; return 0.2 * Math.min(1, tt / 0.5) * (tt > 41.85 ? 1.4 : 1) * (tt > 46 ? Math.max(0, 1 - (tt - 46) / 1.4) : 1); }} />
    {EV.map((s, i) => <Sequence key={i} from={Math.round(s.t * fps)}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v ?? 0.6} /></Sequence>)}
  </AbsoluteFill>;
};
