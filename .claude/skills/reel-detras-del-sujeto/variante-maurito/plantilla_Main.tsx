import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Style: "palabra gigante detrás de la persona" (estilos-subtitulos/DETRAS_DEL_SUJETO.md)
// two levels: small white italic line + ONE giant "cristal" keyword, behind the person (per-frame matte)
export const TOTAL = 10.25;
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
type P = {a: number; top: string; key: string; k: number; bot?: string; b?: number; y: number; white?: boolean; neg?: boolean; pos?: boolean; low?: boolean; ic?: string[]; ict?: number};
const PH: P[] = [
  {a: 0.0, top: 'línea chica de ejemplo', key: 'palabra', k: 0.56, y: 1040},
  {a: 0.98, top: 'otra línea', key: 'clave', k: 1.52, bot: 'línea de abajo', b: 1.9, y: 1120},
  {a: 2.6, top: 'lo negativo va en', key: 'rojo', k: 3.67, y: 1040, neg: true},
  {a: 4.47, top: 'el momento clave', key: 'en blanco', k: 4.95, y: 1120, white: true},
];

const SMALL: React.CSSProperties = {fontFamily: 'Nimbus Sans', fontWeight: 400, fontStyle: 'italic', fontSize: 64, color: '#fff', letterSpacing: -1.2, textShadow: '0 2px 12px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'};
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
  return <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 28, opacity: 1 - x, filter: `blur(${x * 14}px)`}}>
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
const Phrase: React.FC<{p: P; t: number; front?: boolean; end: number}> = ({p, t, front, end}) => {
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const drift = -14 * io(lin(t, p.a, end + EXIT)); // slow float up while on screen
  const vis = (_f: boolean): React.CSSProperties => ({visibility: front ? 'hidden' : 'visible'});
  const size = Math.min(225, Math.round(720 / (p.key.length * 0.56)));
  const keyStyle: React.CSSProperties = p.white
    ? {fontFamily: 'Nimbus Sans', fontWeight: 700, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.35)'}
    : {fontFamily: 'Nimbus Sans', fontWeight: 700, fontStyle: 'italic', color: 'transparent'}; // color goes per letter
  return <div style={{position: 'absolute', left: 60, right: 60, top: p.y, opacity: 1 - x, filter: `blur(${x * 18}px)`, transform: `translateY(${drift - x * 70}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    {p.top && <div style={{...SMALL, fontSize: Math.min(64, Math.round(1750 / Math.max(1, p.top.length))), ...vis(false), alignSelf: 'flex-start', marginLeft: 40, marginBottom: -size * 0.22, position: 'relative', zIndex: 2, ...enter(t, p.a, 40, 0.45)}}>{p.top}</div>}
    {t >= p.k - 0.05 && <div style={{...vis(false), filter: ` ${p.white ? 'drop-shadow(0 0 26px rgba(255,255,255,0.3))' : p.neg ? 'drop-shadow(0 4px 14px rgba(40,5,5,0.3)) drop-shadow(0 0 34px rgba(255,70,55,0.45))' : p.pos ? 'drop-shadow(0 4px 14px rgba(5,35,15,0.3)) drop-shadow(0 0 34px rgba(50,210,120,0.45))' : 'drop-shadow(0 4px 14px rgba(5,20,45,0.3)) drop-shadow(0 0 34px rgba(55,150,240,0.45))'}`}}>
      <div style={{...keyStyle, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.055, whiteSpace: 'nowrap', padding: '0 0.08em'}}>{[...p.key].map((c, j, arr) => { const st = p.k - 0.04 + j * Math.min(0.035, 0.32 / arr.length); const q = out(lin(t, st, st + 0.3)); return <span key={j} style={{display: 'inline-block', whiteSpace: 'pre', color: p.white ? '#fff' : p.neg ? SOLID_NEG : p.pos ? SOLID_POS : SOLID, opacity: q, filter: `blur(${(1 - q) * 14}px)`, transform: `translateY(${(1 - q) * 26}px)`}}>{c}</span>; })}</div>
    </div>}
    {p.bot && p.b !== undefined && t >= p.b - 0.03 && <div style={{...SMALL, fontSize: Math.min(64, Math.round(1750 / Math.max(1, p.bot.length))), ...vis(true), alignSelf: 'flex-end', marginRight: 40, marginTop: -size * 0.02, position: 'relative', zIndex: 2, ...enter(t, p.b, 40, 0.45)}}>{p.bot}</div>}
  </div>;
};

type S = {t: number; f: string; v?: number};
const PK: Record<string, number> = {woosh: .53, deep_woosh: .82, riser: 2.31, sun_shine: .21, sun_shine_2: .18, finger_snap: .03, ui_animation: .05, hit_shattered: .07, flicker_text_animation: .13};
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
      {gray > 0.5 ? <Freeze frame={Math.floor(frame / 2) * 2}><OffthreadVideo src={staticFile('base.mp4')} muted /></Freeze> : <OffthreadVideo src={staticFile('base.mp4')} muted />}
    </AbsoluteFill>
    {gray > 0 && <AbsoluteFill style={{opacity: 0.32 * gray, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 2)} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
    </AbsoluteFill>}
    <AbsoluteFill>{live.map(i => <Icons key={'i' + i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 99} />)}</AbsoluteFill>
    {/* text sits between the background and the person */}
    <AbsoluteFill>{live.map(i => <Phrase key={i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 99} />)}</AbsoluteFill>
    {/* the line below the keyword goes in front, so the head never hides it */}
    <AbsoluteFill>{live.map(i => <Phrase key={'f' + i} p={PH[i]} t={t} front end={i + 1 < PH.length ? PH[i + 1].a : 99} />)}</AbsoluteFill>
    <Audio src={staticFile('voz.wav')} />
    {SFX.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`fx/${s.f}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}
  </AbsoluteFill>;
};
