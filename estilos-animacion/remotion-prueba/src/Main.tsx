import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
// @ts-ignore
import {drawGuy, drawBlob} from './chars.js';
// @ts-ignore
import {prog, easeOut, easeBack, easeInOut} from './util.js';
import timing from './timing.json';

const ACC = '#e0643a', RED = '#FC1F1F', INK = '#1d1a17';
const P = timing.phrases as {text: string; s: number; e: number; key: string[]}[];
const W = 720, H = 1280; // drawing space, scaled x1.5 to 1080x1920

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function bg(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#f3e9df'; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, a] of [[140, 300, 260, .5], [600, 900, 300, .4], [200, 1150, 220, .35]]) { const g = ctx.createRadialGradient(x + Math.sin(t + x) * 20, y, 0, x, y, r); g.addColorStop(0, `rgba(255,170,130,${a * 0.5})`); g.addColorStop(1, 'rgba(255,170,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = 'rgba(120,90,70,0.13)'; for (let y = 20; y < H; y += 28) for (let x = 20; x < W; x += 28) ctx.fillRect(x, y, 2.5, 2.5);
}
function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save(); ctx.shadowColor = 'rgba(120,70,40,0.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fffaf5'; rr(ctx, x, y, w, h, 28); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 28); ctx.stroke();
}
function title(ctx: CanvasRenderingContext2D, a: string, b: string, p: number, y = 200) {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, p * 1.4); ctx.translate(0, (1 - easeOut(p)) * 40);
  ctx.textAlign = 'center'; ctx.font = '900 70px Inter'; ctx.letterSpacing = '-3px'; ctx.fillStyle = INK; ctx.fillText(a, W / 2, y);
  ctx.font = 'italic 400 72px "DejaVu Serif"'; ctx.letterSpacing = '-2px'; ctx.fillStyle = ACC; ctx.fillText(b, W / 2, y + 82); ctx.restore();
}
const blinkAt = (t: number, times: number[]) => times.reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / 0.07), 0);

function drawScene(ctx: CanvasRenderingContext2D, t: number) {
  const [p1, p2, p3] = P; bg(ctx, t);
  const sB = p2.s - 0.1, sC = p3.s - 0.1;
  // global camera punch on scene changes
  const punch = 1 + 0.06 * Math.max(0, 1 - Math.abs(t - sB) / 0.25) + (t > sC ? 0.04 * easeOut(prog(t, sC, sC + 0.4)) : 0);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(punch, punch); ctx.translate(-W / 2, -H / 2);
  // titles
  if (t < sB) title(ctx, 'La mayoría', 'pierde plata', prog(t, 0.15, 0.6));
  else if (t < sC) title(ctx, 'No es', 'el mercado', prog(t, sB, sB + 0.35));
  else title(ctx, 'Entran', 'sin un plan', prog(t, sC, sC + 0.35));
  // chart card (scene A/B): red line falling
  if (t < sC) {
    const cp = easeBack(prog(t, 0.4, 0.8)); const shake = t > sB && t < sB + 0.35 ? Math.sin(t * 90) * 8 * (1 - prog(t, sB, sB + 0.35)) : 0;
    ctx.save(); ctx.translate(470 + shake, 520); ctx.scale(cp, cp); ctx.rotate(0.04); card(ctx, -190, -150, 380, 300);
    ctx.font = '700 24px Inter'; ctx.fillStyle = '#8a7b70'; ctx.fillText('TU CUENTA', -160, -105);
    const lp = easeInOut(prog(t, 0.7, 2.6)); const pts: number[][] = []; for (let i = 0; i <= 30; i++) { const x = -160 + i * 10.6; const y = -60 + i * 5.2 + Math.sin(i * 1.7) * 14; pts.push([x, y]); }
    const k = Math.max(1, Math.floor(lp * 30)); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); pts.slice(0, k + 1).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    const e = pts[k]; ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(e[0], e[1], 9, 0, 7); ctx.fill();
    const v = Math.round(-63 * lp); ctx.font = '900 54px Inter'; ctx.letterSpacing = '-2px'; ctx.fillStyle = RED; ctx.fillText(`${v}%`, 20, -88); ctx.letterSpacing = '0px';
    // scene B: "MERCADO" label crossed
    if (t > sB) { const sp = easeBack(prog(t, sB + 0.1, sB + 0.4)); ctx.save(); ctx.translate(0, 170); ctx.scale(sp, sp); ctx.fillStyle = INK; rr(ctx, -120, -36, 240, 72, 36); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 32px Inter'; ctx.textAlign = 'center'; ctx.fillText('MERCADO', 0, 11);
      const sl = prog(t, sB + 0.45, sB + 0.7); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-130, 4); ctx.lineTo(-130 + 260 * sl, -4); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // plan checklist (scene C)
  if (t > sC) {
    const cp = easeBack(prog(t, sC + 0.05, sC + 0.4)); ctx.save(); ctx.translate(470, 560); ctx.scale(cp, cp); ctx.rotate(-0.03); card(ctx, -190, -170, 380, 340);
    ctx.font = '900 34px Inter'; ctx.fillStyle = INK; ctx.fillText('TU PLAN', -160, -115);
    ['Entrada', 'Stop loss', 'Objetivo'].forEach((s, i) => { const ip = easeBack(prog(t, sC + 0.35 + i * 0.22, sC + 0.6 + i * 0.22)); if (ip <= 0) return; ctx.save(); ctx.translate(-160, -50 + i * 80); ctx.scale(ip, ip);
      ctx.strokeStyle = '#c9b8aa'; ctx.lineWidth = 4; rr(ctx, 0, -26, 40, 40, 10); ctx.stroke(); ctx.fillStyle = '#b5a598'; ctx.font = '700 34px Inter'; ctx.fillText(s, 60, 6);
      ctx.fillStyle = RED; ctx.font = '900 34px Inter'; ctx.fillText('?', 270, 6); ctx.restore(); });
    ctx.restore();
  }
  // characters
  const gp = easeBack(prog(t, 0.0, 0.4)); const worried = t < sB ? 'flat' : t < sC ? 'o' : 'flat';
  drawGuy(ctx, 175, 1040, 0.72 * gp, {squash: 1 + Math.sin(t * 3) * 0.012, blink: blinkAt(t, [1.3, 4.6, 8.2]), mouth: worried, brow: t >= sB && t < sC ? 1 : 0.5, look: t < sC ? 0.7 : 0.5});
  const bp = easeBack(prog(t, sB - 0.05, sB + 0.3));
  if (bp > 0) { const hop = t > sC ? Math.max(0, Math.sin(prog(t, sC, sC + 0.5) * Math.PI)) * 90 : 0;
    drawBlob(ctx, 560, 1050 - hop, 1.0 * bp, {mood: t < sC ? 'angry' : 'wow', gloves: t < sC, armT: t, blink: blinkAt(t, [6.9]), squash: 1 + Math.sin(t * 5) * 0.025}); }
  ctx.restore();
  // flash on scene changes
  for (const s of [sB, sC]) { const f = 1 - Math.abs(t - s) / 0.08; if (f > 0) { ctx.fillStyle = `rgba(255,200,150,${f * 0.35})`; ctx.fillRect(0, 0, W, H); } }
}

const Captions: React.FC<{t: number}> = ({t}) => {
  // word-by-word inside each phrase, timed by character length, 1-3 words on screen
  let cur: {w: string; key: boolean; on: boolean}[] = [];
  for (const ph of P) {
    if (t < ph.s || t > ph.e + 0.25) continue; const words = ph.text.split(' '); const tot = words.reduce((a, w) => a + w.length + 1, 0); let acc = 0;
    const timed = (ph as any).words ? (ph as any).words.map((x: any) => ({w: x.w, s: x.s})) : words.map(w => { const s = ph.s + (acc / tot) * (ph.e - ph.s); acc += w.length + 1; return {w, s}; });
    let idx = timed.findIndex((x, i) => t >= x.s && (i === timed.length - 1 || t < timed[i + 1].s)); if (idx < 0) idx = 0;
    const start = Math.floor(idx / 3) * 3; cur = timed.slice(start, start + 3).map(x => ({w: x.w, key: ph.key.some(k => x.w.toLowerCase().includes(k)), on: t >= x.s}));
  }
  return <div style={{position: 'absolute', bottom: 190, width: '100%', textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 74, letterSpacing: '-0.03em'}}>
    {cur.map((c, i) => <span key={i} style={{color: c.key ? ACC : INK, opacity: c.on ? 1 : 0.28, margin: '0 0.13em'}}>{c.w}</span>)}
  </div>;
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps; const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.clearRect(0, 0, W, H); drawScene(ctx, t); }, [t]);
  return <AbsoluteFill>
    <canvas ref={ref} width={1080} height={1920} />
    <Captions t={t} />
    <Audio src={staticFile('voz.wav')} />
    {timing.sfx.map((s: {f: string; t: number; v: number}, i: number) => <Sequence key={i} from={Math.round(s.t * fps)}><Audio src={staticFile(s.f)} volume={s.v} /></Sequence>)}
  </AbsoluteFill>;
};
