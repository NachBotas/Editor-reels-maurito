import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Style: "palabra gigante detrás de la persona" (estilos-subtitulos/DETRAS_DEL_SUJETO.md)
// two levels: small white italic line + ONE giant "cristal" keyword, behind the person (per-frame matte)
export const TOTAL = 10.25;
const BASE_END = 10.25;
const NFR = 302; // frames in base.mp4 / matte
const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const io = Easing.bezier(0.45, 0, 0.55, 1);   // soft curved zoom
const out = Easing.bezier(0.16, 1, 0.3, 1);    // text settle

// soft zoom keyframes [t, scale]; each take is its own curve, cuts at 2.53 / 6.69 / 7.27
const ZK: [number, number][][] = [
  [[0, 1.0], [2.5, 1.05]],
  [[2.53, 1.03], [4.6, 1.09], [6.66, 1.10]],
  [[6.69, 1.13], [7.25, 1.17]],
  [[7.27, 1.0], [9.2, 1.06], [10.25, 1.07]],
];
function zoomAt(t: number) {
  let seg = ZK[0]; for (const s of ZK) if (t >= s[0][0]) seg = s;
  for (let i = 0; i < seg.length - 1; i++) { const [a, za] = seg[i], [b, zb] = seg[i + 1]; if (t <= b) return za + (zb - za) * io(lin(t, a, b)); }
  return seg[seg.length - 1][1];
}

// phrases: small line above, giant keyword at its spoken time, optional small line below (right-aligned)
type P = {a: number; top: string; key: string; k: number; bot?: string; b?: number; y: number; white?: boolean; neg?: boolean; pos?: boolean; low?: boolean; ic?: string[]; ict?: number; g?: G; img?: string[]};
// gráfico de vidrio arriba de la cabeza: línea que sube/baja con contador, o barras que crecen
type G = {type: 'line' | 'bars'; dir?: 'up' | 'down'; to?: number; from?: number; pre?: string; suf?: string; label?: string; vals?: number[]; labels?: string[]};
const PH: P[] = [
  {a: 0.0, top: 'línea chica de ejemplo', key: 'palabra', k: 0.56, y: 1040},
  {a: 0.98, top: 'otra línea', key: 'clave', k: 1.52, bot: 'línea de abajo', b: 1.9, y: 1120},
  {a: 2.6, top: 'lo negativo va en', key: 'rojo', k: 3.67, y: 1040, neg: true},
  {a: 4.47, top: 'el momento clave', key: 'en blanco', k: 4.95, y: 1120, white: true},
];

const SMALL: React.CSSProperties = {fontFamily: 'Nimbus Sans', fontWeight: 400, fontStyle: 'italic', fontSize: 72, color: '#fff', letterSpacing: -1.2, textShadow: '0 2px 12px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'};
// 'cristal' fills: light top -> saturated -> deep, like glass. Blue = the idea, red = the negative
const CRISTAL = 'linear-gradient(180deg, #f2fbff 0%, #9fe3ff 28%, #3fb2f2 55%, #1767c9 82%, #3d8fe0 100%)';
// solid colors (Nacho: no gradient), with a soft glow of the same color
const SOLID = '#2a8be6';
const SOLID_POS = '#2fd27a';
const SOLID_NEG = '#ff3b30';
const CRISTAL_NEG = 'linear-gradient(180deg, #fff0ee 0%, #ff9d93 28%, #f2483c 55%, #b5161b 82%, #d93a33 100%)';

// entrance: blurred, stretched up, transparent -> sharp, rising and settling (~0.2 s)
// entrance: soft fade + blur, gentle rise (~0.5 s, long ease-out so it glides into place)
const enter = (t: number, at: number, rise: number, dur = 0.5): React.CSSProperties => {
  const p = out(lin(t, at - 0.06, at - 0.06 + dur));
  const o = Easing.inOut(Easing.sin)(lin(t, at - 0.06, at + 0.3));
  return {opacity: o, filter: `blur(${(1 - p) * 22}px)`, transform: `translateY(${(1 - p) * rise}px) scale(${1 + (1 - p) * 0.06})`, transformOrigin: '50% 60%'};
};
const EXIT = 0.25; // previous phrase fades + blurs out while the next one fades in

// ===== ICONOS (Phosphor, MIT) — gen.py mete acá los SVG que usa el video =====
const ICONS: Record<string, string> = {};
// chips de vidrio arriba de la cabeza que acompañan la idea; entran con pop suave + blur y se van con la frase
const Icons: React.FC<{p: P; t: number; end: number}> = ({p, t, end}) => {
  if (!p.ic || !p.ic.length) return null;
  const at = p.ict ?? p.k;
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const col = p.white ? '255,255,255' : p.neg ? '255,70,55' : p.pos ? '50,210,120' : '55,150,240';
  const n = p.ic.length; const box = n > 2 ? 175 : n > 1 ? 200 : 230;
  return <div style={{position: 'absolute', left: 0, right: 0, top: ICTOP, display: 'flex', justifyContent: 'center', gap: 28, transform: `scale(${ICSC})`, transformOrigin: '50% 0%', opacity: 1 - x, filter: `blur(${x * 14}px)`}}>
    {p.ic.map((name, j) => {
      const st = at - 0.12 + j * 0.12; const q = lin(t, st, st + 0.45); const e = Easing.out(Easing.back(1.6))(q);
      return <div key={j} style={{width: box, height: box, borderRadius: box * 0.26, background: 'rgba(255,255,255,0.13)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
        border: '1.5px solid rgba(255,255,255,0.32)', boxShadow: `0 18px 48px rgba(0,0,0,0.28), 0 0 40px rgba(${col},0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - e) * 40}px) scale(${0.7 + 0.3 * e})`, filter: `blur(${(1 - Math.min(1, q * 1.4)) * 10}px)`}}>
        <svg viewBox="0 0 256 256" width={box * 0.56} height={box * 0.56} fill="#fff" style={{filter: `drop-shadow(0 0 14px rgba(${col},0.85))`}} dangerouslySetInnerHTML={{__html: ICONS[name] || ''}} />
      </div>;
    })}
  </div>;
};

// ===== CADENA DE ÍCONOS (flows): íconos que aparecen al ritmo de lo que dice, unidos por una línea que se dibuja =====
// Nacho: "que los recursos acompañen lo que uno dice... el ícono, una lineita y que se conecte". x: true = tachado en rojo (lo que NO).
const ICTOP = 250, ICSC = 1, GTOP = 165, GSC = 1, FLTOP = 200, FLSC = 1, PHL = 60, PHR = 60, IMGW = 470, IMGTOP = 170, IMGAL = 'center', IMGPR = 0;
type FN = {ic: string; t: number; label?: string; x?: boolean};
type FLw = {a: number; end: number; nodes: FN[]; link?: boolean; col?: string};
const FL: FLw[] = [];
const Flow: React.FC<{f: FLw; t: number}> = ({f, t}) => {
  if (t < f.a - 0.2 || t > f.end + EXIT) return null;
  const x = Easing.in(Easing.sin)(lin(t, f.end, f.end + EXIT));
  const n = f.nodes.length; const box = n > 3 ? 170 : 195; const gap = n > 3 ? 70 : 96;
  // la fila se mantiene centrada mientras van apareciendo los íconos (se corre suave hacia la izquierda con cada uno nuevo)
  const vis = f.nodes.reduce((v, nd) => v + io(lin(t, nd.t - 0.35, nd.t + 0.15)), 0);
  const W = n * box + (n - 1) * gap;
  const rgb = f.col === 'neg' ? '255,70,55' : f.col === 'pos' ? '50,210,120' : '55,150,240';
  const C = f.col === 'neg' ? SOLID_NEG : f.col === 'pos' ? SOLID_POS : SOLID;
  return <div style={{position: 'absolute', left: 0, right: 0, top: FLTOP, display: 'flex', justifyContent: 'center', transform: `scale(${FLSC})`, transformOrigin: '50% 0%', opacity: 1 - x, filter: `blur(${x * 14}px)`}}>
    <div style={{position: 'relative', width: W, height: box + 70, transform: `translateX(${(n - Math.max(1, vis)) * (box + gap) / 2}px)`}}>
      {f.link !== false && f.nodes.slice(1).map((nd, j) => {
        const p = out(lin(t, nd.t - 0.5, nd.t - 0.08)); const x0 = j * (box + gap) + box + 12, x1 = (j + 1) * (box + gap) - 12, L = x1 - x0;
        if (p <= 0) return null;
        return <svg key={'l' + j} style={{position: 'absolute', left: x0, top: box / 2 - 14, overflow: 'visible'}} width={L} height={28}>
          <line x1={0} y1={14} x2={L * p} y2={14} stroke={C} strokeWidth={6} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px rgba(${rgb},0.9))`}} />
          {p > 0.9 && <path d={`M${L - 13},3 L${L},14 L${L - 13},25`} fill="none" stroke={C} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={(p - 0.9) * 10} />}
        </svg>;
      })}
      {f.nodes.map((nd, j) => {
        const q = lin(t, nd.t - 0.12, nd.t + 0.33); const e = Easing.out(Easing.back(1.6))(q);
        const sx = out(lin(t, nd.t + 0.2, nd.t + 0.5)); const cr = nd.x ? '255,70,55' : rgb;
        return <div key={j} style={{position: 'absolute', left: j * (box + gap), top: 0, width: box, display: 'flex', flexDirection: 'column', alignItems: 'center',
          opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - e) * 40}px) scale(${0.7 + 0.3 * e})`, filter: `blur(${(1 - Math.min(1, q * 1.4)) * 10}px)`}}>
          <div style={{position: 'relative', width: box, height: box, borderRadius: box * 0.26, background: 'rgba(255,255,255,0.13)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
            border: '1.5px solid rgba(255,255,255,0.32)', boxShadow: `0 18px 48px rgba(0,0,0,0.28), 0 0 40px rgba(${cr},0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg viewBox="0 0 256 256" width={box * 0.56} height={box * 0.56} fill="#fff" style={{filter: `drop-shadow(0 0 14px rgba(${cr},0.85))`, opacity: nd.x ? 1 - 0.35 * sx : 1}} dangerouslySetInnerHTML={{__html: ICONS[nd.ic] || ''}} />
            {nd.x && sx > 0 && <svg style={{position: 'absolute', left: 0, top: 0}} width={box} height={box}><line x1={box * 0.2} y1={box * 0.2} x2={box * (0.2 + 0.6 * sx)} y2={box * (0.2 + 0.6 * sx)} stroke={SOLID_NEG} strokeWidth={11} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px rgba(255,70,55,0.9))'}} /></svg>}
          </div>
          {nd.label && <div style={{fontFamily: 'Nimbus Sans', fontWeight: 700, fontSize: 40, color: '#fff', marginTop: 14, letterSpacing: -0.6, whiteSpace: 'nowrap', textShadow: '0 2px 12px rgba(0,0,0,0.45)'}}>{nd.label}</div>}
        </div>;
      })}
    </div>
  </div>;
};

// ===== GRÁFICOS (contador + línea o barras), mismo vidrio que los íconos =====
const fmt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const UP = [0.08, 0.16, 0.12, 0.27, 0.23, 0.41, 0.37, 0.56, 0.52, 0.74, 0.95];
const DOWN = [0.9, 0.82, 0.86, 0.66, 0.71, 0.5, 0.55, 0.36, 0.4, 0.2, 0.08];
const Graph: React.FC<{p: P; t: number; end: number}> = ({p, t, end}) => {
  const g = p.g; if (!g) return null;
  const at = p.ict ?? p.k - 0.1;
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const qi = lin(t, at - 0.1, at + 0.35); const ei = Easing.out(Easing.back(1.4))(qi);
  const pr = Easing.bezier(0.33, 0, 0.2, 1)(lin(t, at, at + 1.15)); // dibujo + contador
  const neg = g.dir === 'down' || p.neg;
  const C = neg ? SOLID_NEG : p.pos || g.type === 'bars' || g.dir === 'up' ? SOLID_POS : SOLID;
  const rgb = neg ? '255,70,55' : C === SOLID_POS ? '50,210,120' : '55,150,240';
  const W = 560, H = 190;
  const num = g.to !== undefined ? (g.pre ?? '') + fmt((g.from ?? 0) + (g.to - (g.from ?? 0)) * pr) + (g.suf ?? '') : '';
  let chart: React.ReactNode = null;
  if (g.type === 'line') {
    const ys = neg ? DOWN : UP; const pts = ys.map((v, i) => [i / (ys.length - 1) * W, H - v * H * 0.92 - 6]);
    const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    const fi = pr * (ys.length - 1); const i0 = Math.min(ys.length - 2, Math.floor(fi)); const fr = fi - i0;
    const dot = [pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * fr, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * fr];
    chart = <svg width={W} height={H + 10} style={{overflow: 'visible'}}>
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C} stopOpacity="0.45" /><stop offset="1" stopColor={C} stopOpacity="0" /></linearGradient>
        <clipPath id="gc"><rect x="0" y="-20" width={dot[0]} height={H + 40} /></clipPath></defs>
      {[0.25, 0.5, 0.75].map(v => <line key={v} x1="0" x2={W} y1={H * v} y2={H * v} stroke="rgba(255,255,255,0.12)" strokeWidth="2" />)}
      <path d={d + ` L${W},${H} L0,${H} Z`} fill="url(#ga)" clipPath="url(#gc)" />
      <path d={d} fill="none" stroke={C} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pr} style={{filter: `drop-shadow(0 0 10px rgba(${rgb},0.8))`}} />
      <circle cx={dot[0]} cy={dot[1]} r={11} fill="#fff" style={{filter: `drop-shadow(0 0 12px rgba(${rgb},1))`}} />
    </svg>;
  } else {
    const vals = g.vals ?? [1]; const mx = Math.max(...vals); const bw = Math.min(110, (W - (vals.length - 1) * 22) / vals.length);
    chart = <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 22, height: H + 10}}>
      {vals.map((v, i) => { const q = Easing.out(Easing.cubic)(lin(t, at + i * 0.14, at + i * 0.14 + 0.5)); return <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
        <div style={{fontFamily: 'Nimbus Sans', fontWeight: 700, fontSize: 30, color: '#fff', opacity: q, letterSpacing: -0.5}}>{g.labels?.[i] ?? ''}</div>
        <div style={{width: bw, height: Math.max(6, (H - 50) * (v / mx) * q), borderRadius: 14, background: `linear-gradient(180deg, ${C}, rgba(${rgb},0.55))`, boxShadow: `0 0 26px rgba(${rgb},0.55)`}} />
      </div>; })}
    </div>;
  }
  return <div style={{position: 'absolute', left: 0, right: 0, top: GTOP, display: 'flex', justifyContent: 'center', transform: `scale(${GSC})`, transformOrigin: '50% 0%', opacity: (1 - x) * Math.min(1, qi * 1.6), filter: `blur(${x * 14 + (1 - Math.min(1, qi * 1.4)) * 10}px)`}}>
    <div style={{width: W + 70, padding: '26px 35px 24px', borderRadius: 46, background: 'rgba(255,255,255,0.13)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', border: '1.5px solid rgba(255,255,255,0.32)',
      boxShadow: `0 18px 48px rgba(0,0,0,0.28), 0 0 40px rgba(${rgb},0.22)`, transform: `translateY(${(1 - ei) * 40}px) scale(${0.8 + 0.2 * ei})`}}>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10}}>
        <div style={{...SMALL, fontSize: 40, opacity: 0.9}}>{g.label ?? ''}</div>
        {num && <div style={{fontFamily: 'Nimbus Sans', fontWeight: 700, fontSize: 64, color: C, letterSpacing: -2, textShadow: `0 0 24px rgba(${rgb},0.6)`}}>{num}</div>}
      </div>
      {chart}
    </div>
  </div>;
};

// ===== COMPROBANTES / CAPTURAS (assets de Nacho, con datos sensibles tapados) en public/comp/ =====
// entran uno detrás del otro como tarjetas apiladas, levemente giradas, con pop + desenfoque; la imagen de fondo se oscurece un poco
const ROT = [-3, 2.5, -2, 3, -2.5];
const OFF = [-55, 50, -40, 55, 0]; // corrimiento horizontal; se apilan hacia abajo
const Shots: React.FC<{p: P; t: number; end: number}> = ({p, t, end}) => {
  if (!p.img || !p.img.length) return null;
  const at = p.ict ?? p.k - 0.2;
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const dim = Math.min(1, lin(t, at - 0.2, at + 0.2)) * (1 - x);
  return <AbsoluteFill style={{opacity: 1 - x, filter: `blur(${x * 14}px)`}}>
    <AbsoluteFill style={{background: `rgba(0,0,0,${0.35 * dim})`}} />
    <div style={{position: 'absolute', left: 0, right: IMGPR, top: IMGTOP, display: 'flex', flexDirection: 'column', alignItems: IMGAL}}>
    {p.img.map((src, j) => {
      const st = at + j * 0.32; const q = lin(t, st, st + 0.45); const e = Easing.out(Easing.back(1.5))(q);
      const ox = OFF[j % OFF.length];
      return <div key={j} style={{width: IMGW, marginTop: j ? 6 : 0, opacity: Math.min(1, q * 1.8), position: 'relative', zIndex: j,
        transform: `translateX(${ox}px) translateY(${(1 - e) * 90}px) rotate(${ROT[j % ROT.length] * (0.6 + 0.4 * e)}deg) scale(${0.75 + 0.25 * e})`, filter: `blur(${(1 - Math.min(1, q * 1.5)) * 12}px)`}}>
        <img src={staticFile('comp/' + src)} style={{width: '100%', borderRadius: 24, boxShadow: '0 20px 50px rgba(0,0,0,0.45)', display: 'block'}} />
      </div>;
    })}
    </div>
  </AbsoluteFill>;
};
// línea chica: aparece palabra por palabra al ritmo en que la dice, cada palabra con fade + desenfoque,
// entrando desde abajo o desde arriba (alterna por frase) — pedido de Nacho: "que no aparezcan todas juntas y se queden quietas"
const words = (text: string, t: number, from: number, to: number, dir: number) => {
  const w = text.split(' '); const step = Math.min(0.24, Math.max(0.07, (to - from) / Math.max(1, w.length)));
  return w.map((x, i) => { const st = from + i * step; const q = out(lin(t, st, st + 0.4));
    return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: q, filter: `blur(${(1 - q) * 10}px)`, transform: `translateY(${(1 - q) * 24 * dir}px)`}}>{x + (i < w.length - 1 ? ' ' : '')}</span>; });
};
const Phrase: React.FC<{p: P; t: number; front?: boolean; end: number}> = ({p, t, front, end}) => {
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const drift = -14 * io(lin(t, p.a, end + EXIT)); // slow float up while on screen
  const vis = (_f: boolean): React.CSSProperties => ({visibility: front ? 'hidden' : 'visible'});
  const size = Math.min(245, Math.round(800 * (960 - PHL - PHR + 120) / 960 / (p.key.length * 0.56)));
  const keyStyle: React.CSSProperties = p.white
    ? {fontFamily: 'Nimbus Sans', fontWeight: 700, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.35)'}
    : {fontFamily: 'Nimbus Sans', fontWeight: 700, fontStyle: 'italic', color: 'transparent'}; // color goes per letter
  return <div style={{position: 'absolute', left: PHL, right: PHR, top: p.y, opacity: 1 - x, filter: `blur(${x * 18}px)`, transform: `translateY(${drift - x * 70}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    {p.top && <div style={{...SMALL, fontSize: Math.min(72, Math.round(1900 / Math.max(1, p.top.length))), ...vis(false), alignSelf: 'flex-start', marginLeft: 40, marginBottom: -size * 0.22, position: 'relative', zIndex: 2}}>{words(p.top, t, p.a - 0.05, p.k - 0.15, PH.indexOf(p) % 2 ? -1 : 1)}</div>}
    {t >= p.k - 0.05 && <div style={{...vis(false), filter: ` ${p.white ? 'drop-shadow(0 0 26px rgba(255,255,255,0.3))' : p.neg ? 'drop-shadow(0 4px 14px rgba(40,5,5,0.3)) drop-shadow(0 0 34px rgba(255,70,55,0.45))' : p.pos ? 'drop-shadow(0 4px 14px rgba(5,35,15,0.3)) drop-shadow(0 0 34px rgba(50,210,120,0.45))' : 'drop-shadow(0 4px 14px rgba(5,20,45,0.3)) drop-shadow(0 0 34px rgba(55,150,240,0.45))'}`}}>
      <div style={{...keyStyle, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.055, whiteSpace: 'nowrap', padding: '0 0.08em'}}>{[...p.key].map((c, j, arr) => { const st = p.k - 0.04 + j * Math.min(0.035, 0.32 / arr.length); const q = out(lin(t, st, st + 0.3)); return <span key={j} style={{display: 'inline-block', whiteSpace: 'pre', color: p.white ? '#fff' : p.neg ? SOLID_NEG : p.pos ? SOLID_POS : SOLID, opacity: q, filter: `blur(${(1 - q) * 14}px)`, transform: `translateY(${(1 - q) * 26}px)`}}>{c}</span>; })}</div>
    </div>}
    {p.bot && p.b !== undefined && t >= p.b - 0.03 && <div style={{...SMALL, fontSize: Math.min(72, Math.round(1900 / Math.max(1, p.bot.length))), ...vis(true), alignSelf: 'flex-end', marginRight: 40, marginTop: -size * 0.02, position: 'relative', zIndex: 2}}>{words(p.bot, t, p.b - 0.03, p.b - 0.03 + 0.24 * p.bot.split(' ').length, PH.indexOf(p) % 2 ? 1 : -1)}</div>}
  </div>;
};

type S = {t: number; f: string; v?: number};
const PK: Record<string, number> = {woosh: .49, deep_woosh: .85, riser: 2.31, sun_shine: .21, sun_shine_2: .18, finger_snap: .03, hit_shattered: .07, ui_riser: .02, outro_logo_instagram: .02};
const fx = (t: number, f: string, v = .2) => ({t: t - (PK[f] ?? 0), f, v});
// like the references: text enters silent; only the transitions get a sound
// "dopamínico pero sin pasarse": one sound per keyword landing + whoosh on cuts (~9 in 10 s)
const SFX: S[] = [
  fx(0.56, 'finger_snap', .14),
  fx(1.52, 'ui_animation', .12),
  fx(2.53, 'woosh', .12),
  fx(3.67, 'hit_shattered', .09),
  fx(4.95, 'flicker_text_animation', .12),
  fx(6.7, 'riser', .1), fx(6.7, 'deep_woosh', .18),
  fx(7.56, 'sun_shine', .1),
  fx(8.93, 'sun_shine_2', .12),
];

// B-roll: clips de Nacho a pantalla completa en algunas palabras clave (2-3 por video), con fundido + desenfoque y un empuje suave
type BRc = {t: number; d: number; src: string; o: number};
const BR: BRc[] = [];
// Variantes de gancho (trial reels): tarjetas que aparecen en los primeros segundos, independientes de las frases
const HOOK: any[] = [];
const BRoll: React.FC<{b: BRc; t: number}> = ({b, t}) => {
  const q = Math.min(lin(t, b.t, b.t + 0.2), 1 - lin(t, b.t + b.d - 0.2, b.t + b.d));
  if (q <= 0) return null;
  const s = 1.03 + 0.06 * lin(t, b.t, b.t + b.d);
  return <AbsoluteFill style={{opacity: q, filter: `blur(${(1 - q) * 10}px)`}}>
    <Sequence from={Math.round(b.t * 30)} layout="none">
      <OffthreadVideo src={staticFile('broll/' + b.src)} startFrom={Math.round(b.o * 30)} muted style={{width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${s})`}} />
    </Sequence>
  </AbsoluteFill>;
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const z = zoomAt(t);
  const BW: [number, number][] = [[3.6, 4.45], [4.9, 5.5], [6.66, 7.25], [8.88, 10.0]];
  const gray = Math.max(0, ...BW.map(([a, b]) => Math.min(lin(t, a - 0.05, a + 0.15), 1 - lin(t, b - 0.1, b + 0.2))));
  let pi = 0; PH.forEach((p, i) => { if (t >= p.a - 0.08) pi = i; });
  const live = pi > 0 && t < PH[pi].a + EXIT ? [pi - 1, pi] : [pi];
  const mask = `url(${staticFile(`matte/${String(Math.min(NFR, frame + 1)).padStart(4, '0')}.png`)})`;
  const cam: React.CSSProperties = {transform: `scale(${z})`, transformOrigin: '540px 600px'};
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* Maurito: in the B&W moments the image stutters at ~15 fps and gets film grain */}
    <AbsoluteFill style={{...cam, filter: `grayscale(${gray}) contrast(${1 + 0.1 * gray})`}}>
      {t >= BASE_END - 0.04 ? <Freeze frame={Math.floor(BASE_END * 30) - 2}><OffthreadVideo src={staticFile('base.mp4')} muted /></Freeze> : gray > 0.5 ? <Freeze frame={Math.floor(frame / 2) * 2}><OffthreadVideo src={staticFile('base.mp4')} muted /></Freeze> : <OffthreadVideo src={staticFile('base.mp4')} muted />}
    </AbsoluteFill>
    {gray > 0 && <AbsoluteFill style={{opacity: 0.32 * gray, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 2)} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
    </AbsoluteFill>}
    {BR.map((b, i) => <BRoll key={'b' + i} b={b} t={t} />)}
    {HOOK.map((h, i) => <React.Fragment key={'h' + i}><Shots p={h} t={t} end={h.end} /><Graph p={h} t={t} end={h.end} /><Icons p={h} t={t} end={h.end} /></React.Fragment>)}
    <AbsoluteFill>{live.map(i => <Shots key={'s' + i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 9999} />)}</AbsoluteFill>
    <AbsoluteFill>{live.map(i => <Graph key={'g' + i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 9999} />)}</AbsoluteFill>
    <AbsoluteFill>{live.map(i => <Icons key={'i' + i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 9999} />)}</AbsoluteFill>
    <AbsoluteFill>{FL.map((f, i) => <Flow key={'fl' + i} f={f} t={t} />)}</AbsoluteFill>
    {/* text sits between the background and the person */}
    <AbsoluteFill>{live.map(i => <Phrase key={i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 9999} />)}</AbsoluteFill>
    {/* the line below the keyword goes in front, so the head never hides it */}
    <AbsoluteFill>{live.map(i => <Phrase key={'f' + i} p={PH[i]} t={t} front end={i + 1 < PH.length ? PH[i + 1].a : 9999} />)}</AbsoluteFill>
    <Audio src={staticFile('voz.wav')} />
    {SFX.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`fx/${s.f}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}
  </AbsoluteFill>;
};
