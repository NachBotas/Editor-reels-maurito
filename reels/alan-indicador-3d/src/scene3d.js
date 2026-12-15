// Low-poly "toy" 3D scene: Alan (blocks), Claude buddy (voxels), desk, monitor with a live chart.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eb = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function buildScene(TL) {
  const W = (who, i) => TL.segs.find(s => s.who === who && s.i === i);
  const word = (re, from = 0) => { for (const s of TL.segs) for (const w of s.words) if (w.s >= from && re.test(w.w)) return w.s; throw new Error('word ' + re); };
  const K = {
    try2: W('A', 0).end + 0.08, try3: W('A', 1).end + 0.08, talk: W('A', 2).end + 0.35, explain: W('C', 2).start - 0.05,
    ruido: word(/ruido/), indicador: word(/indicador/i), acum: word(/acumulaci/), manip: word(/manipulaci/), expan: word(/expansi/),
    win: W('C', 4).end + 0.05, winTalk: W('A', 5).start - 0.15, cta: W('C', 6).start - 0.1, smart: W('A', 4).start,
  };
  const segAt = (t) => TL.segs.find(s => t >= s.start - 0.02 && t <= s.end + 0.02);

  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const S = new THREE.Scene();
  const mats = {}; const mat = (c, r = 0.85) => (mats[c + r] ||= new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: 0}));
  const geos = {}; const rbg = (w, h, d, r) => { const k = [w, h, d, r].join(); return (geos[k] ||= new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2))); };
  function rb(w, h, d, c, x, y, z, r = 0.08, par = S) { const m = new THREE.Mesh(rbg(w, h, d, r), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
  function cyl(rt, rbt, h, c, x, y, z, par = S) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rbt, h, 24), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
  function sph(r, c, x, y, z, par = S) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat(c)); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; }

  // ---------- room (purple, cozy)
  const caps = (r, l, c, x, y, z, par = S, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), mat(c, 0.7)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const ell = (r, c, x, y, z, sx, sy, sz, par = S, rough = 0.7) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(c, rough)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  rb(26, 0.2, 20, '#b98c63', 0, -0.1, 2, 0.02);
  // round rug
  [['#f2c14e', 5.2], ['#e9744a', 4.3], ['#7fc8b0', 3.4], ['#f6efe2', 2.5]].forEach(([c, r], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 64), mat(c, 0.95)); m.position.set(-0.5, 0.02 + i * 0.01, 2.5); m.receiveShadow = true; S.add(m); });
  rb(26, 15, 0.3, '#7b6bb8', 0, 7, -4, 0.02); rb(26, 1.6, 0.36, '#6a5aa6', 0, 0.8, -3.95, 0.04);
  rb(0.3, 15, 20, '#6f60ad', -8.5, 7, 2, 0.02);
  // window with curtains
  rb(3.8, 3.2, 0.14, '#f6f2ea', 3.6, 7.0, -3.82, 0.08);
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8), new THREE.MeshBasicMaterial({color: '#bfe3f2'})); outside.position.set(3.6, 7.0, -3.73); S.add(outside);
  rb(0.1, 2.8, 0.14, '#f6f2ea', 3.6, 7.0, -3.68, 0.03); rb(3.4, 0.1, 0.14, '#f6f2ea', 3.6, 7.0, -3.68, 0.03);
  for (const cxp of [1.25, 5.95]) for (let k = 0; k < 4; k++) caps(0.22, 4.2, k % 2 ? '#d94a2b' : '#e0532f', cxp - 0.33 + k * 0.22, 6.6, -3.45, S, 1, 1, 0.8);
  cyl(0.06, 0.06, 6.0, '#8a5a35', 3.6, 9.0, -3.45).rotation.z = Math.PI / 2;
  const rain = new THREE.Group(); S.add(rain); const rr = rng(3);
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.35, 0.01), new THREE.MeshBasicMaterial({color: '#9fb6e0', transparent: true, opacity: 0.7})); m.userData = {x: 2.0 + rr() * 3.2, o: rr() * 3, sp: 5 + rr() * 3}; rain.add(m); }
  // bookshelf
  rb(3.8, 0.14, 0.8, '#c98a4b', -3.6, 6.4, -3.5, 0.04); rb(3.8, 0.14, 0.8, '#c98a4b', -3.6, 8.0, -3.5, 0.04);
  const bc = ['#f2c14e', '#e9744a', '#7fc8b0', '#f6efe2', '#4f78c4', '#e0532f']; const br = rng(21); let bx = -5.3;
  while (bx < -2.0) { const w = 0.18 + br() * 0.14, h = 0.8 + br() * 0.5; rb(w, h, 0.6, bc[Math.floor(br() * 6)], bx + w / 2, 6.47 + h / 2, -3.5, 0.03); bx += w + 0.03; }
  ell(0.32, '#5aa64a', -4.6, 8.4, -3.5, 1, 0.9, 1); cyl(0.24, 0.18, 0.45, '#e0643a', -4.6, 8.3, -3.5); cyl(0.18, 0.15, 0.4, '#f6efe2', -2.6, 8.27, -3.5);
  // desk + mint cabinet
  rb(7.6, 0.3, 3.3, '#d39a5e', 0, 2.6, -1.2, 0.1);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.005, 0.02), mat('#c2894f')); m.position.set(0, 2.756, -2.7 + i * 0.36); S.add(m); }
  rb(2.4, 2.3, 3.0, '#7fc8b0', 2.5, 1.2, -1.25, 0.12); rb(2.2, 0.06, 0.06, '#6ab39b', 2.5, 1.4, 0.27, 0.02); cyl(0.07, 0.07, 0.1, '#f2c14e', 2.5, 1.85, 0.3).rotation.x = Math.PI / 2;
  rb(0.3, 2.45, 0.3, '#b9824a', -3.5, 1.22, -0.1, 0.1); rb(0.3, 2.45, 0.3, '#b9824a', -3.5, 1.22, -2.4, 0.1);
  // monitor (soft rounded)
  const mon = new THREE.Group(); S.add(mon); mon.position.set(1.3, 4.15, -2.1); mon.rotation.y = -0.25;
  rb(3.8, 2.4, 0.22, '#2b2b33', 0, 0, 0, 0.18, mon); rb(0.36, 0.9, 0.36, '#3a3a44', 0, -1.4, 0, 0.12, mon); rb(1.3, 0.12, 0.8, '#3a3a44', 0, -1.82, 0.1, 0.06, mon);
  const cv = document.createElement('canvas'); cv.width = 1690; cv.height = 1023; const cx = cv.getContext('2d'); cx.scale(1690 / 1024, 1023 / 620);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 2.07), new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); scr.position.z = 0.115; mon.add(scr);
  rb(2.2, 0.12, 0.75, '#3a3a44', 0.9, 2.81, -0.5, 0.06); 
  const mug = cyl(0.24, 0.22, 0.46, '#f6efe2', -1.9, 2.98, -1.1); const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 20), mat('#f6efe2')); handle.position.set(-1.64, 2.98, -1.1); S.add(handle);
  // plant on desk
  cyl(0.28, 0.2, 0.5, '#e0643a', 3.25, 3.0, -1.9);
  for (let k = 0; k < 6; k++) { const l = ell(0.13, k % 2 ? '#4f9a45' : '#5fb354', 3.25, 3.6, -1.9, 1, 4.2, 0.5); l.rotation.set(0.25 * Math.cos(k), k * 1.05, 0.35 * Math.sin(k * 1.3)); l.position.y = 3.55; }
  // ---------- Alan (soft clay)
  const SK = '#eab48c', SKD = '#d99f78', HAIR = '#2b1d16', POLO = '#232329';
  const A = new THREE.Group(); S.add(A); A.position.set(-1.9, 0, 0.9); A.rotation.y = 0.55;
  ell(0.95, POLO, 0, 3.35, 0, 0.95, 1.1, 0.72, A); // torso
  ell(0.35, '#33333b', 0, 4.18, 0.38, 1.1, 0.35, 0.6, A); // collar
  ell(0.06, '#55555e', 0, 3.95, 0.66, 1, 1, 0.5, A);
  caps(0.55, 0.5, '#3d5f99', 0, 2.05, 0.1, A, 1.25, 1, 1);
  caps(0.3, 1.1, '#3d5f99', -0.38, 1.75, 0.85, A).rotation.x = Math.PI / 2; caps(0.3, 1.1, '#3d5f99', 0.38, 1.75, 0.85, A).rotation.x = Math.PI / 2;
  ell(0.28, '#f6f2ea', -0.38, 0.35, 1.6, 1.1, 0.6, 1.5, A); ell(0.28, '#f6f2ea', 0.38, 0.35, 1.6, 1.1, 0.6, 1.5, A);
  caps(0.2, 1.1, '#3d5f99', -0.38, 1.0, 1.45, A); caps(0.2, 1.1, '#3d5f99', 0.38, 1.0, 1.45, A);
  ell(0.28, SK, 0, 4.4, 0, 1, 0.8, 1, A); // neck
  const H = new THREE.Group(); A.add(H); H.position.set(0, 5.3, 0);
  ell(0.92, SK, 0, 0, 0, 1, 1.08, 0.95, H);
  ell(0.2, SK, -0.9, -0.05, 0, 0.6, 1, 0.7, H); ell(0.2, SK, 0.9, -0.05, 0, 0.6, 1, 0.7, H);
  // hair: cap + small quiff, buzzed sides
  ell(0.95, HAIR, 0, 0.32, -0.08, 1.0, 0.72, 0.98, H, 0.9);
  ell(0.36, HAIR, 0.1, 0.86, 0.38, 1.4, 0.75, 1.0, H, 0.9); ell(0.3, HAIR, -0.3, 0.8, 0.3, 1.3, 0.7, 1, H, 0.9); ell(0.28, HAIR, 0.42, 0.76, 0.2, 1.2, 0.7, 1, H, 0.9);
  // face
  const eyeL = ell(0.11, '#141414', -0.32, 0.05, 0.82, 1, 1.25, 0.6, H, 0.2), eyeR = ell(0.11, '#141414', 0.32, 0.05, 0.82, 1, 1.25, 0.6, H, 0.2);
  ell(0.035, '#ffffff', -0.28, 0.11, 0.88, 1, 1, 0.5, H, 0.1); ell(0.035, '#ffffff', 0.36, 0.11, 0.88, 1, 1, 0.5, H, 0.1);
  const brL = caps(0.055, 0.26, HAIR, -0.32, 0.33, 0.8, H); brL.rotation.z = Math.PI / 2; const brR = caps(0.055, 0.26, HAIR, 0.32, 0.33, 0.8, H); brR.rotation.z = Math.PI / 2;
  ell(0.13, SKD, 0, -0.17, 0.9, 1.1, 0.85, 0.8, H);
  ell(0.07, HAIR, -0.15, -0.36, 0.84, 2.6, 0.7, 0.8, H, 0.9); ell(0.07, HAIR, 0.15, -0.36, 0.84, 2.6, 0.7, 0.8, H, 0.9); // moustache
  ell(0.2, HAIR, 0, -0.74, 0.62, 1.25, 0.8, 0.8, H, 0.9); // goatee
  ell(0.08, HAIR, -0.33, -0.6, 0.66, 0.8, 1.8, 0.7, H, 0.9); ell(0.08, HAIR, 0.33, -0.6, 0.66, 0.8, 1.8, 0.7, H, 0.9);
  const mouthA = ell(0.12, '#6a2620', 0, -0.5, 0.84, 1.4, 0.55, 0.5, H, 0.4);
  function armA(side) { const g = new THREE.Group(); A.add(g); g.position.set(side * 0.92, 4.0, 0); ell(0.34, POLO, 0, -0.25, 0, 1, 1.15, 1, g); caps(0.22, 0.85, SK, 0, -0.95, 0, g);
    if (side > 0) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.07, 10, 24), mat('#202024', 0.5)); w.rotation.x = Math.PI / 2; w.position.y = -1.22; w.castShadow = true; g.add(w); }
    ell(0.3, SK, 0, -1.6, 0, 1, 1.05, 0.95, g); return g; }
  const armL = armA(-1), armR = armA(1);
  // chair (soft)
  const CH = new THREE.Group(); S.add(CH); CH.position.set(-1.9, 0, 0.9); CH.rotation.y = 0.55;
  rb(2.0, 0.38, 1.9, '#e0532f', 0, 1.3, 0.05, 0.18, CH); // seat
  const back = rb(1.9, 1.7, 0.34, '#e0532f', 0, 2.55, -0.92, 0.18, CH); back.rotation.x = -0.12; // backrest behind his back
  rb(0.5, 0.9, 0.2, '#3a3a44', 0, 1.65, -0.85, 0.06, CH); // back support
  cyl(0.11, 0.11, 1.0, '#3a3a44', 0, 0.62, 0.05, CH);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const leg = rb(0.85, 0.12, 0.16, '#3a3a44', Math.cos(a) * 0.42, 0.16, 0.05 + Math.sin(a) * 0.42, 0.05, CH); leg.rotation.y = -a; sph(0.09, '#202024', Math.cos(a) * 0.82, 0.09, 0.05 + Math.sin(a) * 0.82, CH); }
  // ---------- Claude buddy (voxels with brows, arms, legs)
  const C = new THREE.Group(); S.add(C); C.rotation.y = -0.35;
  const vox = 0.05, vg = new RoundedBoxGeometry(vox * 0.98, vox * 0.98, vox * 0.98, 2, 0.007);
  const body = new THREE.Group(); C.add(body);
  const NX = 24, NY = 15, NZ = 12, Y0 = 0.32;
  const inside = (x, y, z) => { if (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ) return false; const nx = (x - (NX - 1) / 2) / (NX / 2), ny = (y - (NY - 1) / 2) / (NY / 2), nz = (z - (NZ - 1) / 2) / (NZ / 2); return Math.pow(Math.abs(nx), 3.2) + Math.pow(Math.abs(ny), 3.2) <= 1 && Math.pow(Math.abs(nx), 6) + Math.pow(Math.abs(nz), 6) <= 1; };
  const cells = []; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) if (inside(x, y, z) && [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([i, j, k]) => !inside(x + i, y + j, z + k))) cells.push([x, y, z]);
  const im = new THREE.InstancedMesh(vg, new THREE.MeshStandardMaterial({roughness: 0.55}), cells.length); im.castShadow = true; im.receiveShadow = true;
  const dm = new THREE.Object3D(); const vr = rng(4); const vcol = new THREE.Color();
  const VX = x => (x - (NX - 1) / 2) * vox, VY = y => y * vox + Y0, VZ = z => (z - (NZ - 1) / 2) * vox;
  cells.forEach(([x, y, z], i) => { dm.position.set(VX(x), VY(y), VZ(z)); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); const v = vr(); vcol.set(v < 0.12 ? '#e05a26' : v < 0.22 ? '#f0763c' : '#ea6a30'); im.setColorAt(i, vcol); });
  body.add(im);
  let FZ = 0; cells.forEach(c => FZ = Math.max(FZ, VZ(c[2]))); FZ += vox / 2 + 0.006;
  const blk = mat('#141414', 0.35); const fbox = (w, h, x, y, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), blk); m.position.set(x, y, 0); par.add(m); return m; };
  const eyes = new THREE.Group(); body.add(eyes); eyes.position.set(0, VY(8.6), FZ); fbox(2 * vox, 4 * vox, -4 * vox, 0, eyes); fbox(2 * vox, 4 * vox, 4 * vox, 0, eyes);
  const brows = new THREE.Group(); body.add(brows); brows.position.set(0, VY(11.6), FZ); fbox(4.2 * vox, 1.1 * vox, -4.3 * vox, 0, brows).rotation.z = -0.38; fbox(4.2 * vox, 1.1 * vox, 4.3 * vox, 0, brows).rotation.z = 0.38;
  const mouthC = new THREE.Group(); body.add(mouthC); mouthC.position.set(0, VY(4.6), FZ); fbox(3.2 * vox, 0.9 * vox, 0, 0, mouthC);
  const omat = mat('#ea6a30', 0.55);
  const feet = []; for (const fx of [-7.5, -2.5, 2.5, 7.5]) { const f = new THREE.Group(); C.add(f); for (let k = 0; k < 3; k++) for (const dx of [0, 1]) for (const dz of [-1, 0, 1]) { const m = new THREE.Mesh(vg, omat); m.position.set((fx + dx - 0.5) * vox, Y0 - (k + 1) * vox + vox * 0.5, dz * vox); m.castShadow = true; f.add(m); } feet.push(f); }
  const handsC = []; for (const hx of [-1, 1]) { const h = new THREE.Group(); body.add(h); h.position.set(hx * (NX / 2) * vox, VY(5.5), 0); h.rotation.z = -hx * 0.45; for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) for (const dz of [-1, 0, 1]) { const m = new THREE.Mesh(vg, omat); m.position.set(hx * (k + 0.5) * vox, (j - 0.5) * vox, dz * vox); m.castShadow = true; h.add(m); } handsC.push(h); }
  // confetti cubes
  const conf = new THREE.Group(); S.add(conf); const cr = rng(11); const ccol = ['#ffe600', '#2ee67a', '#e0643a', '#ffffff'];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.04), new THREE.MeshBasicMaterial({color: ccol[i % 4]})); m.userData = {x: -4 + cr() * 8, z: -2 + cr() * 4, d: cr() * 0.6, sp: 2 + cr() * 2, r: cr() * 6}; conf.add(m); }
  // ---------- lights
  const hemi = new THREE.HemisphereLight('#fff0e6', '#8a6fb0', 1.5); S.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe2c2', 2.6); sun.position.set(-4, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10}); S.add(sun);
  const glow = new THREE.PointLight('#ff4040', 14, 7); glow.position.set(1.1, 4.1, -1.1); S.add(glow);
  const lamp = new THREE.PointLight('#ffb35c', 0, 9); lamp.position.set(-3.5, 6.5, 1); S.add(lamp);
  const rim = new THREE.DirectionalLight('#c9b8ff', 0.9); rim.position.set(6, 7, -6); S.add(rim);
  const cam = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 100);
  const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(1080, 1920);
  composer.addPass(new RenderPass(S, cam)); const bokeh = new BokehPass(S, cam, {focus: 10, aperture: 0.0022, maxblur: 0.009}); composer.addPass(bokeh); composer.addPass(new OutputPass());

  // ---------- chart on the monitor
  const R1 = rng(5);
  const down = []; { let p = 70; for (let i = 0; i < 26; i++) { const o = p; p -= 1.2 + R1() * 2.6 - (i % 5 == 0 ? 3 : 0); down.push([o, p]); } }
  const up = []; { let p = 18; for (let i = 0; i < 26; i++) { const o = p; p += 1.4 + R1() * 2.4 - (i % 6 == 0 ? 2.5 : 0); up.push([o, p]); } }
  const zone = []; { let p = 40; for (let i = 0; i < 26; i++) { const o = p; if (i < 9) p = 40 + Math.sin(i * 1.7) * 3; else if (i < 12) p = [31, 27, 36][i - 9]; else p += 2.2 + R1() * 2; zone.push([o, p]); } }
  function drawChart(t) {
    const ph = t < K.try2 ? 1 : t < K.try3 ? 2 : t < K.talk ? 3 : t < K.indicador + 0.3 ? 4 : t < K.win ? 5 : 6;
    const W = 1024, PH = 620, PL = 44, PR = 880, PT = 58, PB = 500;
    // background
    const bg = ph >= 6 ? ['#0d1f17', '#08140f'] : ph === 5 ? ['#121821', '#0b0f15'] : ph === 3 ? ['#24100f', '#140808'] : ['#151a22', '#0d1016'];
    const g0 = cx.createLinearGradient(0, 0, 0, PH); g0.addColorStop(0, bg[0]); g0.addColorStop(1, bg[1]); cx.fillStyle = g0; cx.fillRect(0, 0, W, PH);
    // top bar
    cx.fillStyle = 'rgba(255,255,255,0.05)'; cx.fillRect(0, 0, W, 44); cx.fillStyle = 'rgba(255,255,255,0.08)'; cx.fillRect(0, 44, W, 1.5);
    cx.fillStyle = '#f7931a'; cx.beginPath(); cx.arc(24, 22, 11, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 13px Inter'; cx.textAlign = 'center'; cx.fillText('₿', 24, 27); cx.textAlign = 'left';
    cx.fillStyle = '#fff'; cx.font = '800 19px Inter'; cx.fillText('BTC / USDT', 44, 29);
    cx.font = '700 14px Inter'; ['1m', '5m', '15m', '1H', '4H'].forEach((tf, i) => { const x = 170 + i * 42; if (tf === '15m') { cx.fillStyle = 'rgba(255,255,255,0.14)'; cx.beginPath(); cx.roundRect(x - 6, 12, 38, 22, 6); cx.fill(); } cx.fillStyle = tf === '15m' ? '#fff' : 'rgba(255,255,255,0.45)'; cx.fillText(tf, x, 28); });
    const Y = (v) => PB - v * 5.5; const X = (i) => PL + 18 + i * 31.5;
    const price = (v) => (64200 + v * 41).toLocaleString('en-US', {maximumFractionDigits: 0});
    // grid
    cx.strokeStyle = 'rgba(255,255,255,0.055)'; cx.lineWidth = 1;
    for (let v = 0; v <= 80; v += 10) { cx.beginPath(); cx.moveTo(PL, Y(v)); cx.lineTo(PR, Y(v)); cx.stroke(); }
    for (let i = 0; i <= 26; i += 4) { cx.beginPath(); cx.moveTo(X(i), PT); cx.lineTo(X(i), 560); cx.stroke(); }
    // left tool rail
    cx.fillStyle = 'rgba(255,255,255,0.04)'; cx.fillRect(0, 45, 30, PH); for (let k = 0; k < 6; k++) { cx.strokeStyle = 'rgba(255,255,255,0.3)'; cx.lineWidth = 1.6; cx.strokeRect(9, 66 + k * 38, 12, 12); }
    // right axis
    cx.fillStyle = 'rgba(255,255,255,0.03)'; cx.fillRect(PR, 45, W - PR, PH); cx.fillStyle = 'rgba(255,255,255,0.42)'; cx.font = '600 13px Inter';
    for (let v = 0; v <= 80; v += 10) cx.fillText(price(v), PR + 12, Y(v) + 5);
    // bottom time axis
    ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'].forEach((h, k) => cx.fillText(h, X(k * 4) - 16, 588));
    let data = down, N = 26, colorAll = null;
    if (ph === 1) N = Math.round(4 + 18 * eo(prog(t, 0.4, K.try2 - 0.6)));
    if (ph === 2) { data = up; N = Math.round(6 + 20 * eio(prog(t, K.try2 + 0.2, K.try3 - 0.4))); }
    if (ph === 3) { N = 26; colorAll = '#ff4b4b'; }
    if (ph === 5) { data = zone; N = Math.round(9 + 17 * eo(prog(t, K.acum - 0.2, K.expan + 1.4))); }
    if (ph === 6) { data = up; N = Math.round(8 + 18 * eo(prog(t, K.win, K.win + 1.6))); colorAll = '#2ee67a'; }
    N = Math.min(N, data.length);
    // zones
    if (ph === 5) {
      const zb = (a, i0, i1, v0, v1, col, lab) => { const p = eo(prog(t, a, a + 0.5)); if (p <= 0) return; const x = X(i0) - 14, w = (X(i1) - X(i0) + 28) * p;
        cx.globalAlpha = 0.16 * p; cx.fillStyle = col; cx.fillRect(x, Y(v1), w, Y(v0) - Y(v1)); cx.globalAlpha = p; cx.strokeStyle = col; cx.lineWidth = 2; cx.setLineDash([8, 6]); cx.strokeRect(x, Y(v1), w, Y(v0) - Y(v1)); cx.setLineDash([]);
        cx.font = '900 17px Inter'; const tw = cx.measureText(lab).width + 20; cx.fillStyle = col; cx.beginPath(); cx.roundRect(x, Y(v1) - 32, tw, 26, 7); cx.fill(); cx.fillStyle = '#111'; cx.fillText(lab, x + 10, Y(v1) - 13); cx.globalAlpha = 1; };
      zb(K.acum, 0, 8, 36, 44, '#ffe600', 'ACUMULACIÓN'); zb(K.manip, 9, 11, 22, 36, '#ff9f43', 'MANIPULACIÓN'); zb(K.expan, 12, 25, 38, 76, '#2ee67a', 'EXPANSIÓN');
    }
    // volume
    const vr2 = rng(21); for (let i = 0; i < N; i++) { const [o, c] = data[i]; const h = 8 + vr2() * 26 + Math.abs(c - o) * 3; cx.fillStyle = (colorAll || (c >= o ? '#2ee67a' : '#ff4b4b')); cx.globalAlpha = 0.28; cx.fillRect(X(i) - 9, 560 - h, 18, h); } cx.globalAlpha = 1;
    // candles
    const wr = rng(31);
    for (let i = 0; i < N; i++) { const [o, c] = data[i]; const gr = c >= o; const col = colorAll || (gr ? '#2ee67a' : '#ff4b4b'); const hi = Math.max(o, c) + 0.8 + wr() * 2.2, lo = Math.min(o, c) - 0.8 - wr() * 2.2 - (ph === 5 && i === 10 ? 6 : 0);
      cx.fillStyle = col; cx.fillRect(X(i) - 1, Y(hi), 2, Y(lo) - Y(hi)); const top = Y(Math.max(o, c)), hh = Math.max(3, Math.abs(Y(o) - Y(c)));
      cx.beginPath(); cx.roundRect(X(i) - 10, top, 20, hh, 2.5); cx.fill(); if (i === N - 1) { cx.shadowColor = col; cx.shadowBlur = 16; cx.fill(); cx.shadowBlur = 0; } }
    // moving average
    if (N > 3) { cx.strokeStyle = ph >= 5 ? 'rgba(255,230,0,0.85)' : 'rgba(110,170,255,0.75)'; cx.lineWidth = 2.2; cx.beginPath();
      for (let i = 0; i < N; i++) { let s2 = 0, n = 0; for (let j = Math.max(0, i - 4); j <= i; j++) { s2 += data[j][1]; n++; } const x = X(i), y = Y(s2 / n); i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); }
    // last price line + tag
    if (N > 0) { const lc = data[N - 1][1], col = colorAll || (lc >= data[N - 1][0] ? '#2ee67a' : '#ff4b4b'); cx.strokeStyle = col; cx.globalAlpha = 0.7; cx.lineWidth = 1.2; cx.setLineDash([5, 5]); cx.beginPath(); cx.moveTo(PL, Y(lc)); cx.lineTo(PR, Y(lc)); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;
      cx.fillStyle = col; cx.beginPath(); cx.roundRect(PR + 2, Y(lc) - 13, 140, 26, 5); cx.fill(); cx.fillStyle = '#0b0f14'; cx.font = '800 14px Inter'; cx.fillText(price(lc), PR + 12, Y(lc) + 5);
      cx.fillStyle = col; cx.font = '800 16px Inter'; cx.fillText(price(lc), 410, 29); const ch = ((lc - data[0][0]) / 80 * 4.2).toFixed(2); cx.fillText((ch >= 0 ? '+' : '') + ch + '%', 500, 29); }
    // position panel (bottom-left)
    if (ph <= 3 || ph === 6) { const pnl = ph === 1 ? -120 * eo(prog(t, 1, K.try2)) : ph === 2 ? -120 - 260 * eo(prog(t, K.try2, K.try3)) : ph === 3 ? -1000 : 1140 * eo(prog(t, K.win, K.win + 1.6));
      const pc = pnl >= 0 ? '#2ee67a' : '#ff4b4b'; cx.fillStyle = 'rgba(0,0,0,0.45)'; cx.beginPath(); cx.roundRect(PL + 6, PT + 8, 190, 52, 9); cx.fill(); cx.fillStyle = 'rgba(255,255,255,0.5)'; cx.font = '700 12px Inter'; cx.fillText('POSICIÓN · P&L', PL + 18, PT + 27); cx.fillStyle = pc; cx.font = '900 20px Inter'; cx.fillText((pnl >= 0 ? '+' : '−') + '$' + Math.abs(Math.round(pnl)).toLocaleString('en-US'), PL + 18, PT + 51); }
    // smart-money mess
    if (ph === 3 || ph === 4) { const mess = ph === 4 ? Math.max(0.6, 1 - eo(prog(t, K.indicador + 0.05, K.indicador + 0.35))) * (t > K.ruido ? 1.4 : 1) : 0.7;
      if (!(ph === 4 && t > K.indicador + 0.3)) {
      const cols = ['#4aa3ff', '#ffd23f', '#c77dff', '#ff7aa2', '#3ddcff', '#9cff57']; const r = rng(9);
      for (let k = 0; k < Math.round(6 * mess); k++) { cx.strokeStyle = cols[k % 6]; cx.lineWidth = 2.4; cx.globalAlpha = 0.85; cx.beginPath(); let y = 120 + r() * 360; for (let x = PL; x < PR; x += 22) { y += (r() - 0.5) * 46; y = clamp(y, 70, 540); x === PL ? cx.moveTo(x, y) : cx.lineTo(x, y); } cx.stroke(); }
      const labs = ['BOS', 'CHoCH', 'OB', 'FVG', 'LIQ', 'BOS', 'OB', 'EQH', 'FVG']; for (let k = 0; k < Math.round(9 * mess); k++) { const x = 60 + r() * 700, y = 70 + r() * 420; cx.globalAlpha = 0.25; cx.fillStyle = cols[k % 6]; cx.fillRect(x, y, 110, 40); cx.globalAlpha = 1; cx.strokeStyle = cols[k % 6]; cx.lineWidth = 1.5; cx.strokeRect(x, y, 110, 40); cx.fillStyle = cols[k % 6]; cx.font = '800 20px Inter'; cx.fillText(labs[k % 9], x + 10, y + 28); }
      cx.globalAlpha = 1; } }
    // tags
    const tag = (txt, x, y, bg, fg = '#fff', s = 30) => { cx.font = `900 ${s}px Inter`; const w = cx.measureText(txt).width + 34; cx.shadowColor = 'rgba(0,0,0,0.5)'; cx.shadowBlur = 12; cx.fillStyle = bg; cx.beginPath(); cx.roundRect(x - w / 2, y - s, w, s * 1.6, 12); cx.fill(); cx.shadowBlur = 0; cx.fillStyle = fg; cx.textAlign = 'center'; cx.fillText(txt, x, y + 8); cx.textAlign = 'left'; };
    if (ph === 1) { tag('COMPRA', 330, 130, '#2ee67a', '#0b1a10'); if (t > K.try2 - 1.1) tag('STOP', 700, 460, '#ff4b4b'); }
    if (ph === 2) { tag('VENTA', 330, 460, '#ff4b4b'); if (t > K.try3 - 0.8) tag('STOP', 700, 120, '#ff4b4b'); }
    if (ph === 3) { const f = 0.6 + 0.4 * Math.sin(t * 14); cx.fillStyle = `rgba(255,40,40,${0.18 * f})`; cx.fillRect(0, 0, W, PH); tag('CUENTA  -100%', 470, 330, '#ff4b4b', '#fff', 60); }
    if ((ph === 4 && t > K.indicador + 0.35) || (ph === 5 && t < K.acum)) { tag('INDICADOR · 3 FASES', 470, 110, '#ffe600', '#111', 28); }
    if (ph === 6) { tag('+ 1.140 USD', 470, 130, '#2ee67a', '#0b1a10', 46); }
    tex.needsUpdate = true;
  }

  // ---------- camera shots
  function baseShot(t) {
    const seg = segAt(t);
    const two = (k) => ({p: V(lerp(2.2, 1.6, k), lerp(6.2, 5.8, k), lerp(17, 14.5, k)), l: V(-0.8, 3.9, -0.4), f: 42, r: 0});
    if (t < K.try2) return two(eo(prog(t, 0, K.try2)));
    if (t < K.try3) { const k = prog(t, K.try2, K.try3); return {p: V(lerp(5.2, 4.6, k), lerp(4.6, 4.8, k), lerp(8.2, 7.0, k)), l: V(-1.2, 4.5, 0.2), f: 38, r: 0.07}; }
    if (t < K.talk) { const k = eo(prog(t, K.try3, K.talk)); return {p: V(lerp(1.0, 0.45, k), lerp(5.6, 5.45, k), lerp(8.4, 6.4, k)), l: V(-1.5, 4.8, 0.5), f: 34, r: -0.03 * k}; }
    if (t >= K.cta) { const k = eo(prog(t, K.cta, K.cta + 4)); return {p: V(lerp(2.8, 3.4, k), lerp(6.4, 7.0, k), lerp(15.5, 18.5, k)), l: V(0, 4.1, -0.8), f: 42, r: 0}; }
    if (t >= K.win && t < K.winTalk) { const k = prog(t, K.win, K.winTalk); const a = lerp(-0.45, 0.35, eio(k)); return {p: V(-0.3 + Math.sin(a) * 13, 6.4, -0.6 + Math.cos(a) * 13), l: V(-0.3, 4.0, -0.6), f: 42, r: 0}; }
    if (t >= K.explain && t < K.win) { const k = eio(prog(t, K.explain, K.win)); return {p: V(lerp(3.4, 2.9, k), lerp(4.3, 4.1, k), lerp(6.4, 5.6, k)), l: V(1.15, 3.85, -2.0), f: 44, r: 0}; }
    // dialogue: shot / reverse shot
    const who = seg ? seg.who : (t < K.win ? 'C' : 'A'); const loc = seg ? prog(t, seg.start, seg.end + 0.3) : 0.5;
    if (who === 'C') return {p: V(lerp(2.7, 2.5, loc), lerp(4.0, 3.95, loc), lerp(6.6, 6.1, loc)), l: V(-0.15, 3.4, 0.1), f: 34, r: 0};
    return {p: V(lerp(1.7, 1.5, loc), lerp(5.8, 5.7, loc), lerp(10.6, 9.9, loc)), l: V(-1.3, 4.5, 0.6), f: 36, r: 0};
  }

  // ---------- editing: a cut every ~1.1–1.9 s, alternating angles
  const MON = V(1.1, 3.95, -1.9);
  const CUTS = (() => { const cand = [0]; for (let x = 0.9; x < K.talk; x += 1.1) cand.push(x);
    TL.segs.forEach(s => { cand.push(s.start - 0.04); s.words.forEach(w => cand.push(w.s - 0.03)); });
    [K.talk, K.explain, K.indicador, K.acum, K.manip, K.expan, K.win, K.winTalk, K.cta, K.try2, K.try3].forEach(x => cand.push(x));
    cand.sort((a, b) => a - b); const out = [0];
    for (const x of cand) { const last = out[out.length - 1]; if (x - last >= 1.05) { while (x - out[out.length - 1] > 2.1) out.push(out[out.length - 1] + 1.5); out.push(x); } }
    return out; })();
  const shk = (t, a) => V(Math.sin(t * 2.1) * 0.6 + Math.sin(t * 5.3) * 0.3, Math.sin(t * 1.7 + 1) * 0.5 + Math.sin(t * 4.1) * 0.25, Math.sin(t * 2.6 + 2) * 0.4).multiplyScalar(a);
  const SHOTS = {
    faceA: (k) => ({p: V(lerp(1.0, 0.8, k), 5.0, lerp(6.2, 5.6, k)), l: V(-1.4, 4.3, 1.2), f: 48}),
    mon: (k) => ({p: V(lerp(2.9, 2.6, k), 4.35, lerp(3.6, 3.0, k)), l: MON, f: 40}),
    monClose: (k) => ({p: V(lerp(2.0, 1.75, k), 4.05, lerp(1.6, 1.1, k)), l: V(0.95, 3.95, -1.9), f: 36}),
    buddy: (k) => ({p: V(lerp(1.85, 1.6, k), 3.85, lerp(4.6, 4.1, k)), l: V(-0.3, 3.5, 0.15), f: 34}),
  };
  function shot(t) {
    const b = baseShot(t);
    let i = 0; while (i + 1 < CUTS.length && CUTS[i + 1] <= t) i++;
    const c0 = CUTS[i], c1 = CUTS[i + 1] ?? c0 + 2, k = prog(t, c0, c1);
    if (t >= K.cta) { b.p.add(shk(t, 0.025)); return b; }
    if (t >= K.win && t < K.winTalk) { const v = ['base', 'monClose', 'buddy', 'faceA'][i % 4]; const s = v === 'base' ? b : SHOTS[v](k); s.p.add(shk(t, 0.06)); return s; }
    const seg = segAt(t); let v;
    if (t < K.talk) v = ['base', 'mon', 'faceA', t >= K.try3 ? 'mon' : 'monClose', 'base', 'faceA'][i % 6];
    else if (t >= K.explain && t < K.win) v = ['mon', 'monClose', 'base', 'faceA', 'mon', 'monClose'][i % 6];
    else v = ['base', 'punch', 'react', 'base', 'mon', 'punch', 'react'][i % 7];
    if ((t >= K.smart && t < K.explain) && i % 3 === 1) v = 'monClose';
    let s;
    if (v === 'base') { s = b; s.f *= lerp(1, 0.94, k); }
    else if (v === 'punch') { s = b; s.f *= lerp(0.74, 0.68, k); }
    else if (v === 'react') { const who = seg ? seg.who : 'C'; s = who === 'C' ? SHOTS.faceA(k) : SHOTS.buddy(k); }
    else s = SHOTS[v](k);
    const night = t >= K.try3 && t < K.talk; s.p.add(shk(t, night ? 0.05 : 0.03));
    return s;
  }

  function update(t) {
    const night = t >= K.try3 && t < K.talk, golden = t >= K.try2 && t < K.try3, winL = t >= K.win;
    // lighting presets
    if (night) { S.background = new THREE.Color('#15182a'); S.fog = new THREE.Fog('#15182a', 7, 18); hemi.intensity = 0.6; sun.intensity = 0.8; sun.color.set('#8fa6ff');
      const flash = Math.max(0, 1 - Math.abs(t - (K.try3 + 0.9)) / 0.12); hemi.intensity += flash * 2.2; outside.material.color.set(flash > 0.2 ? '#cfd9ff' : '#1d2742'); glow.color.set('#ff3030'); glow.intensity = 22 + Math.sin(t * 14) * 6; lamp.intensity = 0; }
    else { S.fog = null; outside.material.color.set(winL ? '#bff0c8' : golden ? '#f6b77a' : t >= K.talk ? '#f3b58a' : '#bfe3f2');
      S.background = new THREE.Color(golden ? '#8a6c9e' : '#7b6bb8'); hemi.intensity = golden ? 1.1 : 1.5; sun.intensity = golden ? 1.9 : 2.3; sun.color.set(golden ? '#ffc27a' : '#fff1dc');
      lamp.intensity = t >= K.talk ? 10 : 0; glow.color.set(t >= K.indicador + 0.3 ? '#3dff8a' : '#ff4040'); glow.intensity = winL ? 22 : t >= K.talk ? 9 : 14; }
    rain.visible = night; rain.children.forEach(m => { const u = m.userData; m.position.set(u.x, 8.2 - ((t * u.sp + u.o) % 2.5), -3.7); });
    // Alan pose
    const seg = segAt(t); const talkingA = seg && seg.who === 'A' && seg.words.some(w => t >= w.s && t <= w.e + 0.04);
    const talkingC = seg && seg.who === 'C' && seg.words.some(w => t >= w.s && t <= w.e + 0.04);
    const happy = t >= K.win; const despair = t >= K.try3 && t < K.talk;
    mouthA.scale.set(happy ? 1.8 : 1.4, talkingA ? 0.5 + 1.3 * Math.abs(Math.sin(t * 18)) : happy ? 1.0 : 0.3, 0.5);
    brL.rotation.z = Math.PI / 2 + (happy ? 0.15 : -0.3); brR.rotation.z = Math.PI / 2 + (happy ? -0.15 : 0.3); brL.position.y = brR.position.y = happy ? 0.4 : 0.33;
    const blink = (t % 3.1) < 0.1; eyeL.scale.y = eyeR.scale.y = blink ? 0.15 : 1.25;
    let aL = [-1.25, -0.25], aR = [-1.25, 0.25]; // typing (rot x, rot z)
    if (t < K.try2) { const k = prog(t, 0.2, 0.45); aR = [-1.25 - 0.3 * Math.sin(k * Math.PI), 0.25]; if (t > K.try2 - 1.1) { aL = [-0.3, -0.15]; aR = [-0.3, 0.15]; } }
    if (golden) { const k = prog(t, K.try2 + 0.1, K.try2 + 0.4); aR = [-1.25 - 0.3 * Math.sin(k * Math.PI), 0.25]; if (t > K.try3 - 0.9) { aL = [-2.6, -0.6]; aR = [-2.6, 0.6]; } }
    if (despair) { aL = [-2.55, -0.75]; aR = [-2.55, 0.75]; }
    if (t >= K.talk && t < K.win) { aL = [-0.25, -0.12]; aR = [-0.25, 0.12]; if (talkingA) aR = [-1.0 + 0.15 * Math.sin(t * 5), 0.35]; }
    if (happy) { const wv = Math.sin(t * 7) * 0.15; aL = [0, -2.55 - wv]; aR = [0, 2.55 + wv]; if (t >= K.winTalk) { aL = [-0.25, -0.12]; aR = [-0.25, 0.12]; } if (t >= K.cta) { aL = [0, -2.55 - wv]; aR = [0, 2.55 + wv]; } }
    const sm = (o, v) => v; // poses switch on cuts
    armL.rotation.set(sm(0, aL[0]), 0, aL[1]); armR.rotation.set(aR[0], 0, aR[1]);
    H.rotation.set(despair ? 0.32 : t < K.talk ? 0.1 : happy ? -0.06 : 0, t >= K.talk && t < K.cta ? 0.55 : 0, despair ? -0.1 * Math.sin(t * 2) : 0);
    if (t < K.talk && t >= K.try2 && t < K.try3 && t > K.try3 - 0.9) H.rotation.x = -0.2;
    A.position.y = (happy && t < K.winTalk) ? Math.abs(Math.sin(t * 7)) * 0.35 : 0;
    // Claude buddy
    const appear = eb(prog(t, K.talk - 0.25, K.talk + 0.2)); C.visible = t >= K.talk - 0.25;
    const hop = happy && t < K.winTalk ? Math.abs(Math.sin(t * 8)) * 0.5 : talkingC ? Math.abs(Math.sin(t * 9)) * 0.05 : 0;
    C.position.set(-0.3, 2.826 - 1.4 * (1 - appear) + hop, 0.15); C.scale.setScalar(1.2 * (0.6 + 0.4 * appear));
    mouthC.scale.set(1, talkingC ? 1 + 1.6 * Math.abs(Math.sin(t * 16)) : 1, 1);
    eyes.scale.y = (t % 2.7) < 0.1 ? 0.2 : 1; brows.position.y = VY(11.6) + (happy ? 0.03 : 0);
    handsC[0].rotation.z = t >= K.cta ? -(Math.sin(t * 9) * 0.5 + 0.9) : 0.45; handsC[1].rotation.z = talkingC && t >= K.explain && t < K.win ? 1.0 : -0.45;
    C.rotation.y = t >= K.explain && t < K.win ? -0.9 : t >= K.win ? 0.25 : 0.43;
    // confetti
    conf.visible = t >= K.win && t < K.win + 4; conf.children.forEach(m => { const u = m.userData; const tt = t - K.win - u.d; m.position.set(u.x + Math.sin(tt * 2 + u.r) * 0.3, 9 - tt * u.sp, u.z); m.rotation.set(tt * 3 + u.r, tt * 2, u.r); m.visible = tt > 0; });
    drawChart(t);
    const sh = shot(t); cam.position.copy(sh.p); cam.fov = sh.f; cam.updateProjectionMatrix(); cam.lookAt(sh.l); cam.rotateZ(sh.r || 0);
    bokeh.uniforms['focus'].value = cam.position.distanceTo(sh.l); bokeh.uniforms['aperture'].value = sh.ap ?? 0.0035;
    composer.render();
  }
  return {renderer, update, K};
}
