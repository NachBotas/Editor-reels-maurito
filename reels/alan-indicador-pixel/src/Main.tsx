import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import TLj from './timeline.json';
const TL = TLj as any;
export const TOTAL: number = TL.total;

// ---------- helpers
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - x, 3);
const eb = (x: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seg = (who: string, i: number) => TL.segs.find((s: any) => s.who === who && s.i === i);
const wordT = (re: RegExp, from = 0) => { for (const s of TL.segs) for (const w of s.words) if (w.s >= from && re.test(w.w)) return w.s; return 0; };
const K = {
  try2: seg('A', 0).end + 0.08, try3: seg('A', 1).end + 0.08, talk: seg('A', 2).end + 0.25, explain: seg('C', 2).start - 0.05,
  smart: wordT(/Smart/), ruido: wordT(/ruido/), mejor: wordT(/Mejor/), indicador: wordT(/indicador/i), tres: wordT(/tres/), acum: wordT(/acumulaci/), manip: wordT(/manipulaci/), expan: wordT(/expansi/),
  dejame: seg('C', 4).start, win: seg('C', 4).end + 0.05, winTalk: seg('A', 5).start - 0.1, item: seg('C', 5).start - 0.05, marca: wordT(/marca/), todos: wordT(/todos/, 34),
  tener: seg('A', 6).start - 0.05, cta: seg('C', 6).start - 0.1,
};
const STOP1 = K.try2 - 1.05, STOP2 = K.try3 - 0.75, CRASH = K.try3 + 1.0;

// ---------- palette
const C = {k: '#1a1c2c', w: '#f4f4f4', y: '#ffcd75', o: '#ef7d57', od: '#c4552e', ol: '#ffa66b', r: '#b13e53', R: '#ff4b5c', g: '#38b764', G: '#a7f070', b: '#3b5dc9', bd: '#29366f', c: '#41a6f6', n: '#333c57', d: '#566c86', l: '#94b0c2', p: '#5d275d', p2: '#73367a', p3: '#8a4a8f',
  sk: '#f2b48a', skd: '#d08a64', hr: '#3a2418', po: '#26262e', pol: '#444452', wd: '#8a5a3c', wd2: '#a8714a', wd3: '#6b4430'};

// ---------- low-res canvases (270 x 480, upscaled x4)
const LW = 270, LH = 480;
let W: HTMLCanvasElement, L: HTMLCanvasElement, SP: HTMLCanvasElement;
const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const g2 = (c: HTMLCanvasElement) => { const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; return x; };
const R = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const E = (g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } };
let LBL: {x: number; y: number; t: string; c: string; s: number; bg?: string}[] = [];

// sprite with automatic 1px outline
function sprite(g: CanvasRenderingContext2D, x: number, y: number, draw: (P: any) => void, s: number) {
  const sg = g2(SP); sg.clearRect(0, 0, SP.width, SP.height); const ox = SP.width / 2, oy = SP.height - 4;
  const P = {R: (a: number, b: number, w: number, h: number, c: string) => R(sg, ox + a * s, oy + b * s, w * s, h * s, c), E: (a: number, b: number, rx: number, ry: number, c: string) => { if (s === 1) E(sg, ox + a, oy + b, rx, ry, c); else { sg.fillStyle = c; for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy / (ry + 0.5)) ** 2))); sg.fillRect(Math.round(ox + (a - w) * s), Math.round(oy + (b + yy) * s), (w * 2 + 1) * s, s); } } }};
  draw(P);
  const id = sg.getImageData(0, 0, SP.width, SP.height), d = id.data, Wd = SP.width, H = SP.height, out = new Uint8ClampedArray(d);
  for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < Wd - 1; xx++) { const i = (yy * Wd + xx) * 4; if (d[i + 3]) continue;
    if (d[i + 7] || d[i - 1] || d[i + Wd * 4 + 3] || d[i - Wd * 4 + 3]) { out[i] = 26; out[i + 1] = 28; out[i + 2] = 44; out[i + 3] = 255; } }
  sg.putImageData(new ImageData(out, Wd, H), 0, 0); g.drawImage(SP, Math.round(x - ox), Math.round(y - oy));
}

// ---------- characters
type AO = {s: number; look?: number; open?: boolean; brow?: string; arms?: string; eyes?: string; seated?: boolean; night?: boolean};
function alan(g: CanvasRenderingContext2D, x: number, y: number, o: AO) {
  sprite(g, x, y, (P) => {
    const lx = o.look ?? 0; const B = o.seated ? -8 : -12; const HY = B - 19;
    if (o.seated) { P.R(-6, -8, 5, 4, C.b); P.R(1, -8, 5, 4, C.b); P.R(-6, -4, 4, 3, C.bd); P.R(2, -4, 4, 3, C.bd); P.R(-7, -2, 5, 2, C.w); P.R(2, -2, 5, 2, C.w); }
    else { P.R(-5, -12, 4, 10, C.b); P.R(1, -12, 4, 10, C.b); P.R(-5, -5, 4, 3, C.bd); P.R(1, -5, 4, 3, C.bd); P.R(-6, -2, 5, 2, C.w); P.R(1, -2, 5, 2, C.w); }
    const a = o.arms || 'down';
    const arm = (side: number) => { const sx = side < 0 ? -10 : 7; P.R(sx - (side < 0 ? 0 : 0), B - 12, 3, 4, C.po);
      if (a === 'down') { P.R(sx, B - 8, 3, 6, C.sk); P.R(sx, B - 2, 3, 2, C.sk); if (side > 0) P.R(sx, B - 5, 3, 1, C.k); }
      if (a === 'desk') { P.R(sx, B - 8, 3, 4, C.sk); P.R(side < 0 ? sx : sx - 1, B - 4, 4, 2, C.sk); if (side > 0) P.R(sx, B - 6, 3, 1, C.k); }
      if (a === 'head') { P.R(side < 0 ? -11 : 8, B - 20, 3, 9, C.sk); P.R(side < 0 ? -9 : 6, B - 23, 3, 3, C.sk); if (side > 0) P.R(8, B - 15, 3, 1, C.k); }
      if (a === 'up') { P.R(side < 0 ? -12 : 9, B - 24, 3, 13, C.sk); P.R(side < 0 ? -13 : 9, B - 27, 4, 3, C.sk); if (side > 0) P.R(9, B - 18, 3, 1, C.k); }
      if (a === 'point') { if (side < 0) { P.R(sx, B - 8, 3, 6, C.sk); P.R(sx, B - 2, 3, 2, C.sk); } else { P.R(9, B - 11, 7, 3, C.sk); P.R(16, B - 12, 2, 2, C.sk); P.R(11, B - 11, 1, 3, C.k); } }
    };
    arm(-1); arm(1);
    P.E(0, B - 6, 7, 6, C.po); P.R(-7, B - 12, 14, 8, C.po); P.R(-3, B - 12, 6, 2, C.pol); P.R(-1, B - 11, 2, 2, C.sk); P.R(0, B - 8, 1, 1, C.pol); P.R(0, B - 6, 1, 1, C.pol);
    P.R(-2, B - 14, 4, 3, C.skd); // neck
    P.R(-8, HY - 1, 2, 3, C.sk); P.R(6, HY - 1, 2, 3, C.sk); P.E(0, HY, 7, 7, C.sk); P.R(-5, HY + 5, 10, 2, C.sk);
    P.E(0, HY - 5, 7, 3, C.hr); P.R(-7, HY - 5, 2, 5, C.hr); P.R(5, HY - 5, 2, 5, C.hr); P.E(1, HY - 8, 4, 2, C.hr); P.E(3, HY - 9, 2, 1, C.hr);
    const ey = o.eyes || 'open';
    if (ey === 'closed') { P.R(-4 + lx, HY, 3, 1, C.k); P.R(2 + lx, HY, 3, 1, C.k); }
    else { const eh = ey === 'wide' ? 3 : 2; P.R(-3 + lx, HY - (eh - 2), 2, eh, C.k); P.R(2 + lx, HY - (eh - 2), 2, eh, C.k); if (o.s >= 2) { P.R(-3 + lx, HY - (eh - 2), 1, 1, C.w); P.R(2 + lx, HY - (eh - 2), 1, 1, C.w); } }
    const br = o.brow || 'n';
    if (br === 'sad') { P.R(-5, HY - 2, 2, 1, C.hr); P.R(-3, HY - 3, 2, 1, C.hr); P.R(4, HY - 2, 2, 1, C.hr); P.R(2, HY - 3, 2, 1, C.hr); }
    else if (br === 'angry') { P.R(-5, HY - 4, 2, 1, C.hr); P.R(-3, HY - 3, 2, 1, C.hr); P.R(4, HY - 4, 2, 1, C.hr); P.R(2, HY - 3, 2, 1, C.hr); }
    else if (br === 'up') { P.R(-5, HY - 5, 4, 1, C.hr); P.R(2, HY - 5, 4, 1, C.hr); }
    else { P.R(-5, HY - 3, 4, 1, C.hr); P.R(2, HY - 3, 4, 1, C.hr); }
    P.R(-1 + lx, HY + 1, 2, 2, C.skd);
    P.R(-3, HY + 3, 7, 1, C.hr); P.R(-3, HY + 5, 7, 2, C.hr); P.R(-2, HY + 7, 5, 1, C.hr); P.R(-4, HY + 4, 1, 2, C.hr); P.R(4, HY + 4, 1, 2, C.hr);
    P.R(-1, HY + 4, 3, o.open ? 2 : 1, o.open ? '#6a1f2a' : C.skd);
  }, o.s);
}
type CO = {s: number; open?: boolean; arms?: string; brow?: string; look?: number; blink?: boolean; hold?: boolean};
function claude(g: CanvasRenderingContext2D, x: number, y: number, o: CO) {
  sprite(g, x, y, (P) => {
    const lx = o.look ?? 0, a = o.arms || 'side';
    P.R(-8, -3, 3, 3, C.od); P.R(-3, -3, 2, 3, C.od); P.R(1, -3, 2, 3, C.od); P.R(5, -3, 3, 3, C.od);
    const arm = (sd: number) => { const ax = sd < 0 ? -14 : 11;
      if (a === 'side') { P.R(ax, -11, 3, 2, C.o); P.R(sd < 0 ? ax - 1 : ax + 3, -10, 1, 2, C.o); }
      if (a === 'up' || (a === 'wave' && sd < 0)) { P.R(sd < 0 ? -13 : 11, -17, 2, 6, C.o); P.R(sd < 0 ? -14 : 12, -19, 3, 2, C.o); }
      if (a === 'wave' && sd > 0) { P.R(ax, -11, 3, 2, C.o); }
      if (a === 'point') { if (sd > 0) { P.R(11, -12, 6, 2, C.o); P.R(17, -13, 1, 2, C.o); } else P.R(ax, -11, 3, 2, C.o); }
    };
    arm(-1); arm(1);
    P.R(-11, -16, 22, 12, C.o); P.R(-10, -17, 20, 1, C.o); P.R(-8, -18, 16, 1, C.o); P.R(-10, -4, 20, 1, C.o);
    P.R(-10, -6, 20, 2, C.od); P.R(-11, -7, 1, 3, C.od); P.R(10, -7, 1, 3, C.od); P.R(-7, -17, 6, 1, C.ol); P.R(-9, -16, 2, 2, C.ol);
    const eh = o.blink ? 1 : 4; P.R(-6 + lx, -14 + (4 - eh), 2, eh, C.k); P.R(4 + lx, -14 + (4 - eh), 2, eh, C.k);
    if (o.brow === 'happy') { P.R(-7, -17, 3, 1, C.k); P.R(4, -17, 3, 1, C.k); }
    else { P.R(-8, -17, 2, 1, C.k); P.R(-6, -16, 2, 1, C.k); P.R(6, -17, 2, 1, C.k); P.R(4, -16, 2, 1, C.k); }
    P.R(-2, o.open ? -9 : -8, 4, o.open ? 2 : 1, C.k);
  }, o.s);
}

// ---------- chart
type CM = 'down' | 'up' | 'crash' | 'mess' | 'clean' | 'zones' | 'green';
function chart(g: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, t: number, mode: CM, reveal: number, labels: boolean) {
  R(g, X, Y, w, h, '#10131c'); for (let i = 1; i < 6; i++) R(g, X, Y + Math.round(h * i / 6), w, 1, '#1f2536'); for (let i = 1; i < 5; i++) R(g, X + Math.round(w * i / 5), Y, 1, h, '#1f2536');
  const N = 26, cw = w / N, r = rng(mode === 'up' || mode === 'green' ? 5 : mode === 'zones' || mode === 'clean' ? 9 : 3);
  const vals: number[] = []; let p = 0.5;
  for (let i = 0; i < N; i++) { const o = p;
    if (mode === 'down' || mode === 'crash' || mode === 'mess') p = 0.85 - i * 0.028 + (r() - 0.5) * 0.08;
    else if (mode === 'up' || mode === 'green') p = 0.15 + i * 0.03 + (r() - 0.5) * 0.08;
    else { if (i < 9) p = 0.42 + Math.sin(i * 1.7) * 0.04; else if (i < 12) p = [0.32, 0.26, 0.4][i - 9]; else p = 0.4 + (i - 11) * 0.038 + (r() - 0.5) * 0.04; }
    vals.push(o, p); }
  const yy = (v: number) => Y + h - 8 - v * (h - 22);
  const n = Math.max(1, Math.round(N * reveal));
  if (mode === 'zones') {
    const zb = (t0: number, i0: number, i1: number, v0: number, v1: number, col: string, lab: string) => { const q = prog(t, t0, t0 + 0.35); if (q <= 0) return; const x0 = X + i0 * cw, x1 = X + (i0 + (i1 - i0 + 1) * q) * cw; const y0 = yy(v1), y1 = yy(v0);
      g.globalAlpha = 0.25; R(g, x0, y0, x1 - x0, y1 - y0, col); g.globalAlpha = 1; for (let xx = x0; xx < x1; xx += 4) { R(g, xx, y0, 2, 1, col); R(g, xx, y1, 2, 1, col); } for (let q2 = y0; q2 < y1; q2 += 4) { R(g, x0, q2, 1, 2, col); R(g, x1 - 1, q2, 1, 2, col); }
      if (labels) LBL.push({x: x0, y: y0 - 10, t: lab, c: '#1a1c2c', s: 6, bg: col}); };
    zb(K.acum - 0.1, 0, 8, 0.36, 0.5, C.y, 'ACUMULACIÓN'); zb(K.manip - 0.1, 9, 11, 0.2, 0.42, C.o, 'MANIPULACIÓN'); zb(K.expan - 0.1, 12, 25, 0.38, 0.95, C.G, 'EXPANSIÓN');
  }
  for (let i = 0; i < n; i++) { const o = vals[i * 2], c = vals[i * 2 + 1]; const up = c >= o; let col = up ? C.G : C.R; if (mode === 'crash') col = C.R; if (mode === 'green') col = C.G;
    const x = X + i * cw + cw / 2; const hi = Math.max(o, c) + 0.03, lo = Math.min(o, c) - 0.03 - (mode === 'zones' && i === 10 ? 0.07 : 0);
    R(g, x - 0.5, yy(hi), 1, yy(lo) - yy(hi), col); const top = yy(Math.max(o, c)); R(g, x - cw * 0.32, top, Math.max(2, cw * 0.64), Math.max(2, Math.abs(yy(o) - yy(c))), col); }
  if (mode === 'mess') { const cols = [C.c, C.y, '#c77dff', '#ff7aa2', '#73eff7', C.G]; const r2 = rng(11);
    for (let k = 0; k < 6; k++) { let v = 0.2 + r2() * 0.6; let px = X, py = yy(v); for (let xx = X; xx < X + w; xx += 3) { v = clamp(v + (r2() - 0.5) * 0.12, 0.05, 0.95); const ny = yy(v); R(g, xx, Math.min(py, ny), 2, Math.abs(ny - py) + 1, cols[k]); py = ny; } }
    if (labels) { const labs = ['BOS', 'CHoCH', 'OB', 'FVG', 'LIQ', 'EQH', 'OB', 'BOS', 'FVG']; for (let k = 0; k < 9; k++) LBL.push({x: X + 6 + r2() * (w - 50), y: Y + 14 + r2() * (h - 40), t: labs[k], c: '#1a1c2c', s: 6, bg: cols[k % 6]}); } }
}

// ---------- room (world canvas)
function room(t: number) {
  const g = g2(W); const night = t >= K.try3 && t < K.talk; const winT = t >= K.win && t < K.item;
  // wall
  R(g, 0, 0, LW, 400, C.p); for (let yy = 0; yy < 400; yy += 16) for (let xx = (yy / 16) % 2 ? 8 : 0; xx < LW; xx += 16) R(g, xx, yy, 2, 2, C.p2);
  R(g, 0, 390, LW, 10, C.p3);
  // window
  R(g, 22, 60, 90, 110, C.k); R(g, 25, 63, 84, 104, night ? '#1d2b53' : '#9ad4f5'); R(g, 66, 63, 3, 104, C.k); R(g, 25, 113, 84, 3, C.k);
  if (!night) { E(g, 46, 92, 9, 4, C.w); E(g, 54, 89, 7, 4, C.w); E(g, 90, 140, 8, 3, C.w); }
  else { const r = rng(Math.floor(t * 12)); for (let k = 0; k < 26; k++) R(g, 26 + r() * 80, 64 + r() * 98, 1, 5, '#73eff7'); if (Math.sin(t * 3.1) > 0.97) R(g, 25, 63, 84, 104, '#e6f7ff'); }
  R(g, 14, 52, 104, 6, C.wd3); for (const cx of [14, 98]) { R(g, cx, 56, 20, 122, C.r); for (let yy = 60; yy < 176; yy += 6) R(g, cx + 6, yy, 2, 4, '#8e2f40'); }
  // shelf + books + plant
  R(g, 150, 205, 110, 5, C.wd2); R(g, 150, 210, 110, 2, C.wd3); const bc = [C.c, C.y, C.r, C.g, C.w, C.b, C.o, C.l]; for (let k = 0; k < 11; k++) R(g, 154 + k * 9, 205 - (18 + (k * 7) % 9), 7, 18 + (k * 7) % 9, bc[k % 8]);
  R(g, 245, 192, 10, 13, C.wd3); E(g, 250, 186, 8, 7, C.g); E(g, 247, 182, 4, 4, C.G);
  // poster
  R(g, 160, 100, 60, 78, C.k); R(g, 163, 103, 54, 72, C.y); R(g, 168, 150, 4, 18, C.g); R(g, 176, 140, 4, 28, C.g); R(g, 184, 125, 4, 43, C.g); R(g, 192, 115, 4, 53, C.g); R(g, 200, 108, 4, 60, C.g); R(g, 168, 108, 26, 4, C.k);
  // floor + rug
  R(g, 0, 400, LW, 80, C.wd); for (let yy = 404; yy < 480; yy += 10) R(g, 0, yy, LW, 1, C.wd3); E(g, 120, 446, 110, 22, C.c); E(g, 120, 446, 86, 16, C.y); E(g, 120, 446, 60, 10, C.o);
  // desk
  const DY = 330; R(g, 108, DY, 160, 8, C.wd2); R(g, 108, DY + 8, 160, 4, C.wd3); R(g, 114, DY + 12, 8, 60, C.wd3); R(g, 196, DY + 12, 66, 58, '#7fc8b0'); R(g, 200, DY + 18, 58, 20, '#94dcc4'); R(g, 200, DY + 42, 58, 22, '#94dcc4'); R(g, 226, DY + 26, 6, 3, C.y); R(g, 226, DY + 52, 6, 3, C.y);
  // monitor
  R(g, 186, DY - 14, 12, 14, C.n); R(g, 174, DY - 3, 36, 3, C.n);
  R(g, 132, 236, 128, 84, C.k); R(g, 134, 238, 124, 80, C.n);
  const mode: CM = t < K.try2 ? 'down' : t < K.try3 ? 'up' : t < K.talk ? 'crash' : t < K.indicador ? 'mess' : t < K.win ? 'zones' : 'green';
  const rev = t < K.try2 ? 0.2 + 0.8 * prog(t, 0, STOP1) : t < K.try3 ? 0.2 + 0.8 * prog(t, K.try2, STOP2) : 1;
  chart(g, 137, 241, 118, 74, t, mode, rev, false);
  if (night || (t >= STOP1 && t < K.try2) || (t >= STOP2 && t < K.try3)) { g.globalAlpha = 0.25 + 0.15 * Math.sin(t * 20); R(g, 137, 241, 118, 74, C.R); g.globalAlpha = 1; }
  if (winT) { g.globalAlpha = 0.2; R(g, 137, 241, 118, 74, C.G); g.globalAlpha = 1; }
  // keyboard + mug
  R(g, 150, DY - 4, 50, 4, C.n); for (let k = 0; k < 8; k++) R(g, 152 + k * 6, DY - 3, 4, 1, C.l); R(g, 228, DY - 12, 9, 12, C.w); R(g, 237, DY - 9, 3, 5, C.w);
  // chair
  R(g, 46, 356, 52, 8, C.r); R(g, 40, 290, 10, 70, C.r); R(g, 68, 364, 6, 26, C.k); R(g, 50, 388, 42, 4, C.k);
  // Alan
  const stop = (t >= STOP1 && t < K.try2) || (t >= STOP2 && t < K.try3);
  const talkA = !!TL.segs.find((s: any) => s.who === 'A' && s.words.some((w: any) => t >= w.s && t <= w.e + 0.03));
  const happy = t >= K.win; const jump = t >= K.win && t < K.winTalk ? Math.abs(Math.sin(t * 9)) * 14 : 0;
  const arms = happy && t < K.winTalk ? 'up' : night ? 'head' : stop ? 'down' : t < K.talk ? 'desk' : t >= K.explain && t < K.win ? 'desk' : 'down';
  alan(g, 72, 362 - jump, {s: 2, seated: !(happy && t < K.winTalk), arms, look: t >= K.talk ? 1 : 1, open: talkA && Math.floor(t * 12) % 2 === 0,
    brow: night || stop ? 'sad' : happy ? 'up' : 'n', eyes: (t % 3.1) < 0.12 ? 'closed' : stop || night ? 'wide' : 'open'});
  // Claude on the desk
  if (t >= K.talk) { const ap = eb(prog(t, K.talk, K.talk + 0.35)); const talkC = !!TL.segs.find((s: any) => s.who === 'C' && s.words.some((w: any) => t >= w.s && t <= w.e + 0.03));
    const hop = t >= K.win && t < K.winTalk ? Math.abs(Math.sin(t * 9 + 1)) * 12 : 0;
    if (ap > 0.05) claude(g, 125, DY - Math.round((1 - ap) * 40) - hop, {s: 2, open: talkC && Math.floor(t * 12) % 2 === 0, arms: t >= K.win && t < K.winTalk ? 'up' : t >= K.explain && t < K.win ? 'point' : 'side', brow: t >= K.win ? 'happy' : 'angry', look: -1, blink: (t % 2.7) < 0.1}); }
  // coins at win
  if (winT) { const r = rng(4); for (let k = 0; k < 30; k++) { const d = r() * 0.8, sp = 120 + r() * 120, x = r() * LW, tt = t - K.win - d; if (tt < 0) continue; const y = -10 + tt * sp; if (y > 470) continue; const f = Math.floor((t * 10 + k)) % 4; const cw = [6, 4, 2, 4][f]; R(g, x - cw / 2, y, cw, 7, C.y); R(g, x - cw / 2, y + 7, cw, 1, '#c98a2e'); } }
  if (night) { g.globalAlpha = 0.45; R(g, 0, 0, LW, LH, '#0b0f2a'); g.globalAlpha = 1; g.globalAlpha = 0.3; E(g, 196, 280, 70, 60, '#ff2040'); g.globalAlpha = 1; }
}

// ---------- full-screen panels
function stripes(g: CanvasRenderingContext2D, t: number, a: string, b: string) { R(g, 0, 0, LW, LH, a); g.fillStyle = b; const o = Math.floor(t * 40) % 40; for (let k = -LH; k < LW + LH; k += 40) { g.beginPath(); g.moveTo(k + o, 0); g.lineTo(k + o + 20, 0); g.lineTo(k + o + 20 - LH, LH); g.lineTo(k + o - LH, LH); g.fill(); } }
function speedLines(g: CanvasRenderingContext2D, t: number, col: string) { const r = rng(Math.floor(t * 15)); for (let k = 0; k < 18; k++) { const y = r() * LH, w = 20 + r() * 80; R(g, r() * LW, y, w, 1, col); } }
function portrait(g: CanvasRenderingContext2D, t: number, who: string, mood: string) {
  if (who === 'A') stripes(g, t, '#29366f', '#3b5dc9'); else stripes(g, t, '#c4552e', '#ef7d57');
  speedLines(g, t, who === 'A' ? '#41a6f6' : '#ffcd75');
  const talk = !!TL.segs.find((s: any) => s.who === who && s.words.some((w: any) => t >= w.s && t <= w.e + 0.03)); const op = talk && Math.floor(t * 12) % 2 === 0;
  const bob = Math.round(Math.sin(t * 6) * 2);
  if (who === 'A') alan(g, 135, 405 + bob, {s: 6, look: 0, open: op, brow: mood === 'sad' ? 'sad' : mood === 'wow' ? 'up' : mood === 'happy' ? 'up' : 'n', eyes: (t % 3.1) < 0.1 ? 'closed' : mood === 'wow' ? 'wide' : 'open', arms: mood === 'sad' ? 'head' : mood === 'happy' ? 'up' : 'down'});
  else claude(g, 135, 335 + bob, {s: 8, open: op, brow: mood === 'happy' ? 'happy' : 'angry', arms: mood === 'point' ? 'point' : mood === 'wave' ? 'wave' : 'side', blink: (t % 2.7) < 0.1});
}
function chartFull(g: CanvasRenderingContext2D, t: number, mode: CM, reveal = 1) { R(g, 0, 0, LW, LH, '#0b0d14'); R(g, 6, 70, LW - 12, 300, C.n); chart(g, 9, 73, LW - 18, 294, t, mode, reveal, true);
  if (mode === 'zones' || mode === 'clean') claude(g, 232, 440, {s: 2, arms: 'point', open: Math.floor(t * 12) % 2 === 0, look: -1}); }
function itemGet(g: CanvasRenderingContext2D, t: number) { R(g, 0, 0, LW, LH, '#1a1c2c'); const r = t * 1.2; g.fillStyle = '#29366f';
  for (let k = 0; k < 12; k++) { const a = r + k * Math.PI / 6; g.beginPath(); g.moveTo(135, 230); g.lineTo(135 + Math.cos(a) * 400, 230 + Math.sin(a) * 400); g.lineTo(135 + Math.cos(a + 0.18) * 400, 230 + Math.sin(a + 0.18) * 400); g.fill(); }
  const fl = Math.floor(t * 8) % 2; R(g, 111, 190, 48, 40, C.k); R(g, 113, 192, 44, 36, fl ? C.y : '#ffe9a8'); R(g, 119, 198, 32, 4, C.k); R(g, 119, 206, 24, 3, C.k); R(g, 119, 213, 28, 3, C.k); R(g, 119, 220, 18, 3, C.k);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 2, d = 36 + 6 * Math.sin(t * 8 + k); R(g, 135 + Math.cos(a) * d - 1, 210 + Math.sin(a) * d - 1, 3, 3, C.w); }
  claude(g, 135, 360, {s: 7, arms: 'up', brow: 'happy', open: !!TL.segs.find((s: any) => s.who === 'C' && s.words.some((w: any) => t >= w.s && t <= w.e + 0.03)) && Math.floor(t * 12) % 2 === 0, blink: (t % 2.7) < 0.1}); }
function ctaScreen(g: CanvasRenderingContext2D, t: number) { R(g, 0, 0, LW, LH, '#10121c'); const r = rng(7); for (let k = 0; k < 60; k++) { const x = r() * LW, y = (r() * LH + t * (10 + r() * 30)) % LH; R(g, x, y, 1, 1, r() > 0.5 ? C.w : C.l); }
  R(g, 0, 400, LW, 80, '#29366f'); for (let xx = 0; xx < LW; xx += 12) R(g, (xx + Math.floor(t * 30)) % LW, 400, 6, 2, '#41a6f6');
  alan(g, 85, 402 - Math.round(Math.abs(Math.sin(t * 5)) * 6), {s: 3, arms: 'up', brow: 'up', open: false, look: 1}); claude(g, 190, 402 - Math.round(Math.abs(Math.sin(t * 5 + 1.5)) * 6), {s: 3, arms: 'wave', brow: 'happy', open: !!TL.segs.find((s: any) => s.who === 'C' && s.words.some((w: any) => t >= w.s && t <= w.e + 0.03)) && Math.floor(t * 12) % 2 === 0, blink: (t % 2.7) < 0.1}); }

// ---------- edit decision list
type Shot = {k: 'room'; z: number; cx: number; cy: number} | {k: 'por'; who: string; mood: string} | {k: 'chart'; mode: CM; rev?: number} | {k: 'item'} | {k: 'cta'};
const WIDE: Shot = {k: 'room', z: 1, cx: 135, cy: 240}, MED: Shot = {k: 'room', z: 2, cx: 120, cy: 300}, MONI: Shot = {k: 'room', z: 2.5, cx: 196, cy: 278}, FACE: Shot = {k: 'room', z: 3.5, cx: 74, cy: 300}, DUO: Shot = {k: 'room', z: 2, cx: 105, cy: 318};
function shotAt(t: number): Shot {
  if (t < K.try2) return t < 0.85 ? WIDE : t < STOP1 ? MONI : MED;
  if (t < K.try3) return t < K.try2 + 0.5 ? MED : t < STOP2 ? MONI : FACE;
  if (t < K.talk) return t < K.try3 + 0.55 ? WIDE : t < CRASH + 0.2 ? MONI : FACE;
  if (t < K.talk + 0.75) return DUO;
  if (t >= K.cta) return {k: 'cta'};
  if (t >= K.tener) return {k: 'por', who: 'A', mood: 'happy'};
  if (t >= K.item) { if (t < K.marca) return {k: 'item'}; if (t < K.todos) return {k: 'chart', mode: 'zones'}; return DUO; }
  if (t >= K.winTalk) return t < wordT(/hiciste/) ? {k: 'por', who: 'A', mood: 'wow'} : t < wordT(/esto/, 29) ? MONI : {k: 'por', who: 'A', mood: 'wow'};
  if (t >= K.win) return t < K.win + 0.6 ? WIDE : MED;
  if (t >= K.dejame) return t < K.dejame + 0.6 ? {k: 'por', who: 'C', mood: 'point'} : DUO;
  if (t >= K.explain) { if (t < K.mejor) return {k: 'chart', mode: 'mess'}; if (t < K.indicador) return {k: 'por', who: 'C', mood: 'point'}; if (t < K.tres) return {k: 'chart', mode: 'clean'};
    if (t < K.acum - 0.15) return {k: 'por', who: 'C', mood: 'point'}; return {k: 'chart', mode: 'zones'}; }
  // dialogue: speaker portrait / two-shot / reaction, cutting every ~1.3s
  const s = TL.segs.find((q: any) => t >= q.start - 0.1 && t <= q.end + 0.1) || TL.segs.filter((q: any) => q.start <= t).pop();
  if (s.who === 'A' && s.i === 4) { return t < wordT(/liquidez/) ? {k: 'por', who: 'A', mood: 'sad'} : t < wordT(/todo/, 15) ? {k: 'chart', mode: 'mess'} : {k: 'por', who: 'A', mood: 'sad'}; }
  const el = t - s.start, idx = Math.floor(Math.max(0, el) / 1.3) % 3;
  const mood = s.who === 'A' ? 'sad' : s.i === 0 ? 'wave' : 'n';
  if (idx === 0) return {k: 'por', who: s.who, mood}; if (idx === 1) return DUO; return {k: 'por', who: s.who === 'A' ? 'C' : 'A', mood: s.who === 'A' ? 'n' : 'sad'};
}

// ---------- hi-res overlay (pixel font)
const FONT = (s: number) => `${s}px PX`;
function ptext(ctx: CanvasRenderingContext2D, txt: string, x: number, y: number, s: number, col: string, align: CanvasTextAlign = 'center', stroke = Math.max(6, s / 5)) {
  ctx.font = FONT(s); ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'miter'; ctx.lineWidth = stroke * 2; ctx.strokeStyle = '#1a1c2c'; ctx.strokeText(txt, x, y);
  ctx.fillStyle = '#1a1c2c'; ctx.fillText(txt, x + stroke * 0.6, y + stroke * 0.6); ctx.fillStyle = col; ctx.fillText(txt, x, y); }
function heart(ctx: CanvasRenderingContext2D, x: number, y: number, full: boolean) { const M = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; M.forEach((row, j) => row.split('').forEach((ch, i) => { if (ch === '#') { ctx.fillStyle = full ? (j < 1 && i % 3 === 1 ? '#ff9aa8' : '#ff4b5c') : '#333c57'; ctx.fillRect(x + i * 7, y + j * 7, 7, 7); } })); }
const BANNERS: {t0: number; t1: number; txt: string; col: string; s: number; y: number; shake?: boolean; blink?: boolean}[] = [
  {t0: 0.0, t1: 0.85, txt: 'STAGE 1', col: '#ffcd75', s: 92, y: 560},
  {t0: STOP1, t1: K.try2, txt: 'MISS!', col: '#ff4b5c', s: 120, y: 620, shake: true},
  {t0: K.try2, t1: K.try2 + 0.6, txt: 'STAGE 2', col: '#ffcd75', s: 92, y: 560},
  {t0: STOP2, t1: K.try3, txt: 'MISS!', col: '#ff4b5c', s: 120, y: 620, shake: true},
  {t0: K.try3, t1: K.try3 + 0.6, txt: 'STAGE 3', col: '#ffcd75', s: 92, y: 560},
  {t0: CRASH, t1: K.talk - 0.05, txt: 'GAME OVER', col: '#ff4b5c', s: 96, y: 640, blink: true},
  {t0: K.talk, t1: K.talk + 1.1, txt: 'PLAYER 2', col: '#ffa66b', s: 100, y: 540},
  {t0: K.win, t1: K.win + 1.3, txt: 'LEVEL UP!', col: '#a7f070', s: 104, y: 560, shake: true},
];
const IMPACT: {re: RegExp; from?: number; txt: string; col: string}[] = [
  {re: /trading/, txt: 'TRADING', col: '#ffcd75'}, {re: /Smart/, txt: 'SMART MONEY', col: '#73eff7'}, {re: /liquidez/, txt: 'LIQUIDEZ', col: '#c77dff'}, {re: /órdenes/, txt: 'ÓRDENES', col: '#ff7aa2'},
  {re: /ruido/, txt: 'RUIDO', col: '#ff4b5c'}, {re: /indicador/i, txt: 'INDICADOR', col: '#ffcd75'}, {re: /tres/, txt: '3 COSAS', col: '#f4f4f4'},
  {re: /prompt/, txt: 'PROMPT', col: '#ffcd75'}, {re: /fases/, txt: '3 FASES', col: '#a7f070'}, {re: /días/, from: 35, txt: 'TODOS LOS DÍAS', col: '#a7f070'},
];
const IMP = IMPACT.map(m => ({...m, t: wordT(m.re, m.from ?? 0)})).filter(m => m.t > 0);
const KEYW = /trading|smart|money|ruido|indicador|acumulaci|manipulaci|expansi|prompt|fases|pego/i;

function overlay(ctx: CanvasRenderingContext2D, t: number, shot: Shot, shake: [number, number]) {
  // labels from charts (low-res coords x4)
  for (const l of LBL) { const s = l.s * 4; ctx.font = FONT(s); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const w = ctx.measureText(l.t).width + 20; const x = l.x * 4 + shake[0], y = l.y * 4 + shake[1];
    if (l.bg) { ctx.fillStyle = l.bg; ctx.fillRect(x, y - s / 2 - 8, w, s + 16); } ctx.fillStyle = l.c; ctx.fillText(l.t, x + 10, y + 2); }
  // HUD
  if (t < K.cta) { const hearts = t < STOP1 ? 3 : t < STOP2 ? 2 : t < CRASH ? 1 : t < K.win ? 0 : 3; ctx.fillStyle = 'rgba(26,28,44,0.75)'; ctx.fillRect(0, 0, 1080, 104);
    for (let i = 0; i < 3; i++) heart(ctx, 40 + i * 62, 34, i < hearts);
    const sal = t < STOP1 ? 1000 : t < K.try2 ? 1000 - 120 * eo(prog(t, STOP1, STOP1 + 0.4)) : t < STOP2 ? 880 : t < K.try3 ? 880 - 260 * eo(prog(t, STOP2, STOP2 + 0.4)) : t < CRASH ? 620 : t < K.win ? 620 * (1 - eo(prog(t, CRASH, CRASH + 0.5))) : 1140 * eo(prog(t, K.win, K.win + 1.2));
    const neg = t >= STOP1 && t < K.win; ptext(ctx, '$' + Math.round(sal).toLocaleString('es-AR'), 1040, 54, 40, t >= K.win ? '#a7f070' : neg && Math.floor(t * 8) % 2 ? '#ff4b5c' : '#f4f4f4', 'right', 4);
    ptext(ctx, t < K.talk ? (t < K.try2 ? '1-1' : t < K.try3 ? '1-2' : '1-3') : t < K.win ? 'P1+P2' : 'WIN', 540, 54, 32, '#94b0c2', 'center', 4); }
  // banners
  for (const b of BANNERS) if (t >= b.t0 && t < b.t1) { if (b.blink && Math.floor(t * 6) % 2) continue; const p = eb(prog(t, b.t0, b.t0 + 0.25)); const dx = b.shake ? Math.sin(t * 60) * 10 : 0;
    ctx.save(); ctx.translate(540 + dx + (1 - p) * -900, b.y); ctx.scale(1, 1); ptext(ctx, b.txt, 0, 0, b.s, b.col); ctx.restore();
    if (b.txt === 'PLAYER 2') { ctx.save(); ctx.translate(540 + (1 - p) * 900, b.y + 130); ptext(ctx, 'SE UNIÓ!', 0, 0, 72, '#f4f4f4'); ctx.restore(); }
    if (b.txt === 'LEVEL UP!') ptext(ctx, '+1.140 USD', 540, b.y + 140, 72, '#ffcd75'); }
  // impact words
  for (const m of IMP) if (t >= m.t && t < m.t + 0.75) { const p = eb(prog(t, m.t, m.t + 0.18)); const s = Math.min(130, Math.floor(940 / m.txt.length)); ctx.save(); ctx.translate(540 + Math.sin(t * 50) * (1 - prog(t, m.t, m.t + 0.3)) * 14, 1180); ctx.scale(p, p); ctx.rotate(-0.06); ptext(ctx, m.txt, 0, 0, s, m.col); ctx.restore(); }
  // dialogue box
  const s = TL.segs.find((q: any) => t >= q.start - 0.08 && t <= q.end + 0.45);
  if (s && t < K.cta - 0.05) { const p = eb(prog(t, s.start - 0.08, s.start + 0.12)); const bx = 40, by = 1470, bw = 1000, bh = 330;
    ctx.save(); ctx.translate(540, by + bh / 2); ctx.scale(1, p); ctx.translate(-540, -(by + bh / 2));
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(bx - 8, by - 8, bw + 16, bh + 16); ctx.fillStyle = '#f4f4f4'; ctx.fillRect(bx, by, bw, bh); ctx.fillStyle = '#1a1c2c'; ctx.fillRect(bx + 10, by + 10, bw - 20, bh - 20);
    const nm = s.who === 'A' ? 'ALAN' : 'CLAUDE', nc = s.who === 'A' ? '#41a6f6' : '#ef7d57'; ctx.font = FONT(40); const nw = ctx.measureText(nm).width + 48;
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(bx + 30, by - 50, nw + 12, 76); ctx.fillStyle = nc; ctx.fillRect(bx + 36, by - 44, nw, 64); ctx.fillStyle = '#1a1c2c'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm, bx + 60, by - 10);
    // typewriter
    const lines: {w: string; on: number; key: boolean}[][] = [[]]; let len = 0; const max = 19;
    for (const w of s.words.filter((q: any) => t >= q.s - 0.02)) { const ww = w.w.replace(/^\.+/, ''); if (len + ww.length > max && lines[lines.length - 1].length) { lines.push([]); len = 0; } const chars = clamp((t - w.s + 0.02) / Math.max(0.05, (w.e - w.s) * 0.8), 0, 1); lines[lines.length - 1].push({w: ww, on: chars, key: KEYW.test(ww)}); len += ww.length + 1; }
    const show = lines.slice(-3); ctx.font = FONT(46);
    show.forEach((ln, j) => { let x = bx + 50; const y = by + 84 + j * 86; for (const w of ln) { const n = Math.round(w.w.length * w.on); if (n > 0) { ctx.fillStyle = w.key ? '#ffcd75' : '#f4f4f4'; ctx.fillText(w.w.slice(0, n), x, y); } x += ctx.measureText(w.w + ' ').width; } });
    const done = t > s.end; if (done && Math.floor(t * 4) % 2) { ctx.fillStyle = '#ffcd75'; ctx.beginPath(); ctx.moveTo(bx + bw - 70, by + bh - 60); ctx.lineTo(bx + bw - 34, by + bh - 60); ctx.lineTo(bx + bw - 52, by + bh - 38); ctx.fill(); }
    ctx.restore(); }
  // item get caption
  if (shot.k === 'item') { const p = eb(prog(t, K.item, K.item + 0.3)); ctx.save(); ctx.translate(540, 430); ctx.scale(p, p); ptext(ctx, '¡CONSEGUISTE', 0, -60, 60, '#f4f4f4'); ptext(ctx, 'EL PROMPT!', 0, 40, 84, '#ffcd75'); ctx.restore(); }
  // CTA
  if (t >= K.cta) { const p = eb(prog(t, K.cta, K.cta + 0.3)); const t0 = wordT(/INDICADOR/, 37); const word = 'INDICADOR'; const k = Math.floor(clamp((t - t0) / 0.06, 0, word.length));
    ctx.save(); ctx.translate(540, 0); ctx.scale(p, p); ptext(ctx, 'COMENTÁ', 0, 420, 100, '#f4f4f4');
    const by = 560; ctx.fillStyle = '#1a1c2c'; ctx.fillRect(-470, by, 940, 200); ctx.fillStyle = '#c4552e'; ctx.fillRect(-460, by + 10, 920, 180); ctx.fillStyle = '#ef7d57'; ctx.fillRect(-460, by + 10, 920, 150); ctx.fillStyle = '#ffa66b'; ctx.fillRect(-450, by + 20, 900, 10);
    ctx.font = FONT(92); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a1c2c'; ctx.fillText(word.slice(0, k), 6, by + 92); ctx.fillStyle = '#f4f4f4'; ctx.fillText(word.slice(0, k), 0, by + 86);
    if (k < word.length && Math.floor(t * 6) % 2) { ctx.fillRect(ctx.measureText(word.slice(0, k)).width / 2 + 10, by + 40, 18, 90); }
    const q = prog(t, t0 + 0.8, t0 + 1.1); if (q > 0) ptext(ctx, 'Y TE LO MANDO', 0, 870, 60, '#ffcd75');
    if (t > t0 + 1.3 && Math.floor(t * 3) % 2) ptext(ctx, 'PRESS START', 0, 1060, 54, '#a7f070'); ctx.restore(); }
  // CRT scanlines + vignette
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < 1920; y += 8) ctx.fillRect(0, y, 1080, 3);
  const vg = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, 1080, 1920);
}

function frameDraw(main: CanvasRenderingContext2D, t: number) {
  if (!W) { W = mk(LW, LH); L = mk(LW, LH); SP = mk(240, 300); }
  LBL = []; const shot = shotAt(t); const lg = g2(L);
  if (shot.k === 'room') { room(t); const sw = LW / shot.z, sh = LH / shot.z; const sx = clamp(shot.cx - sw / 2, 0, LW - sw), sy = clamp(shot.cy - sh / 2, 0, LH - sh); lg.drawImage(W, sx, sy, sw, sh, 0, 0, LW, LH); }
  else if (shot.k === 'por') portrait(lg, t, shot.who, shot.mood);
  else if (shot.k === 'chart') chartFull(lg, t, shot.mode, shot.mode === 'zones' ? 0.35 + 0.65 * prog(t, K.acum - 0.2, K.expan + 1.2) : 1);
  else if (shot.k === 'item') itemGet(lg, t);
  else ctaScreen(lg, t);
  // shake
  let sx = 0, sy = 0; const hit = (a: number, d = 0.35, m = 6) => { if (t >= a && t < a + d) { const f = 1 - (t - a) / d; sx += Math.round(Math.sin(t * 80) * m * f); sy += Math.round(Math.cos(t * 67) * m * f); } };
  hit(STOP1); hit(STOP2); hit(CRASH, 0.6, 8); hit(K.indicador, 0.3, 5); hit(K.win, 0.5, 7); IMP.forEach(m => hit(m.t, 0.2, 3)); if (t >= K.try3 && t < K.talk) { sx += Math.round(Math.sin(t * 9) * 1.2); }
  main.imageSmoothingEnabled = false; main.fillStyle = '#000'; main.fillRect(0, 0, 1080, 1920); main.drawImage(L, sx * 4, sy * 4, 1080, 1920);
  // flash on cuts
  const fl = (a: number, d = 0.08) => { if (t >= a && t < a + d) { main.fillStyle = 'rgba(255,255,255,0.75)'; main.fillRect(0, 0, 1080, 1920); } };
  fl(K.talk); fl(K.indicador); fl(K.win, 0.12); fl(K.item); fl(K.cta);
  overlay(main, t, shot, [sx * 4, sy * 4]);
}

// ---------- sound
const EV: {t: number; f: string; v?: number}[] = [];
const ev = (t: number, f: string, v = 0.5) => EV.push({t, f, v});
ev(0.05, 'select', 0.5); ev(K.try2, 'select', 0.5); ev(K.try3, 'select', 0.5); ev(STOP1, 'hurt', 0.6); ev(STOP2, 'hurt', 0.6); ev(CRASH, 'boom', 0.6); ev(CRASH + 0.15, 'gameover', 0.45);
ev(K.talk, 'powerup', 0.5); ev(K.indicador, 'jump', 0.5); ev(K.acum, 'coin', 0.45); ev(K.manip, 'coin', 0.45); ev(K.expan, 'coin', 0.5); ev(K.win, 'levelup', 0.6);
for (let k = 0; k < 8; k++) ev(K.win + 0.15 + k * 0.12, 'coin', 0.18); ev(K.item, 'powerup', 0.55); ev(K.cta, 'select', 0.5);
IMP.forEach(m => ev(m.t, 'pop', 0.35));
for (const s of TL.segs) { ev(s.start - 0.08, 'whoosh', 0.25); if (s.who !== 'C' || s.i !== 6) s.words.forEach((w: any, i: number) => { if (i % 2 === 0) ev(w.s, 'blip', 0.18); }); }
{ const t0 = wordT(/INDICADOR/, 37); for (let k = 0; k < 9; k++) ev(t0 + k * 0.06, 'tick', 0.35); }
[0.85, STOP1 - 0.01, K.try2 + 0.5, K.try3 + 0.55].forEach(x => ev(x, 'whoosh', 0.2));

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const cv = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender('font')); const [ok, setOk] = useState(false);
  useEffect(() => { const f = new FontFace('PX', `url(${staticFile('px.woff2')})`); f.load().then(ff => { (document as any).fonts.add(ff); setOk(true); continueRender(h); }); }, []);
  useEffect(() => { if (ok && cv.current) frameDraw(cv.current.getContext('2d')!, t); }, [t, ok]);
  return <AbsoluteFill style={{backgroundColor: '#000'}}>
    <canvas ref={cv} width={1080} height={1920} style={{position: 'absolute', inset: 0}} />
    <Audio src={staticFile('voz.wav')} />
    <Audio src={staticFile('mus_tense.wav')} volume={(f) => { const tt = f / fps; return tt < K.win ? 0.12 * Math.min(1, tt / 0.3) * (tt >= CRASH && tt < K.talk ? 0.4 : 1) : 0; }} />
    <Sequence from={Math.round(K.win * fps)}><Audio src={staticFile('mus_happy.wav')} volume={(f) => { const tt = f / fps + K.win; return 0.13 * (tt > TOTAL - 1.2 ? Math.max(0, (TOTAL - tt) / 1.2) : 1); }} /></Sequence>
    {EV.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v ?? 0.5} /></Sequence>)}
  </AbsoluteFill>;
};
