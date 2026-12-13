import { rng } from './util.js';
// 16-bit pixel art: everything drawn on a 180x320 canvas, upscaled x4 with nearest neighbour.
const LW = 180, LH = 320;
const P = { k: '#1a1c2c', h: '#5d275d', s: '#f4b48c', b: '#41a6f6', p: '#29366f', w: '#f4f4f4', g: '#38b764', r: '#b13e53', y: '#ffcd75', o: '#ef7d57', n: '#333c57', d: '#566c86' };
const BODY = [
  '...kkkk...', '..khhhhk..', '.khhhhhhk.', '.khssssshk', '.kskssksk.', '.kssssssk.', '..ksrrsk..',
  '.kbbbbbbk.', 'kbbbwwbbbk', 'ksbbbbbbsk', 'ksbbbbbbsk', '.kbbbbbbk.', '.kppppppk.'];
const LEGS = [['.kppkkppk.', '.kpk..kpk.', '.kk....kk.'], ['..kppppk..', '..kpkkpk..', '..kk..kk..']];
const ARMSUP = ['ks......sk'].concat(Array(13).fill('kb......bk'));
const FONT = { '+': ['...', '.#.', '###', '.#.', '...'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '0': ['###', '#.#', '#.#', '#.#', '###'], '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  'L': ['#..', '#..', '#..', '#..', '###'], 'E': ['###', '#..', '##.', '#..', '###'], 'V': ['#.#', '#.#', '#.#', '#.#', '.#.'], 'U': ['#.#', '#.#', '#.#', '#.#', '###'], 'P': ['##.', '#.#', '##.', '#..', '#..'], ' ': ['...', '...', '...', '...', '...'], '!': ['.#.', '.#.', '.#.', '...', '.#.'] };
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
let low, l;
export function init() { low = document.createElement('canvas'); low.width = LW; low.height = LH; l = low.getContext('2d'); }
const px = (x, y, col, w = 1, h = 1) => { l.fillStyle = col; l.fillRect(Math.round(x), Math.round(y), w, h); };
function sprite(rows, x, y, sc = 2) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') px(x + i * sc, y + j * sc, P[ch], sc, sc); })); }
function text(str, x, y, col, sc = 2) { [...str].forEach((ch, n) => FONT[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') { px(x + n * 4 * sc + i * sc + 1, y + j * sc + 1, P.k, sc, sc); px(x + n * 4 * sc + i * sc, y + j * sc, col, sc, sc); } }))); }
export function render(ctx, t, W, H) {
  const f = Math.floor(t * 12); // animate on 12 fps steps like a sprite game
  const tq = f / 12;
  // dithered sunset sky
  const bands = [P.k, P.p, P.h, P.r, P.o, P.y];
  for (let y = 0; y < 240; y++) {
    const v = (y / 240) * (bands.length - 1);
    for (let x = 0; x < LW; x++) { const i = Math.floor(v + (BAYER[y % 4][x % 4] / 16 - .5) * .9); px(x, y, bands[Math.max(0, Math.min(bands.length - 1, i))]); }
  }
  const r = rng(7);
  for (let i = 0; i < 40; i++) { const x = r() * LW, y = r() * 90, tw = (f + i) % 9 < 7; if (tw) px(x, y, i % 5 ? P.w : P.y); }
  // skyline
  const sr = rng(3); let x = 0;
  while (x < LW) { const w = 10 + Math.floor(sr() * 16), h = 40 + Math.floor(sr() * 70); px(x, 240 - h, P.k, w, h);
    for (let wy = 240 - h + 4; wy < 236; wy += 6) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (sr() < .35 && ((f >> 2) + wx + wy) % 13) px(wx, wy, P.y, 2, 2);
    x += w + 1; }
  // ground
  px(0, 240, P.n, LW, 80); for (let gx = (-f * 2) % 16; gx < LW; gx += 16) { px(gx, 240, P.d, 8, 2); px(gx + 8, 252, P.d, 8, 2); }
  px(0, 240, P.g, LW, 3);
  // candle chart rising
  const n = Math.min(14, 3 + Math.floor(tq * 7)); const sc = rng(11); let pv = 190;
  for (let i = 0; i < n; i++) { const up = i % 4 !== 2; const o = pv, cl = pv + (up ? -6 - Math.floor(sc() * 8) : 4 + Math.floor(sc() * 4));
    const top = Math.min(o, cl), hgt = Math.abs(o - cl) + 1, cx = 16 + i * 11; px(cx + 2, top - 4, P.w, 1, hgt + 8); px(cx, top, up ? P.g : P.r, 5, hgt); pv = cl; }
  // hero
  const step = Math.floor(t * 6) % 2, cheer = tq > 1.2;
  const bob = cheer ? -Math.abs(Math.round(Math.sin(t * 14) * 4)) : step;
  sprite(BODY, 70, 210 + bob); sprite(cheer ? [] : LEGS[step], 70, 236 + bob);
  if (cheer) { sprite(ARMSUP, 70, 200 + bob); sprite(LEGS[0], 70, 236 + bob); }
  // spinning coin
  const cw = Math.max(1, Math.round(Math.abs(Math.cos(t * 9)) * 7)); const cy = 182 + Math.round(Math.sin(t * 5) * 3);
  px(80 - cw, cy - 7, P.o, cw * 2, 14); px(81 - cw, cy - 6, P.y, Math.max(1, cw * 2 - 2), 12); if (cw > 3) px(79, cy - 3, P.w, 2, 6);
  // HUD
  text('+100%', 8, 8, P.g, 3); if (f % 12 < 8) text('LEVEL UP!', 40, 286, P.y, 3);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, W, H);
}
