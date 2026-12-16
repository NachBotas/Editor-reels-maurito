import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Style: "palabra gigante detrás de la persona" (estilos-subtitulos/DETRAS_DEL_SUJETO.md)
// two levels: small white italic line + ONE giant "cristal" keyword, behind the person (per-frame matte)
// ===== EDITAR POR VIDEO =====================================================
export const TOTAL = 10.25;   // duración del reel en segundos
const NFR = 302;              // cantidad de cuadros de base.mp4 (= cantidad de máscaras en public/matte)
const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const io = Easing.bezier(0.45, 0, 0.55, 1);   // soft curved zoom
const out = Easing.bezier(0.16, 1, 0.3, 1);    // text settle

// ZOOM SUAVE: un tramo por toma (después de cada corte arranca un tramo nuevo).
// [segundo, escala]. Curva ease-in-out. Rango normal 1.00 -> 1.05-1.10. Momento clave: arrancar en 1.13 y llegar a 1.17.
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

// FRASES (ver SKILL.md, paso 5). Una frase = línea chica arriba + UNA palabra gigante + (opcional) línea chica abajo.
// a = segundo en que arranca la frase (lo que dice la línea de arriba)
// k = segundo EXACTO en que se dice la palabra clave (sale de words.json)
// b = segundo en que se dice lo de la línea de abajo
// y = altura en px (250-420): que el pelo tape SOLO la parte de abajo de la palabra
// neg: true = palabra negativa (rojo) · white: true = énfasis en blanco (1 por video)
// low: true = frase abajo, sobre el pecho y ADELANTE de la persona (y ≈ 1130). Alternar arriba/abajo.
type P = {a: number; top: string; key: string; k: number; bot?: string; b?: number; y: number; white?: boolean; neg?: boolean; low?: boolean};
const PH: P[] = [
  {a: 0.0, top: 'si trabajás de', key: '9 a 5', k: 0.56, y: 250},
  {a: 0.98, top: 'y querés generar', key: 'mil dólares', k: 1.52, bot: 'más por mes', b: 1.9, y: 280},
  {a: 2.6, top: 'y no, no comprarte un', key: 'Lamborghini', k: 3.67, y: 320, neg: true},
  {a: 4.47, top: 'no hacerte', key: 'millonario', k: 4.95, y: 1130, neg: true, low: true},
  {a: 6.69, top: '', key: 'escuchá esto', k: 6.7, y: 390, white: true},
  {a: 8.9, top: '', key: 'simples', k: 8.9, bot: 'de lo que pensás', b: 9.28, y: 300},
];
// ===== FIN DE LO QUE SE EDITA (salvo SFX más abajo) ============================

const SMALL: React.CSSProperties = {fontFamily: 'Nimbus Sans', fontWeight: 400, fontStyle: 'italic', fontSize: 64, color: '#fff', letterSpacing: -1.5, textShadow: '0 2px 12px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'};
// 'cristal' fills: light top -> saturated -> deep, like glass. Blue = the idea, red = the negative
const CRISTAL = 'linear-gradient(180deg, #f2fbff 0%, #9fe3ff 28%, #3fb2f2 55%, #1767c9 82%, #3d8fe0 100%)';
const CRISTAL_NEG = 'linear-gradient(180deg, #fff0ee 0%, #ff9d93 28%, #f2483c 55%, #b5161b 82%, #d93a33 100%)';

// entrance: soft fade + blur, gentle rise (~0.5 s, long ease-out so it glides into place)
const enter = (t: number, at: number, rise: number, dur = 0.5): React.CSSProperties => {
  const p = out(lin(t, at - 0.06, at - 0.06 + dur));
  const o = Easing.inOut(Easing.sin)(lin(t, at - 0.06, at + 0.3));
  return {opacity: o, filter: `blur(${(1 - p) * 22}px)`, transform: `translateY(${(1 - p) * rise}px) scale(${1 + (1 - p) * 0.06})`, transformOrigin: '50% 60%'};
};
const EXIT = 0.25; // previous phrase fades + blurs out while the next one fades in
const Phrase: React.FC<{p: P; t: number; front?: boolean; end: number}> = ({p, t, front, end}) => {
  const x = Easing.in(Easing.sin)(lin(t, end - 0.02, end - 0.02 + EXIT));
  const drift = -14 * io(lin(t, p.a, end + EXIT)); // slow float up while on screen
  // low phrases sit on the chest IN FRONT of the person (all parts in the front layer); high ones go behind the head
  const vis = (isFront: boolean): React.CSSProperties => ({visibility: (p.low ? true : isFront) === !!front ? 'visible' : 'hidden'});
  // width estimate: caps/digits are wider than lowercase; keep the word inside ~880 px
  const em = [...p.key].reduce((w, c) => w + (/[A-ZÁÉÍÓÚÑ0-9$%«»]/.test(c) ? 0.7 : c === ' ' ? 0.3 : /[il.,!]/.test(c) ? 0.28 : 0.55), 0);
  const size = Math.min(300, Math.round(880 / em));
  const small = (txt: string) => Math.min(64, Math.round(900 / (txt.length * 0.46)));
  const keyStyle: React.CSSProperties = p.white
    ? {fontFamily: 'Nimbus Sans', fontWeight: 700, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.35)'}
    : {fontFamily: 'Nimbus Sans', fontWeight: 700, fontStyle: 'italic', backgroundImage: p.neg ? CRISTAL_NEG : CRISTAL, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
  return <div style={{position: 'absolute', left: 60, right: 60, top: p.y, opacity: 1 - x, filter: `blur(${x * 18}px)`, transform: `translateY(${drift - x * 70}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    {p.top && <div style={{...SMALL, fontSize: small(p.top), ...vis(false), alignSelf: 'flex-start', marginLeft: 40, marginBottom: -size * 0.22, position: 'relative', zIndex: 2, ...enter(t, p.a, 40, 0.45)}}>{p.top}</div>}
    {t >= p.k - 0.03 && <div style={{...enter(t, p.k, 90), ...vis(false), filter: `${enter(t, p.k, 90).filter} ${p.white ? 'drop-shadow(0 0 26px rgba(255,255,255,0.3))' : p.neg ? 'drop-shadow(0 4px 14px rgba(40,5,5,0.3)) drop-shadow(0 0 34px rgba(255,70,55,0.45))' : 'drop-shadow(0 4px 14px rgba(5,20,45,0.3)) drop-shadow(0 0 34px rgba(70,175,255,0.45))'}`}}>
      <div style={{...keyStyle, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.055, whiteSpace: 'nowrap', padding: '0 0.08em'}}>{p.key}</div>
    </div>}
    {p.bot && p.b !== undefined && t >= p.b - 0.03 && <div style={{...SMALL, fontSize: small(p.bot), ...vis(true), alignSelf: 'flex-end', marginRight: 40, marginTop: -size * 0.02, position: 'relative', zIndex: 2, ...enter(t, p.b, 40, 0.45)}}>{p.bot}</div>}
  </div>;
};

type S = {t: number; f: string; v?: number};
const PK: Record<string, number> = {woosh: .53, deep_woosh: .82, riser: 2.31};
const fx = (t: number, f: string, v = .2) => ({t: t - (PK[f] ?? 0), f, v});
// SONIDOS: el texto entra en SILENCIO. Solo: whoosh suave en cada corte (.12) y riser + deep_woosh en el momento clave.
// Archivos en public/fx/ (pack de Nacho). PK = segundo del golpe dentro de cada archivo, para que el golpe caiga en t.
const SFX: S[] = [
  fx(2.53, 'woosh', .12),
  fx(6.69, 'riser', .1), fx(6.69, 'deep_woosh', .18),
  fx(7.27, 'woosh', .12),
];

export const Main: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const z = zoomAt(t);
  let pi = 0; PH.forEach((p, i) => { if (t >= p.a - 0.08) pi = i; });
  const live = pi > 0 && t < PH[pi].a + EXIT ? [pi - 1, pi] : [pi];
  const mask = `url(${staticFile(`matte/${String(Math.min(NFR, frame + 1)).padStart(4, '0')}.png`)})`;
  const cam: React.CSSProperties = {transform: `scale(${z})`, transformOrigin: '540px 820px'};
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={cam}><OffthreadVideo src={staticFile('base.mp4')} muted /></AbsoluteFill>
    {/* text sits between the background and the person */}
    <AbsoluteFill style={cam}>{live.map(i => <Phrase key={i} p={PH[i]} t={t} end={i + 1 < PH.length ? PH[i + 1].a : 99} />)}</AbsoluteFill>
    <AbsoluteFill style={{...cam, WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
      <OffthreadVideo src={staticFile('base.mp4')} muted />
    </AbsoluteFill>
    {/* the line below the keyword goes in front, so the head never hides it */}
    <AbsoluteFill style={cam}>{live.map(i => <Phrase key={'f' + i} p={PH[i]} t={t} front end={i + 1 < PH.length ? PH[i + 1].a : 99} />)}</AbsoluteFill>
    <Audio src={staticFile('voz.wav')} />
    {SFX.map((s, i) => <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))}><Audio src={staticFile(`fx/${s.f}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}
  </AbsoluteFill>;
};
