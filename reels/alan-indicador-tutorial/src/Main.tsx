import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
// @ts-ignore
import {prog, easeOut, easeBack, easeInOut, clamp, rng} from './util.js';
import WORDS from './words.json';
// @ts-ignore
import {drawFlatAlan, POSE} from './flatalan.js';

type C = CanvasRenderingContext2D;
const BG = '#f3f1ec', CIRC = '#ece6db', INK = '#1d1d1f', TERRA = '#e0643a', CARD = '#ffffff', MUTED = '#8a8a90', SAND = '#f6efe2', YEL = '#ffe600', BOX = '#e8b26c', BOXS = '#c98d45', GREEN = '#2fa865', CHART = '#1d1d1f';
const W = 720, H = 1280, CX = 360;
const Wd = WORDS as {w: string; s: number; e: number}[];
export const TOTAL = Wd[Wd.length - 1].e + 2.2;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
function find(key: string, n: number, ex = false) { const k = norm(key); let c = 0; for (const w of Wd) { if (ex ? norm(w.w) === k : norm(w.w).startsWith(k)) { if (c === n) return w.s; c++; } } throw new Error('anchor ' + key + n); }
const A = (k: string, n = 0) => find(k, n); const X = (k: string, n = 0) => find(k, n, true);
const T = {
  marca: A('marca', 0), todos: A('todos', 0), sin: X('sin', 0), lineas: A('lineas'), sin2: X('sin', 1), adivinar: A('adivinar'),
  paso1: A('paso', 0), abri: A('abri', 0), pega: A('pega', 0), prompt: A('prompt', 0), paso2: A('paso', 1), copia: A('copia'), codigo: A('codigo'),
  paso3: A('paso', 2), tv: A('tradingview'), pine: A('pine'), pegalo: A('pegalo'), toca: A('toca'), agregar: A('agregar'),
  listo: A('listo'), tres: A('tres', 1), acumula: A('acumula'), barre: A('barre'), stops: A('stops'), arranca: A('arranca'), expansion: A('expansion'),
  si: X('si', 0), entras: A('entras'), falta: A('falta'), no: X('no', 0), trade: A('trade'),
  sirve: A('sirve'), oro: A('oro'), nasdaq: A('nasdaq'), forex: A('forex'),
  queres: A('queres'), comenta: A('comenta'), IND: A('indicador', 2), mando: A('mando'), prompt2: A('prompt', 1), tutorial: A('tutorial'),
};
const S: Record<string, number[]> = {
  hook: [0, T.sin - 0.05], ctx: [T.sin, T.paso1 - 0.05], p1: [T.paso1, T.paso2 - 0.05], p2: [T.paso2, T.paso3 - 0.05], p3: [T.paso3, T.listo - 0.05],
  res: [T.listo, T.si - 0.05], rule: [T.si, T.sirve - 0.05], mk: [T.sirve, T.queres - 0.05], cta: [T.queres, 999],
};
const KEY = /indicador|prompt|tradingview|pine|acumula|barre|stops|expansi|entr[aá]s|trade|oro|nasdaq|forex|tutorial/i;

const EV: {t: number; f: string; v?: number; p?: number}[] = [
  {t: 0.02, f: 'whoosh-medio-1', v: .45, p: .5}, {t: 0.04, f: 'pop-burbuja', v: .45}, {t: 0.2, f: 'pop-doble', v: .4}, {t: 0.42, f: 'swish-arriba', v: .35, p: .3}, {t: 0.6, f: 'swoosh-texto-2', v: .3}, {t: 0.98, f: 'correcto-2', v: .35, p: .4},
  {t: T.marca - 0.06, f: 'whoosh-corto-3', v: .4}, {t: T.marca + 0.15, f: 'pop-1', v: .4}, {t: T.marca + 0.45, f: 'pop-2', v: .4}, {t: T.marca + 0.75, f: 'pop-3', v: .4},
  ...[0, 1, 2, 3, 4, 5, 6].map(i => ({t: T.todos + i * 0.09, f: 'tick-' + (1 + i % 3), v: .3})),
  {t: T.sin - 0.05, f: 'whoosh-corto-1', v: .45}, {t: T.sin + 0.1, f: 'teclado-rafaga-corta', v: .25}, {t: T.lineas, f: 'error-1', v: .3, p: .5}, {t: T.adivinar, f: 'swish-abajo', v: .4},
  {t: T.paso1 - 0.05, f: 'whoosh-medio-2', v: .45, p: .4}, {t: T.abri, f: 'click-suave', v: .45}, {t: T.pega, f: 'teclado-rafaga-media', v: .3}, {t: T.prompt + 0.35, f: 'tecla-enter', v: .45},
  {t: T.paso2 - 0.05, f: 'whoosh-medio-3', v: .45, p: .4}, {t: T.paso2 + 0.3, f: 'teclado-rafaga-corta', v: .2}, {t: T.copia, f: 'click-1', v: .55}, {t: T.copia + 0.25, f: 'check-suave', v: .4},
  {t: T.paso3 - 0.05, f: 'whoosh-medio-1', v: .45, p: .4}, {t: T.tv, f: 'pop-burbuja', v: .4}, {t: T.pine, f: 'click-2', v: .5}, {t: T.pegalo, f: 'tecla-espacio', v: .45}, {t: T.pegalo + 0.15, f: 'teclado-rafaga-corta', v: .25},
  {t: T.agregar, f: 'click-mecanico', v: .55, p: .5}, {t: T.agregar + 0.3, f: 'swish-arriba', v: .4},
  {t: T.listo - 0.05, f: 'whoosh-grave', v: .5, p: .6}, {t: T.listo + 0.1, f: 'ding-1', v: .3}, {t: T.acumula, f: 'pop-4', v: .45, p: .3}, {t: T.barre, f: 'pop-5', v: .45, p: .3}, {t: T.expansion - 0.3, f: 'pop-6', v: .45, p: .3}, {t: T.expansion, f: 'swish-arriba', v: .4},
  {t: T.si - 0.05, f: 'whoosh-corto-2', v: .45}, ...[0, 1, 2].map(i => ({t: T.si + 0.15 + i * 0.16, f: 'check-suave', v: .4})), {t: T.entras, f: 'correcto-1', v: .4, p: .4},
  {t: T.falta, f: 'toggle', v: .45}, {t: T.no, f: 'error-zumbido', v: .3, p: .5},
  {t: T.sirve - 0.05, f: 'whoosh-medio-2', v: .45}, {t: T.oro, f: 'pop-1', v: .45, p: .3}, {t: T.nasdaq, f: 'pop-2', v: .45, p: .3}, {t: T.forex, f: 'pop-3', v: .45, p: .3},
  {t: T.queres - 0.05, f: 'whoosh-medio-3', v: .45}, {t: T.comenta, f: 'click-suave', v: .55}, ...'INDICADOR'.split('').map((_, i) => ({t: T.IND + 0.05 + i * 0.06, f: ['tecla-1', 'tecla-2'][i % 2], v: .28})),
  {t: T.prompt2, f: 'pop-4', v: .4}, {t: T.tutorial, f: 'pop-5', v: .4},
];

// ---------- helpers
const IMGS: Record<string, HTMLImageElement> = {};
function icon(ctx: C, k: string, x: number, y: number, sz: number, shadow = true) { const im = IMGS[k]; if (!im) return; if (shadow) { ctx.fillStyle = 'rgba(60,45,25,0.16)'; rr(ctx, x - sz / 2 + sz * 0.03, y - sz / 2 + sz * 0.07, sz, sz, sz * 0.23); ctx.fill(); } ctx.drawImage(im, x - sz / 2, y - sz / 2, sz, sz * im.height / im.width); }
// opening: Claude <-> TradingView connected
function sLink(ctx: C, t: number) {
  const out = easeInOut(prog(t, T.marca - 0.15, T.marca + 0.15)); if (out >= 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - out; ctx.translate(CX, 560); ctx.scale(1 - out * 0.25, 1 - out * 0.25);
  const sep = easeOut(prog(t, 0.32, 0.62)); const dx = 70 + 120 * sep; const SZ = 200;
  // dotted link + travelling dot
  const lp = prog(t, 0.5, 0.8); if (lp > 0) { ctx.strokeStyle = '#cfc6b6'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.setLineDash([2, 18]); ctx.beginPath(); ctx.moveTo(-dx + SZ / 2 + 12, 0); ctx.lineTo(-dx + SZ / 2 + 12 + (2 * dx - SZ - 24) * easeOut(lp), 0); ctx.stroke(); ctx.setLineDash([]);
    const tr = (t - 0.55) / 0.5; if (tr > 0) { const ph = tr % 2 < 1 ? tr % 1 : 1 - tr % 1; const xx = -dx + SZ / 2 + 12 + (2 * dx - SZ - 24) * easeInOut(ph); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(xx, 0, 15, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); } }
  const p1 = easeBack(prog(t, 0.0, 0.32)), p2 = easeBack(prog(t, 0.16, 0.48));
  if (p1 > 0) { ctx.save(); ctx.translate(-dx, -Math.sin(Math.max(0, t - 1.0) * 5) * 6 * prog(t, 1.0, 1.1)); ctx.scale(p1, p1); ctx.rotate((1 - sep) * -0.12); icon(ctx, 'claude', 0, 0, SZ); ctx.restore(); }
  if (p2 > 0) { ctx.save(); ctx.translate(dx, -Math.sin(Math.max(0, t - 1.05) * 5) * 6 * prog(t, 1.05, 1.15)); ctx.scale(p2, p2); ctx.rotate((1 - sep) * 0.12); icon(ctx, 'tv', 0, 0, SZ); ctx.restore(); }
  const c = easeBack(prog(t, 0.95, 1.22)); if (c > 0) { ctx.save(); ctx.translate(0, 168); ctx.scale(c, c); ctx.fillStyle = GREEN; rr(ctx, -128, -30, 256, 60, 30); ctx.fill(); check(ctx, -92, 0, 17, 1, '#ffffff22'); label(ctx, 'Conectado', 18, 10, 28, '#fff', 800); ctx.restore(); }
  ctx.restore();
}
function font(ctx: C, w: number, s: number) { ctx.font = `${w} ${s}px Inter`; }
function serif(ctx: C, s: number) { ctx.font = `italic 400 ${s}px "DejaVu Serif"`; }
function mono(ctx: C, s: number, w = 500) { ctx.font = `${w} ${s}px "JetBrains Mono"`; }
function rr(ctx: C, x: number, y: number, w: number, h: number, r: number | number[]) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r as any); }
function box(ctx: C, x: number, y: number, w: number, h: number, r = 24, fill = CARD) { ctx.fillStyle = 'rgba(60,45,25,0.10)'; rr(ctx, x + 6, y + 10, w, h, r); ctx.fill(); ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); }
const pop = (t: number, a: number, d = 0.35) => easeBack(prog(t, a, a + d));
function enter(ctx: C, t: number, a: number, x: number, y: number, f: () => void, d = 0.35, from = 26) {
  const p = pop(t, a, d); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, prog(t, a, a + d * 0.6)); ctx.translate(x, y + (1 - p) * from); const s = 0.9 + 0.1 * p; ctx.scale(s, s); f(); ctx.restore();
}
function label(ctx: C, txt: string, x: number, y: number, size: number, col = INK, w = 800, align: CanvasTextAlign = 'center') { font(ctx, w, size); ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(txt, x, y); }
function tag(ctx: C, x: number, y: number, txt: string, bg: string, fg = '#fff', size = 22) {
  font(ctx, 800, size); const w = ctx.measureText(txt).width + size * 1.3, h = size * 1.7; ctx.fillStyle = bg; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + size * 0.36);
}
function check(ctx: C, x: number, y: number, r: number, on: number, col = GREEN) { ctx.fillStyle = on > 0 ? col : '#e6e1d8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (on > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35 * on); ctx.lineTo(x + r * 0.45 * on, y - r * 0.35 * on); ctx.stroke(); } }
function cross(ctx: C, x: number, y: number, r: number, p: number) { if (p <= 0) return; ctx.strokeStyle = TERRA; ctx.lineWidth = r * 0.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * Math.min(1, p * 2), y - r + 2 * r * Math.min(1, p * 2)); if (p > 0.5) { const q = (p - 0.5) * 2; ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * q, y - r + 2 * r * q); } ctx.stroke(); }
function cursor(ctx: C, x: number, y: number, press = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(1 - press * 0.15, 1 - press * 0.15); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 23); ctx.lineTo(27, 23); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); }
function grainCanvas() { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d')!; const r = rng(7); const img = g.createImageData(360, 640);
  for (let i = 0; i < img.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = r() * 26; } g.putImageData(img, 0, 0); return c; }
let GRAIN: HTMLCanvasElement | null = null;

// candles data
type Cn = [number, number];
function series(seed: number, kind: 'zones' | 'up' | 'messy') { const r = rng(seed); const out: Cn[] = []; let p = 0.45;
  for (let i = 0; i < 30; i++) { const o = p; if (kind === 'zones') { if (i < 11) p = 0.42 + Math.sin(i * 1.9) * 0.035 + (r() - 0.5) * 0.02; else if (i < 14) p = [0.33, 0.27, 0.4][i - 11]; else p = 0.42 + (i - 13) * 0.032 + (r() - 0.5) * 0.04; }
    else if (kind === 'up') p = 0.2 + i * 0.022 + (r() - 0.5) * 0.07; else p = 0.5 + Math.sin(i * 0.7) * 0.15 + (r() - 0.5) * 0.12; out.push([o, p]); } return out; }
const ZONES = series(3, 'zones');
// zone chart: a = [acumula, barre, expansion] reveal times
function zoneChart(ctx: C, x: number, y: number, w: number, h: number, t: number, a: number[], n = 30, data = ZONES, compact = false) {
  ctx.save(); ctx.fillStyle = SAND; rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.05)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * i / 5); ctx.lineTo(x + w, y + h * i / 5); ctx.stroke(); }
  const cw = (w - 20) / 30, X = (i: number) => x + 10 + i * cw + cw / 2, Y = (v: number) => y + h - 14 - v * (h - 28);
  const zone = (ta: number, i0: number, i1: number, v0: number, v1: number, col: string, txt: string) => { const p = easeOut(prog(t, ta, ta + 0.4)); if (p <= 0) return;
    const x0 = X(i0) - cw / 2, x1 = x0 + (X(i1) - X(i0) + cw) * p; ctx.globalAlpha = 0.28; ctx.fillStyle = col; ctx.fillRect(x0, Y(v1), x1 - x0, Y(v0) - Y(v1)); ctx.globalAlpha = 1;
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeRect(x0, Y(v1), x1 - x0, Y(v0) - Y(v1)); ctx.setLineDash([]);
    if (!compact) { const q = pop(t, ta + 0.1, 0.3); if (q > 0) { ctx.save(); ctx.translate(x0 + 4, Y(v1) - 22); ctx.scale(q, q); font(ctx, 800, 19); const tw = ctx.measureText(txt).width + 22; ctx.fillStyle = col; rr(ctx, 0, -16, tw, 30, 15); ctx.fill(); ctx.fillStyle = col === YEL ? INK : '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, 11, 5); ctx.restore(); } } };
  zone(a[0], 0, 10, 0.37, 0.5, '#e0b800', 'Acumula'); zone(a[1], 11, 13, 0.18, 0.44, TERRA, 'Barre stops'); zone(a[2], 14, 29, 0.38, 0.96, GREEN, 'Expansión');
  const nn = Math.min(n, data.length);
  for (let i = 0; i < nn; i++) { const [o, c] = data[i]; const up = c >= o; ctx.fillStyle = up ? GREEN : TERRA; const hi = Math.max(o, c) + 0.025, lo = Math.min(o, c) - 0.025 - (i === 12 ? 0.08 : 0);
    ctx.fillRect(X(i) - 1.5, Y(hi), 3, Y(lo) - Y(hi)); rr(ctx, X(i) - cw * 0.32, Y(Math.max(o, c)), cw * 0.64, Math.max(3, Math.abs(Y(o) - Y(c))), 2); ctx.fill(); }
  ctx.restore();
}
function messyChart(ctx: C, x: number, y: number, w: number, h: number, t: number, a: number) {
  ctx.save(); ctx.fillStyle = SAND; rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const r = rng(12); const cols = ['#4a7bd0', '#e0b800', '#b06ad0', TERRA, '#2fb5c0', GREEN, '#d04a7b', '#7a7a80'];
  const nl = Math.floor(clamp((t - a) / 0.09, 0, 14));
  for (let k = 0; k < nl; k++) { ctx.strokeStyle = cols[k % 8]; ctx.lineWidth = 3; ctx.beginPath(); let v = 0.2 + r() * 0.6; for (let xx = 0; xx <= w; xx += 14) { v = clamp(v + (r() - 0.5) * 0.14, 0.05, 0.95); const yy = y + h - v * h; xx ? ctx.lineTo(x + xx, yy) : ctx.moveTo(x + xx, yy); } ctx.stroke(); }
  const labs = ['OB', 'FVG', 'BOS', 'CHoCH', 'LIQ', 'EQH', 'OB', 'FVG']; for (let k = 0; k < Math.min(8, Math.max(0, nl - 4)); k++) { tag(ctx, x + 40 + r() * (w - 80), y + 30 + r() * (h - 60), labs[k], cols[k % 8], '#fff', 16); }
  ctx.restore();
}

// ---------- background
function bg(ctx: C, t: number) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const keys = Object.values(S).map(v => v[0]); let i = 0; keys.forEach((k, j) => { if (t >= k) i = j; });
  const P = [[560, 380], [150, 440], [600, 520], [140, 360], [580, 320], [360, 460], [150, 520], [560, 400], [360, 420]];
  const a = P[Math.max(0, i - 1)], b = P[i]; const k = easeInOut(prog(t, keys[i], keys[i] + 0.8));
  ctx.fillStyle = CIRC; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * k + Math.sin(t * 0.4) * 10, a[1] + (b[1] - a[1]) * k + Math.cos(t * 0.3) * 10, 250, 0, 7); ctx.fill();
  ctx.fillStyle = '#e4e0d8'; ctx.fillRect(0, 1060, W, H - 1060); ctx.fillStyle = '#d6d1c6'; ctx.fillRect(0, 1060, W, 6);
}
function title(ctx: C, t: number, a: number, b: number, l1: string, l2: string, y = 130, size = 62) {
  if (t < a - 0.01 || t > b + 0.25) return; const p = a <= 0.01 ? 1 : pop(t, a, 0.35), po = prog(t, b, b + 0.22);
  ctx.save(); ctx.globalAlpha = Math.min(1, p * 2) * (1 - po); ctx.translate(CX, y + (1 - p) * 24 - po * 30);
  font(ctx, 900, size); ctx.letterSpacing = '-2px'; const w1 = ctx.measureText(l1).width; serif(ctx, size * 1.04); ctx.letterSpacing = '-1px'; const w2 = ctx.measureText(l2).width;
  const sc = Math.min(1, 640 / Math.max(w1, w2)); ctx.scale(sc, sc); ctx.textAlign = 'left';
  font(ctx, 900, size); ctx.letterSpacing = '-2px'; ctx.fillStyle = INK; ctx.fillText(l1, -310, 0); serif(ctx, size * 1.04); ctx.letterSpacing = '-1px'; ctx.fillStyle = TERRA; ctx.fillText(l2, -310, size * 1.08);
  ctx.letterSpacing = '0px'; ctx.restore();
}
function scene(ctx: C, t: number, r: number[], f: () => void) { const [a, b] = r; if (t < a - 0.01 || t > b + 0.3) return;
  const pin = a <= 0.01 ? 1 : easeOut(prog(t, a, a + 0.35)), pout = easeInOut(prog(t, b, b + 0.28));
  ctx.save(); ctx.globalAlpha = Math.min(1, pin * 1.4) * (1 - pout); ctx.translate((1 - pin) * 50 - pout * 70, 0); f(); ctx.restore(); }
function stepBadge(ctx: C, t: number, a: number, n: number) { enter(ctx, t, a, 610, 120, () => { ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill(); label(ctx, String(n), 0, 17, 50, INK, 900); }, 0.4); }

// ---------- scenes
function sHook(ctx: C, t: number) {
  sLink(ctx, t); if (t < T.marca - 0.1) return;
  enter(ctx, t, T.marca - 0.1, CX, 300, () => { box(ctx, -300, 0, 600, 430); zoneChart(ctx, -280, 20, 560, 300, t, [T.marca + 0.15, T.marca + 0.45, T.marca + 0.75]);
    label(ctx, 'Todos los días', -280, 372, 24, MUTED, 700, 'left'); ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((d, i) => { const on = prog(t, T.todos + i * 0.09, T.todos + i * 0.09 + 0.15); check(ctx, -40 + i * 50, 364, 19, on, YEL === YEL ? GREEN : GREEN); label(ctx, d, -40 + i * 50, 412, 15, MUTED, 700); }); });
}
function sCtx(ctx: C, t: number) {
  enter(ctx, t, S.ctx[0], CX, 290, () => { box(ctx, -300, 0, 600, 420); messyChart(ctx, -280, 20, 560, 380, t, S.ctx[0] + 0.1);
    if (t > T.lineas) { ctx.fillStyle = 'rgba(243,241,236,0.55)'; rr(ctx, -300, 0, 600, 420, 24); ctx.fill(); cross(ctx, 0, 210, 110, prog(t, T.lineas, T.lineas + 0.3)); } });
  enter(ctx, t, T.adivinar, CX, 790, () => { tag(ctx, 0, 0, '¿Comprás o vendés?', INK, '#fff', 26); ctx.strokeStyle = TERRA; ctx.lineWidth = 6; ctx.lineCap = 'round'; const p = prog(t, T.adivinar + 0.25, T.adivinar + 0.5); ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-170 + 340 * p, 0); ctx.stroke(); });
}
function chatIcon(ctx: C, x: number, y: number, r: number) { ctx.fillStyle = TERRA; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; rr(ctx, x - r * 0.5, y - r * 0.4, r, r * 0.7, r * 0.2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - r * 0.3, y + r * 0.25); ctx.lineTo(x - r * 0.4, y + r * 0.55); ctx.lineTo(x - r * 0.05, y + r * 0.3); ctx.fill(); }
const PROMPT = ['Creá un indicador en Pine Script', 'para TradingView que marque:', '1) Zonas de acumulación', '2) Barridas de liquidez (stops)', '3) Expansión con volumen', 'Un color por zona + alerta', 'cuando se den las tres.'];
function sP1(ctx: C, t: number) {
  stepBadge(ctx, t, S.p1[0] + 0.1, 1);
  enter(ctx, t, T.abri - 0.1, CX, 300, () => { box(ctx, -300, 0, 600, 470);
    ctx.fillStyle = SAND; rr(ctx, -300, 0, 600, 70, [24, 24, 0, 0]); ctx.fill(); icon(ctx, 'claude', -256, 35, 44, false); label(ctx, 'Claude', -222, 44, 26, INK, 800, 'left');
    const total = PROMPT.join(' ').length; const n = Math.floor(total * clamp((t - T.pega) / (T.prompt + 0.3 - T.pega))); let left = n;
    ctx.fillStyle = '#f1ece2'; rr(ctx, -270, 96, 540, 300, 20); ctx.fill(); mono(ctx, 21);
    PROMPT.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length + 1; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(s, -248, 138 + i * 37); });
    const sent = t > T.prompt + 0.35; ctx.fillStyle = sent ? INK : '#cfc9bd'; ctx.beginPath(); ctx.arc(240, 428, 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(240, 440); ctx.lineTo(240, 418); ctx.moveTo(230, 427); ctx.lineTo(240, 417); ctx.lineTo(250, 427); ctx.stroke();
    if (t > T.prompt) cursor(ctx, 236 + 30 * (1 - prog(t, T.prompt, T.prompt + 0.3)), 428 + 40 * (1 - prog(t, T.prompt, T.prompt + 0.3)), prog(t, T.prompt + 0.3, T.prompt + 0.4) * (1 - prog(t, T.prompt + 0.45, T.prompt + 0.6))); });
}
const CODE = ['//@version=5', 'indicator("3 Fases", overlay=true)', 'rango = ta.highest(20) - ta.lowest(20)', 'acum  = rango < ta.atr(50) * 3', 'barre = low < ta.lowest(20)[1]', 'expan = close > ta.highest(20)[1]', 'bgcolor(acum ? color.yellow : na)', 'alertcondition(acum and barre', '   and expan, "3 fases")'];
function codeBlock(ctx: C, x: number, y: number, w: number, lines: number, t0: number, t: number, size = 18) { ctx.fillStyle = '#1d1d1f'; rr(ctx, x, y, w, 40 + lines * 34, 18); ctx.fill();
  const n = Math.floor(clamp((t - t0) / 0.07, 0, CODE.length)); mono(ctx, size); ctx.textAlign = 'left';
  for (let i = 0; i < Math.min(n, lines); i++) { const ln = CODE[i]; ctx.fillStyle = i === 0 ? '#8a8a90' : /indicator|alert/.test(ln) ? '#ffcf6b' : /acum|barre|expan/.test(ln) ? '#9fe0b4' : '#e8e4dc'; ctx.fillText(ln, x + 22, y + 44 + i * 34); } }
function sP2(ctx: C, t: number) {
  stepBadge(ctx, t, S.p2[0] + 0.1, 2);
  enter(ctx, t, S.p2[0] + 0.1, CX, 290, () => { box(ctx, -300, 0, 600, 470); icon(ctx, 'claude', -256, 40, 44, false); label(ctx, 'Acá tenés tu indicador:', -222, 49, 24, INK, 700, 'left');
    codeBlock(ctx, -272, 86, 544, 9, S.p2[0] + 0.3, t, 17);
    const copied = t > T.copia + 0.15; const bx = 150, by = 30; ctx.fillStyle = copied ? GREEN : YEL; rr(ctx, bx - 70, by - 22, 140, 44, 22); ctx.fill(); label(ctx, copied ? 'Copiado ✓' : 'Copiar', bx, by + 8, 21, copied ? '#fff' : INK, 800);
    if (t > T.copia - 0.4) { const k = prog(t, T.copia - 0.4, T.copia); cursor(ctx, bx + 10 + 80 * (1 - easeOut(k)), by + 6 + 120 * (1 - easeOut(k)), prog(t, T.copia, T.copia + 0.08) * (1 - prog(t, T.copia + 0.12, T.copia + 0.25))); } });
}
function sP3(ctx: C, t: number) {
  stepBadge(ctx, t, S.p3[0] + 0.1, 3);
  enter(ctx, t, T.tv - 0.1, CX, 260, () => { box(ctx, -310, 0, 620, 500);
    ctx.fillStyle = '#f7f5f0'; rr(ctx, -310, 0, 620, 56, [24, 24, 0, 0]); ctx.fill(); icon(ctx, 'tv', -268, 28, 38, false); label(ctx, 'TradingView', -238, 37, 22, INK, 800, 'left'); tag(ctx, 210, 28, 'XAUUSD · 15m', SAND, INK, 16);
    const added = t > T.agregar + 0.25; zoneChart(ctx, -292, 68, 584, 172, t, added ? [T.agregar + 0.3, T.agregar + 0.45, T.agregar + 0.6] : [99, 99, 99], 30, ZONES, true);
    // bottom panel
    const tabs = ['Notas', 'Pine Editor', 'Probador']; tabs.forEach((tb, i) => { const on = i === 1 && t > T.pine; font(ctx, 700, 18); const x = -292 + i * 150; ctx.fillStyle = on ? INK : MUTED; ctx.textAlign = 'left'; ctx.fillText(tb, x, 272); if (on) { ctx.fillStyle = YEL; ctx.fillRect(x, 282, ctx.measureText(tb).width * easeOut(prog(t, T.pine, T.pine + 0.25)), 5); } });
    if (t > T.pine) { ctx.fillStyle = '#1d1d1f'; rr(ctx, -292, 296, 584, 128, 14); ctx.fill(); if (t > T.pegalo) { const n = Math.floor(clamp((t - T.pegalo) / 0.06, 0, 4)); mono(ctx, 16); ctx.textAlign = 'left'; for (let i = 0; i < n; i++) { ctx.fillStyle = i === 0 ? '#8a8a90' : '#e8e4dc'; ctx.fillText(CODE[i], -272, 324 + i * 28); } } }
    const press = prog(t, T.agregar, T.agregar + 0.08) * (1 - prog(t, T.agregar + 0.12, T.agregar + 0.25)); ctx.save(); ctx.translate(0, 462); ctx.scale(1 - press * 0.08, 1 - press * 0.08);
    ctx.fillStyle = added ? GREEN : YEL; rr(ctx, -140, -24, 280, 48, 24); ctx.fill(); label(ctx, added ? 'Agregado ✓' : 'Agregar al gráfico', 0, 8, 20, added ? '#fff' : INK, 800); ctx.restore();
    if (t > T.pine - 0.4 && t < T.pine + 0.3) cursor(ctx, -230 + 40 * (1 - easeOut(prog(t, T.pine - 0.4, T.pine))), 268 + 30 * (1 - easeOut(prog(t, T.pine - 0.4, T.pine))));
    if (t > T.toca - 0.2) { const k = easeOut(prog(t, T.toca - 0.2, T.agregar)); cursor(ctx, 10 + 60 * (1 - k), 456 + 70 * (1 - k), press); } });
}
function sRes(ctx: C, t: number) {
  enter(ctx, t, S.res[0], CX, 260, () => { box(ctx, -310, 0, 620, 500); zoneChart(ctx, -290, 20, 580, 390, t, [T.acumula, T.barre, T.arranca]);
    const items = [['Acumula', T.acumula, '#e0b800'], ['Barre stops', T.barre, TERRA], ['Expansión', T.arranca, GREEN]] as [string, number, string][];
    items.forEach(([txt, a, col], i) => { const p = pop(t, a, 0.3); if (p <= 0) return; ctx.save(); ctx.translate(-200 + i * 200, 456); ctx.scale(p, p); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-60, 0, 10, 0, 7); ctx.fill(); label(ctx, txt, -42, 7, 20, INK, 800, 'left'); ctx.restore(); }); });
}
function sRule(ctx: C, t: number) {
  enter(ctx, t, S.rule[0], CX, 300, () => { box(ctx, -270, 0, 540, 380);
    const rows = ['Acumulación', 'Barrida de stops', 'Expansión']; rows.forEach((r, i) => { const on = prog(t, T.si + 0.15 + i * 0.16, T.si + 0.3 + i * 0.16); const off = i === 1 && t > T.falta; const y = 70 + i * 86;
      if (off) { ctx.fillStyle = '#e6e1d8'; ctx.beginPath(); ctx.arc(-200, y, 26, 0, 7); ctx.fill(); cross(ctx, -200, y, 12, prog(t, T.falta, T.falta + 0.2)); } else check(ctx, -200, y, 26, on);
      label(ctx, r, -156, y + 10, 30, off ? MUTED : INK, 800, 'left'); });
    const ok = t >= T.entras && t < T.falta, no = t >= T.no; if (ok) { const p = pop(t, T.entras, 0.3); ctx.save(); ctx.translate(0, 330); ctx.scale(p, p); tag(ctx, 0, 0, 'ENTRÁS ✓', GREEN, '#fff', 34); ctx.restore(); }
    if (no) { const p = pop(t, T.no, 0.3); ctx.save(); ctx.translate(0, 330); ctx.scale(p, p); ctx.rotate(-0.04); tag(ctx, 0, 0, 'NO HAY TRADE', TERRA, '#fff', 34); ctx.restore(); } });
}
const MK = [['Oro', 'XAUUSD', 'oro'], ['Nasdaq', 'NAS100', 'nasdaq'], ['Forex', 'EURUSD', 'forex']];
function sMk(ctx: C, t: number) {
  MK.forEach(([nm, sym, k], i) => { const a = (T as any)[k] as number; enter(ctx, t, a - 0.05, CX, 235 + i * 178, () => { box(ctx, -290, 0, 580, 160, 22);
    const ic = ['#e0b800', INK, '#4a7bd0'][i]; ctx.fillStyle = ic; ctx.beginPath(); ctx.arc(-232, 80, 34, 0, 7); ctx.fill(); label(ctx, ['Au', 'N', '€$'][i], -232, 91, 28, '#fff', 900);
    label(ctx, nm, -184, 74, 34, INK, 900, 'left'); label(ctx, sym, -184, 112, 20, MUTED, 700, 'left'); zoneChart(ctx, 20, 18, 250, 124, t, [a + 0.1, a + 0.2, a + 0.3], 30, series(20 + i, 'zones'), true);
    check(ctx, 0, 85, 0, 0); }, 0.35, 40); });
}
function sCta(ctx: C, t: number) {
  enter(ctx, t, S.cta[0], CX, 250, () => { box(ctx, -300, 0, 600, 330, 30);
    label(ctx, 'Comentá', 0, 92, 58, INK, 900); const k = Math.floor(clamp((t - T.IND - 0.05) / 0.06, 0, 9)); const word = 'INDICADOR';
    ctx.fillStyle = TERRA; rr(ctx, -250, 140, 500, 104, 52); ctx.fill(); font(ctx, 900, 58); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('«' + word.slice(0, k) + (k < 9 && Math.floor(t * 4) % 2 ? '|' : '') + '»', 0, 212);
    serif(ctx, 30); ctx.fillStyle = MUTED; ctx.fillText('y te mando', 0, 300); });
  enter(ctx, t, T.prompt2, CX - 150, 610, () => { box(ctx, -130, 0, 260, 150, 22); ctx.fillStyle = SAND; rr(ctx, -100, 24, 70, 90, 10); ctx.fill(); ctx.fillStyle = '#d5cbb9'; for (let i = 0; i < 4; i++) ctx.fillRect(-90, 44 + i * 16, 48 - (i % 2) * 14, 6); label(ctx, 'Prompt', 40, 66, 28, INK, 900); label(ctx, 'completo', 40, 98, 20, MUTED, 700); label(ctx, '+', 140, 96, 40, TERRA, 900); });
  enter(ctx, t, T.tutorial, CX + 120, 610, () => { box(ctx, -130, 0, 260, 150, 22); ctx.strokeStyle = '#cfc6b6'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.setLineDash([1, 9]); ctx.beginPath(); ctx.moveTo(-84, 52); ctx.lineTo(-46, 92); ctx.stroke(); ctx.setLineDash([]); icon(ctx, 'claude', -88, 48, 50); icon(ctx, 'tv', -44, 96, 50); label(ctx, 'Tutorial', 40, 66, 28, INK, 900); label(ctx, 'instalación', 40, 98, 20, MUTED, 700); });
}

// ---------- Alan (bottom right) + captions
function talking(t: number) { return Wd.some(w => t >= w.s && t <= w.e - 0.02); }
function alan(ctx: C, t: number) {
  const inA = easeOut(prog(t, 0.1, 0.6)); const mouth = talking(t) ? 0.3 + 0.6 * Math.abs(Math.sin(t * 15)) : 0; const blink = (t % 3.3) < 0.12;
  let R = POSE.Rdown, Lp = POSE.Ldown; let lean = 0, hop = 0;
  if (t >= S.p1[0] && t < S.res[0]) Lp = POSE.Lup; if (t >= S.res[0] && t < S.res[0] + 1.2) { R = POSE.Rup; Lp = POSE.Lup; hop = Math.abs(Math.sin((t - S.res[0]) * 8)) * 18; }
  if (t >= S.rule[0] && t < S.mk[0]) R = POSE.Rhip; if (t >= S.mk[0] && t < S.cta[0]) Lp = POSE.Lpoint; if (t >= S.cta[0]) { R = [150, -20, 186 + Math.sin(t * 9) * 26, -112] as any; }
  lean = Math.sin(t * 1.3) * 0.015;
  drawFlatAlan(ctx, 625 + (1 - inA) * 260, 876 - hop, 0.38, {R, L: Lp, mouth, blink, look: -0.6, brow: t >= T.no && t < S.mk[0] ? 0 : 0.4, lean});
}
function captions(ctx: C, t: number) {
  if (t > T.comenta - 0.05) return; let idx = -1; for (let i = 0; i < Wd.length; i++) if (Wd[i].s <= t) idx = i; if (idx < 0 || t > Wd[idx].e + 0.6) return;
  const brk = (w: string) => /[.?!…,:]$/.test(w); const chunks: number[][] = []; let cur: number[] = []; Wd.forEach((w, i) => { cur.push(i); if (brk(w.w) || cur.length === 3) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  const ch = chunks.find(c => c.includes(idx))!; const words = ch.map(i => Wd[i]); const clean = (w: string) => w.replace(/[¿?…,.:!¡"]/g, '');
  font(ctx, 900, 46); ctx.letterSpacing = '-1px'; const widths = words.map(w => ctx.measureText(clean(w.w)).width); const tot = widths.reduce((a, b) => a + b, 0) + (words.length - 1) * 14;
  const sc = Math.min(1, 470 / tot); let x = 270 - tot * sc / 2; const y = 1005;
  words.forEach((w, i) => { const on = t >= w.s; const p = on ? easeOut(prog(t, w.s, w.s + 0.14)) : 0; ctx.save(); ctx.translate(x + widths[i] * sc / 2, y - p * 4); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.globalAlpha = on ? 1 : 0.3;
    if (KEY.test(w.w) && on) { const ww = widths[i] + 16; ctx.fillStyle = YEL; ctx.fillRect(-ww / 2, -38 + 6, ww * easeOut(prog(t, w.s, w.s + 0.2)), 46); } ctx.fillStyle = INK; ctx.fillText(clean(w.w), 0, 0); ctx.restore(); x += (widths[i] + 14) * sc; });
  ctx.letterSpacing = '0px';
}

function drawFrame(ctx: C, t: number) {
  bg(ctx, t);
  let punch = 0; for (const e of EV) if (e.p) { const d = t - e.t; if (d >= 0 && d < 0.35) punch = Math.max(punch, e.p * 0.03 * (1 - d / 0.35) ** 2); }
  const sStart = Math.max(...Object.values(S).map(v => v[0]).filter(v => v <= t)); const zoom = 1 + 0.04 * easeOut(prog(t, sStart, sStart + 4)) + punch;
  ctx.save(); ctx.translate(CX, 520); ctx.scale(zoom, zoom); ctx.translate(-CX, -520);
  title(ctx, t, S.hook[0], S.hook[1], 'Claude te arma', 'tu indicador.');
  title(ctx, t, S.ctx[0], S.ctx[1], 'Sin rayas.', 'Sin adivinar.');
  title(ctx, t, S.p1[0], S.p1[1], 'Abrí Claude', 'y pegá el prompt.', 130, 58);
  title(ctx, t, S.p2[0], S.p2[1], 'Copiá', 'el código.');
  title(ctx, t, S.p3[0], S.p3[1], 'TradingView:', 'Pine Editor.', 130, 58);
  title(ctx, t, S.res[0], S.res[1], 'Te marca', 'tres cosas.');
  title(ctx, t, S.rule[0], S.rule[1], 'Están las tres:', 'entrás.');
  title(ctx, t, S.mk[0], S.mk[1], 'Sirve para todo', 'lo que operes.', 130, 58);
  title(ctx, t, S.cta[0], S.cta[1], '¿Lo querés?', 'Te lo mando.');
  scene(ctx, t, S.hook, () => sHook(ctx, t)); scene(ctx, t, S.ctx, () => sCtx(ctx, t)); scene(ctx, t, S.p1, () => sP1(ctx, t)); scene(ctx, t, S.p2, () => sP2(ctx, t)); scene(ctx, t, S.p3, () => sP3(ctx, t));
  scene(ctx, t, S.res, () => sRes(ctx, t)); scene(ctx, t, S.rule, () => sRule(ctx, t)); scene(ctx, t, S.mk, () => sMk(ctx, t)); scene(ctx, t, S.cta, () => sCta(ctx, t));
  ctx.restore();
  alan(ctx, t); captions(ctx, t);
  if (!GRAIN) GRAIN = grainCanvas(); ctx.save(); ctx.globalAlpha = 0.5; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore();
  ctx.fillStyle = TERRA; ctx.fillRect(0, H - 8, W * clamp(t / (TOTAL - 1)), 8);
}

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps; const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender('icons')); const [ready, setReady] = useState(Object.keys(IMGS).length === 2);
  useEffect(() => { if (ready) return; Promise.all(['claude', 'tv'].map(k => new Promise<void>(res => { const im = new Image(); im.onload = () => { IMGS[k] = im; res(); }; im.src = staticFile('ic_' + k + '.png'); }))).then(() => setReady(true)); }, []);
  useEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.clearRect(0, 0, W, H); drawFrame(ctx, t); }, [t, ready]);
  useEffect(() => { if (ready) continueRender(handle); }, [ready]);
  return <AbsoluteFill>
    <canvas ref={ref} width={1080} height={1920} />
    <Audio src={staticFile('voz.wav')} />
    <Audio src={staticFile('mus.wav')} volume={(f) => { const tt = f / fps; return 0.14 * Math.min(1, tt / 0.5) * (tt > T.comenta ? 1.3 : 1) * (tt > TOTAL - 1.6 ? Math.max(0, 1 - (tt - (TOTAL - 1.6)) / 1.4) : 1); }} />
    {EV.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v ?? 0.5} /></Sequence>)}
  </AbsoluteFill>;
};
