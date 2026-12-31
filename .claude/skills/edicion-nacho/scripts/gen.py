"""Writes a Remotion Main.tsx (Maurito-style, no cutout) from a spec JSON.
spec: {total, cuts:[t...], sections:[t...], ph:[{a,top,key,k,bot?,b?,neg?,pos?,white?,bw?}], music_from, music_vol}
"""
import json, sys, re
import os
tpl = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plantilla_Main.tsx')).read()
sp = json.load(open(sys.argv[1])); out = sys.argv[2]
TB = sp['total']; HOLD = sp.get('hold', 0.6); T = round(TB + HOLD, 2); cuts = sp['cuts'] + [T]  # HOLD: el CTA queda en pantalla 3 s más al final
# zoom: one soft curve per take, alternating framing so each cut reads
zk = []
# "zoompat": encuadres que rotan toma por toma, [inicio, fin]; si inicio > fin el corte entra cerca y se va alejando despacio.
# "zoomhook": [z_inicio, z_fin, segundos]: arranque que corta el scroll (entra muy cerca y se aleja rápido en la primera toma).
ZP = sp.get('zoompat') or sp.get('zoom', [[1.0, 1.05], [1.07, 1.11]])
HK = sp.get('zoomhook')
for i in range(len(cuts) - 1):
    a, b = cuts[i], cuts[i + 1]
    if b - a < 0.35: continue
    z0, z1 = ZP[i % len(ZP)]
    if i == 0 and HK and b - a > HK[2] + 0.3:
        zk.append(f"  [[{a}, {HK[0]}], [{round(a + HK[2], 2)}, {HK[1]}], [{round(b - 0.03, 2)}, {round(HK[1] + 0.015, 3)}]],")
        continue
    zk.append(f"  [[{a}, {z0}], [{round(b - 0.03, 2)}, {z1}]],")
ph = sp['ph']; lines = []
for i, p in enumerate(ph):
    YA, YB = sp.get('y', [1040, 1120])
    y = YA if i % 2 == 0 else YB
    d = {'a': p['a'], 'top': p.get('top', ''), 'key': p['key'], 'k': p['k']}
    s = "  {a: %s, top: %s, key: %s, k: %s" % (p['a'], json.dumps(p.get('top', ''), ensure_ascii=False), json.dumps(p['key'], ensure_ascii=False), p['k'])
    if p.get('bot'): s += ", bot: %s, b: %s" % (json.dumps(p['bot'], ensure_ascii=False), p['b'])
    s += f", y: {y}"
    if p.get('neg'): s += ", neg: true"
    if p.get('pos'): s += ", pos: true"
    if p.get('ic'): s += ", ic: %s" % json.dumps(p['ic'])
    if p.get('img'): s += ", img: %s" % json.dumps(p['img'])
    if p.get('g'): s += ", g: %s" % json.dumps(p['g'], ensure_ascii=False)
    if p.get('ict') is not None: s += ", ict: %s" % p['ict']
    if p.get('white'): s += ", white: true"
    lines.append(s + "},")
# black & white windows on the strong words
bw = []
for i, p in enumerate(ph):
    if (p.get('bw') or p.get('neg') or p.get('white')) and not p.get('nobw'):
        nxt = ph[i + 1]['a'] if i + 1 < len(ph) else T
        bw.append(f"[{round(p['k'] - 0.07, 2)}, {round(min(p['k'] + 1.2, nxt), 2)}]")
# sounds: one per keyword landing (rotating, soft) + whoosh on section changes + riser on the white emphasis
rot = [('finger_snap', .12), ('woosh', .07), ('sun_shine', .09), ('ui_riser', .06), ('finger_snap', .11), ('deep_woosh', .09), ('sun_shine_2', .11), ('outro_logo_instagram', .05)]  # solo el pack de Nacho, variando. Nunca flicker_text_animation, ui_animation(s) ni typing: suenan a varios golpes
wrot = [('woosh', .1), ('deep_woosh', .13)]  # cambios de bloque, alternando
# prueba de otros sonidos sin tocar el default: el spec puede traer su propia rotación
rot = [tuple(x) for x in sp.get('rot', rot)]; wrot = [tuple(x) for x in sp.get('wrot', wrot)]
sfx = []; r = 0
for p in ph:
    if p.get('white'):
        sfx.append(f"  fx({p['k']}, 'riser', .09), fx({p['k']}, 'deep_woosh', .16),")
    elif p.get('neg'):
        sfx.append(f"  fx({p['k']}, 'hit_shattered', .07),")
    else:
        f, v = rot[r % len(rot)]; r += 1
        sfx.append(f"  fx({p['k']}, '{f}', {v}),")
if HK:  # el zoom de arranque lleva un whoosh suave en el medio del alejamiento
    sfx.append(f"  fx({round(max(0.5, HK[2]), 2)}, 'woosh', .09),")  # pico del woosh (0,49 s) al terminar el alejamiento
for j, t in enumerate(sp.get('sections', [])):
    f, v = wrot[j % len(wrot)]
    sfx.append(f"  fx({t}, '{f}', {v}),")
s = tpl
s = re.sub(r"export const TOTAL = [0-9.]+;", f"export const TOTAL = {T};", s)
s = re.sub(r"const BASE_END = [0-9.]+;", f"const BASE_END = {TB}; // después se congela el último cuadro con el CTA", s)
a = s.index('const ZK: [number, number][][] = ['); b = s.index('];', a) + 2
s = s[:a] + "const ZK: [number, number][][] = [\n" + "\n".join(zk) + "\n];" + s[b:]
a = s.index('const PH: P[] = ['); b = s.index('];', a) + 2
s = s[:a] + "const PH: P[] = [\n" + "\n".join(lines) + "\n];" + s[b:]
a = s.index('const SFX: S[] = ['); b = s.index('];', a) + 2
s = s[:a] + "const SFX: S[] = [\n" + "\n".join(sfx) + "\n];" + s[b:]
s = re.sub(r"const BW: \[number, number\]\[\] = \[.*?\];", "const BW: [number, number][] = [" + ", ".join(bw) + "];", s)
# background music (cinematic piano + strings), low under the voice, fades in/out
mf, mv = sp.get('music_from', 28), sp.get('music_vol', 0.16)
s = s.replace("    <Audio src={staticFile('voz.wav')} />", f"""    <Audio src={{staticFile('voz.wav')}} />
    <Audio src={{staticFile('musica.mp3')}} startFrom={{{int(mf * 30)}}} volume={{(f: number) => {mv} * Math.min(1, f / 20, ({int(T * 30)} - f) / 30)}} />""")
# icons: inline the Phosphor 'fill' SVG bodies the spec uses
icd = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'iconos')
used = sorted({n for p in sp['ph'] + [sp.get('hook') or {}] for n in p.get('ic', [])} | {nd['ic'] for f in sp.get('flows', []) for nd in f['nodes']})
body = {}
for n in used:
    svg = open(os.path.join(icd, n + '.svg')).read()
    body[n] = re.sub(r'^.*?<svg[^>]*>|</svg>\s*$', '', svg, flags=re.S)
# B-roll: ph[i]['br'] = archivo (en trabajo/brolls/<categoria>/), entra en la palabra clave
import shutil, glob
brdir = sp.get('brdir', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'trabajo', 'brolls'))
pub = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(out))), 'public', 'broll'); brs = []
for p in sp['ph']:
    if not p.get('br'): continue
    hits = [h for h in glob.glob(os.path.join(brdir, '**', p['br']), recursive=True) if '_no_usar' not in h]
    if not hits: raise SystemExit('no encuentro el b-roll ' + p['br'])
    os.makedirs(pub, exist_ok=True); shutil.copy(hits[0], os.path.join(pub, p['br']))
    t0 = round(p['k'] - 0.12, 2); brs.append(f"  {{t: {t0}, d: {p.get('brd', 1.7)}, src: '{p['br']}', o: {p.get('bro', 0.4)}}},")
    s = s.replace("const SFX: S[] = [\n", f"const SFX: S[] = [\n  fx({t0}, 'woosh', .08),\n", 1)
# gancho alternativo (trial reels): sp['hook'] = {"type": "broll|bw|grafico|iconos|img", ...}
hk = sp.get('hook')
if hk:
    d = hk.get('dur', 2.2)
    if hk['type'] == 'broll':
        hits = [h for h in glob.glob(os.path.join(brdir, '**', hk['br']), recursive=True) if '_no_usar' not in h]
        os.makedirs(pub, exist_ok=True); shutil.copy(hits[0], os.path.join(pub, hk['br']))
        brs.insert(0, f"  {{t: 0, d: {d}, src: '{hk['br']}', o: {hk.get('bro', 0.4)}}},")
    elif hk['type'] == 'bw':
        s = s.replace("const BW: [number, number][] = [", f"const BW: [number, number][] = [[0, {d}], ", 1)
    else:
        h = {'a': 0, 'top': '', 'key': '', 'k': 0.15, 'y': 0, 'ict': 0.12, 'end': d}
        for k2 in ('g', 'ic', 'img'):
            if hk.get(k2): h[k2] = hk[k2]
        s = s.replace("const HOOK: any[] = [];", "const HOOK: any[] = [" + json.dumps(h, ensure_ascii=False) + "];")
# cadenas de íconos: sp['flows'] = [{"a", "end", "nodes": [{"ic", "t", "label", "x"}], "link": true, "col": "pos|neg"}]
if sp.get('flows'):
    s = s.replace("const FL: FLw[] = [];", "const FL: FLw[] = " + json.dumps(sp['flows'], ensure_ascii=False) + ";")
# posición/escala de íconos, gráficos y cadenas (selfie con la cabeza alta: subirlos y achicarlos)
pos = sp.get('pos', {})
s = s.replace("const ICTOP = 250, ICSC = 1, GTOP = 165, GSC = 1, FLTOP = 200, FLSC = 1, PHL = 60, PHR = 60, IMGW = 470, IMGTOP = 170, IMGAL = 'center', IMGPR = 0;",
              "const ICTOP = %s, ICSC = %s, GTOP = %s, GSC = %s, FLTOP = %s, FLSC = %s, PHL = %s, PHR = %s, IMGW = %s, IMGTOP = %s, IMGAL = '%s', IMGPR = %s;" % tuple(pos.get(k, d) for k, d in
              (('ictop', 250), ('icsc', 1), ('gtop', 165), ('gsc', 1), ('fltop', 200), ('flsc', 1), ('phl', 60), ('phr', 60),
               ('imgw', 470), ('imgtop', 170), ('imgal', 'center'), ('imgpr', 0))))
s = s.replace("const BR: BRc[] = [];", "const BR: BRc[] = [\n" + "\n".join(brs) + "\n];")
s = s.replace("const ICONS: Record<string, string> = {};", "const ICONS: Record<string, string> = " + json.dumps(body) + ";")
open(out, 'w').write(s)
print('ok', len(lines), 'frases', len(bw), 'B/N', len(sfx), 'sonidos')
