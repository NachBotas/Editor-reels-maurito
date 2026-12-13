import * as THREE from '/node_modules/three/build/three.module.js';
import { prog, easeOut } from './util.js';
// PS2-era look: low-poly flat-shaded meshes, low internal resolution, vertex snapping (wobble), fog, nearest textures, blue menu UI.
const RW = 240, RH = 427;
let renderer, scene, cam, hero, head, armL, armR, crystal, ring, light, glcanvas;
function snap(m) { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 sp = gl_Position; sp.xyz /= sp.w; sp.xy = floor(sp.xy * vec2(80.0, 142.0) + 0.5) / vec2(80.0, 142.0); sp.xyz *= sp.w; gl_Position = sp;`); }; return m; }
const mat = (color, extra = {}) => snap(new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra }));
function checker(a, b, n = 8) { const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = ((x >> 1) + (y >> 1)) % 2 ? a : b; d.set([...c, 255], (y * n + x) * 4); }
  const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
export function init() {
  glcanvas = document.createElement('canvas'); glcanvas.width = RW; glcanvas.height = RH;
  renderer = new THREE.WebGLRenderer({ canvas: glcanvas, antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
  scene = new THREE.Scene(); const fogC = new THREE.Color('#1d2b44'); scene.background = fogC; scene.fog = new THREE.Fog(fogC, 6, 22);
  cam = new THREE.PerspectiveCamera(55, RW / RH, 0.1, 60);
  scene.add(new THREE.HemisphereLight('#a9c4ff', '#2a1d3a', 1.1)); const sun = new THREE.DirectionalLight('#ffe2b8', 1.4); sun.position.set(4, 8, 3); scene.add(sun);
  light = new THREE.PointLight('#3dffb0', 6, 8); scene.add(light);
  const tex = checker([62, 74, 96], [44, 54, 74]); tex.repeat.set(14, 14);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 8, 8), mat('#ffffff', { map: tex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  // ruined pillars around the arena
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, h = 2 + (i % 3) * 1.3;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, h, 6), mat('#8b8fa8')); p.position.set(Math.cos(a) * 9, h / 2, Math.sin(a) * 9); scene.add(p);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 1.3), mat('#a7abc4')); cap.position.set(p.position.x, h + 0.15, p.position.z); scene.add(cap); }
  // low-poly hero
  hero = new THREE.Group(); scene.add(hero);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 1.0, 6), mat('#2f6fd6')); torso.position.y = 1.35; hero.add(torso);
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.3, 6), mat('#283048')); hips.position.y = 0.75; hero.add(hips);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 0.24), mat('#283048')); leg.position.set(s * 0.15, 0.38, 0); hero.add(leg); }
  head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mat('#e9b08a')); head.position.y = 2.1; hero.add(head);
  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.31, 0), mat('#3a2418')); hair.scale.set(1, 0.55, 1); hair.position.set(0, 2.25, -0.03); hero.add(hair);
  const mk = (s) => { const g = new THREE.Group(); g.position.set(s * 0.5, 1.75, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.8, 0.2), mat('#2f6fd6')); a.position.y = -0.4; g.add(a);
    const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), mat('#e9b08a')); hnd.position.y = -0.85; g.add(hnd); hero.add(g); return g; };
  armL = mk(-1); armR = mk(1);
  crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), mat('#3dffb0', { emissive: '#0d6b47' })); scene.add(crystal);
  ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 4, 10), mat('#ffe27a', { emissive: '#5a4300' })); scene.add(ring);
}
export function render(ctx, t, W, H) {
  const a = -0.7 + t * 0.6; cam.position.set(Math.sin(a) * 6.2, 2.9 + Math.sin(t) * 0.2, Math.cos(a) * 7.5); cam.lookAt(0, 1.9, 0);
  const lift = easeOut(prog(t, 0.6, 1.4));
  armL.rotation.z = -lift * 2.6; armR.rotation.z = lift * 2.6; hero.position.y = Math.abs(Math.sin(t * 6)) * 0.12 * lift; head.rotation.y = Math.sin(t * 2) * 0.3;
  crystal.position.set(0, 3.1 + Math.sin(t * 3) * 0.15, 0); crystal.rotation.y = t * 2.5; ring.position.copy(crystal.position); ring.rotation.set(Math.PI / 2 + Math.sin(t) * 0.3, t * 1.5, 0);
  light.position.copy(crystal.position); light.intensity = 4 + Math.sin(t * 10) * 1.5;
  renderer.render(scene, cam);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(glcanvas, 0, 0, W, H);
  // interlace lines
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 3);
  // PS2 style dialog box
  const p = easeOut(prog(t, 0.25, 0.55)); if (p > 0) {
    ctx.save(); ctx.globalAlpha = p; const bx = 40, by = 980, bw = 640, bh = 210;
    const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, 'rgba(36,70,170,0.88)'); g.addColorStop(1, 'rgba(10,22,80,0.88)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c9d6ff'; ctx.stroke();
    ctx.font = '700 30px "DejaVu Sans"'; ctx.fillStyle = '#ffe27a'; ctx.fillText('TRADER LVL. 07', bx + 30, by + 52);
    const msg = '¡Obtuviste el Cristal del Mercado!'; const k = Math.floor(prog(t, 0.55, 1.6) * msg.length);
    ctx.font = '600 32px "DejaVu Sans"'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#000'; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 2;
    ctx.fillText(msg.slice(0, Math.min(k, 21)), bx + 30, by + 112); if (k > 22) ctx.fillText(msg.slice(22, k), bx + 30, by + 156);
    if (k >= msg.length && Math.floor(t * 4) % 2) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(bx + bw - 50, by + bh - 40); ctx.lineTo(bx + bw - 26, by + bh - 40); ctx.lineTo(bx + bw - 38, by + bh - 24); ctx.fill(); }
    ctx.restore(); }
  ctx.font = '700 26px "DejaVu Sans"'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText('SLOT 1 · ENERGÍA', 40, 70);
  ctx.fillStyle = '#3dffb0'; ctx.fillRect(40, 90, 260 * (0.4 + 0.6 * lift), 14); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(40, 90, 260, 14);
}
