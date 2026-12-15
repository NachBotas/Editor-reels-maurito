import React, {useEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
// @ts-ignore
import {buildScene} from './scene3d.js';
import TLj from './timeline.json';
const TL = TLj as any;
export const TOTAL: number = TL.total;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - x, 3);
let SCN: any = null;
const getScene = () => (SCN ||= buildScene(TL));

const K = getScene().K;
const segA = (i: number) => TL.segs.find((s: any) => s.who === 'A' && s.i === i);
const segC = (i: number) => TL.segs.find((s: any) => s.who === 'C' && s.i === i);
const wordT = (re: RegExp) => { for (const s of TL.segs) for (const w of s.words) if (re.test(w.w)) return w.s; return 0; };
const EV: {t: number; f: string; v?: number}[] = [
  {t: 0.25, f: 'click-mecanico', v: .55}, {t: K.try2 - 1.1, f: 'error-1', v: .35}, {t: K.try2 - 0.05, f: 'whoosh-corto-2', v: .5},
  {t: K.try2 + 0.2, f: 'click-mecanico', v: .55}, {t: K.try3 - 0.85, f: 'error-zumbido', v: .3}, {t: K.try3 - 0.05, f: 'whoosh-grave', v: .6},
  {t: K.try3 + 0.85, f: 'whoosh-largo-2', v: .45}, {t: K.try3 + 0.5, f: 'error-zumbido', v: .25},
  {t: K.talk - 0.2, f: 'pop-burbuja', v: .55}, {t: K.talk + 0.05, f: 'whoosh-corto-1', v: .4},
  {t: K.smart, f: 'tick-1', v: .35}, {t: K.ruido, f: 'teclado-rafaga-corta', v: .3}, {t: K.indicador + 0.05, f: 'swish-arriba', v: .45},
  {t: K.acum, f: 'pop-3', v: .4}, {t: K.manip, f: 'pop-4', v: .4}, {t: K.expan, f: 'pop-doble', v: .45},
  {t: K.win - 0.1, f: 'whoosh-grave', v: .55}, {t: K.win + 0.1, f: 'cha-ching', v: .35}, {t: K.win + 0.3, f: 'correcto-2', v: .35},
  {t: K.cta - 0.05, f: 'whoosh-medio-2', v: .45}, ...'INDICADOR'.split('').map((_, i) => ({t: wordT(/INDICADOR/) + 0.05 + i * 0.06, f: ['tecla-1', 'tecla-2'][i % 2], v: .25})),
];
// cuts get a soft whoosh
for (const s of TL.segs) if (s.start > K.talk && s.start < K.cta && !(s.start > K.explain && s.start < K.win)) EV.push({t: s.start - 0.06, f: 'whoosh-paso', v: .18});

const KEY = /trading|smart|ruido|indicador|acumulaci|manipulaci|expansi|prompt|fases|INDICADOR|pego/i;
function overlay(ctx: CanvasRenderingContext2D, t: number) {
  ctx.clearRect(0, 0, 1080, 1920);
  // letterbox grows with each attempt
  const bars = t < K.try2 ? 0 : t < K.try3 ? 70 : t < K.talk ? 190 : t < K.talk + 0.4 ? 190 * (1 - eo(prog(t, K.talk, K.talk + 0.4))) : 0;
  if (bars > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, bars); ctx.fillRect(0, 1920 - bars, 1080, bars); }
  // attempt tag
  const att = t < K.try2 ? 'Intento 1' : t < K.try3 ? 'Intento 2' : t < K.talk ? 'Intento 3' : '';
  if (att) { const a0 = t < K.try2 ? 0 : t < K.try3 ? K.try2 : K.try3; const p = eo(prog(t, a0, a0 + 0.3));
    ctx.save(); ctx.globalAlpha = p; ctx.font = '800 38px Inter'; const w = ctx.measureText(att).width + 50; const y = bars + 70; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(60, y - 44, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(att, 85, y); ctx.restore(); }
  // captions: current line, word by word (white, key words yellow)
  const seg = TL.segs.find((s: any) => t >= s.start - 0.05 && t <= s.end + 0.35);
  if (seg && t < K.cta - 0.1 || (seg && seg.who === 'A' && seg.i === 6)) {
    const ws = seg.words; let idx = ws.findIndex((w: any) => w.s > t) - 1; if (idx < -1) idx = ws.length - 1; if (idx === -2) idx = ws.length - 1; if (idx < 0) idx = 0;
    const chunks: number[][] = []; let cur: number[] = []; ws.forEach((w: any, i: number) => { cur.push(i); if (/[.?!…,:]$/.test(w.w) || cur.length === 4) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
    const ch = chunks.find(c => c.includes(idx)) || chunks[0]; const clean = (s: string) => s.replace(/[¿?…,.:!¡]/g, '').replace(/^\.+/, '');
    ctx.font = '900 70px Inter'; const widths = ch.map(i => ctx.measureText(clean(ws[i].w)).width); const tot = widths.reduce((a, b) => a + b, 0) + (ch.length - 1) * 22; const sc = Math.min(1, 960 / tot);
    let x = 540 - tot * sc / 2; const y = 1350;
    ch.forEach((i, j) => { const w = ws[i]; const on = t >= w.s - 0.02; const p = on ? eo(prog(t, w.s, w.s + 0.12)) : 0; ctx.save(); ctx.translate(x + widths[j] * sc / 2, y - p * 6); ctx.scale(sc * (0.92 + 0.08 * p), sc * (0.92 + 0.08 * p));
      ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5; ctx.globalAlpha = on ? 1 : 0.0;
      ctx.fillStyle = KEY.test(w.w) ? '#ffe600' : '#fff'; ctx.fillText(clean(w.w), 0, 0); ctx.restore(); x += (widths[j] + 22) * sc; });
  }
  // CTA
  if (t >= K.cta) {
    const p = eo(prog(t, K.cta, K.cta + 0.45)); const word = 'INDICADOR'; const t0 = wordT(/INDICADOR/) + 0.05; const k = Math.floor(clamp((t - t0) / 0.06, 0, word.length));
    ctx.save(); ctx.globalAlpha = p; ctx.translate(540, 1420 + (1 - p) * 60);
    ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.beginPath(); ctx.roundRect(-430, -150, 860, 300, 50); ctx.fill();
    ctx.fillStyle = '#1d1d1f'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.fillText('Comentá', 0, -55);
    ctx.fillStyle = '#e0643a'; ctx.beginPath(); ctx.roundRect(-340, -10, 680, 120, 60); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 70px Inter'; ctx.fillText('«' + word.slice(0, k) + (k < word.length && Math.floor(t * 4) % 2 ? '|' : '') + '»', 0, 75);
    ctx.restore();
    const q = eo(prog(t, K.cta + 1.2, K.cta + 1.7)); if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.font = 'italic 400 50px "DejaVu Serif"'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.fillText('y te lo mando ✦', 540, 1640); ctx.restore(); }
  }
}

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const host = useRef<HTMLDivElement>(null); const ov = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const sc = getScene(); const el = sc.renderer.domElement; if (host.current && el.parentElement !== host.current) { el.style.width = '1080px'; el.style.height = '1920px'; host.current.appendChild(el); }
    sc.update(t); const c = ov.current; if (c) overlay(c.getContext('2d')!, t); }, [t]);
  return <AbsoluteFill style={{backgroundColor: '#000'}}>
    <div ref={host} style={{position: 'absolute', inset: 0}} />
    <canvas ref={ov} width={1080} height={1920} style={{position: 'absolute', inset: 0}} />
    <Audio src={staticFile('voz.wav')} />
    <Audio src={staticFile('mus.wav')} volume={(f) => { const tt = f / fps; const night = tt >= K.try3 && tt < K.talk; return (night ? 0.06 : 0.14) * Math.min(1, tt / 0.5) * (tt > K.win ? 1.4 : 1) * (tt > TOTAL - 1.6 ? Math.max(0, 1 - (tt - (TOTAL - 1.6)) / 1.4) : 1); }} />
    {EV.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v ?? 0.5} /></Sequence>)}
  </AbsoluteFill>;
};
