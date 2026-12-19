"""B-roll de 10 s de una llamada de Fathom: cuadro de Nacho + alumno (alumno desenfocado), sin audio.
uso: broll.py <carpeta_llamada> <salida.mp4> [t_inicio]"""
import sys, json, subprocess, os
import numpy as np
from PIL import Image
from scipy import ndimage

d, out = sys.argv[1], sys.argv[2]
src = os.path.join(d, 'call.mp4')
import re
cj = os.path.join(d, 'clips.json')
C = json.load(open(cj)) if os.path.exists(cj) else []
nx = ny = nw = nh = None
if C: nx, ny, nw, nh = [int(v) for v in str(C[0]['crop']).split(',')]
DUR = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)

def etiqueta(a, b):
    # nombre que Meet escribe abajo a la izquierda del cuadro (tira chica = OCR rápido)
    x, y, w, h = b[:4]
    sub = a[max(0, y+h-30):y+h-2, x:x+int(w*0.75)].astype(np.uint8)
    g = np.asarray(Image.fromarray(sub).convert('L'))
    g = np.where(g > 185, 0, 255).astype(np.uint8)          # texto blanco de Meet -> negro sobre blanco
    im = Image.fromarray(g).resize((g.shape[1]*3, g.shape[0]*3))
    tmp = '/tmp/ocr_broll_%d.png' % os.getpid()
    im.save(tmp)
    try:
        r = subprocess.run(['tesseract',tmp,'-','--psm','7'],capture_output=True,text=True,timeout=8,
                           env=dict(os.environ, OMP_THREAD_LIMIT='1'))
        return r.stdout.strip().lower()
    except subprocess.TimeoutExpired:
        return ''

def frame(t):
    raw = subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',src,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(720,1280,3).astype(np.int16)

def tiles(a):
    bg = np.median(np.concatenate([a[45:60, :8].reshape(-1,3), a[-8:, :].reshape(-1,3)]), 0)   # fondo de Meet (plano)
    m = (np.abs(a - bg).max(2) >= 3)
    m[:40] = False                          # barra de arriba (hora y código de la reunión)
    m = ndimage.binary_opening(m, iterations=1)
    out = []
    def huecos(v):
        g = []
        for i in range(len(v)):
            loc = v[max(0, i-40):i+41].max()
            g.append(v[i] < 0.03 or (loc > 0.15 and v[i] < 0.5*loc))
        return np.array(g)
    def tramos(ok):
        r, i = [], 0
        while i < len(ok):
            if ok[i]:
                j = i
                while j < len(ok) and ok[j]: j += 1
                r.append((i, j)); i = j
            else: i += 1
        return r
    def cut(x0, y0, x1, y1, prof=0):
        sub = m[y0:y1, x0:x1]
        if sub.size == 0 or sub.mean() < 0.05: return
        rs = tramos(~huecos(sub.mean(1))); cs = tramos(~huecos(sub.mean(0)))
        rs = [r for r in rs if r[1]-r[0] >= 60]; cs = [c for c in cs if c[1]-c[0] >= 90]
        if prof < 5 and (len(rs) > 1 or len(cs) > 1):
            if len(cs) > 1:
                for c in cs: cut(x0+c[0], y0, x0+c[1], y1, prof+1)
            else:
                for r in rs: cut(x0, y0+r[0], x1, y0+r[1], prof+1)
            return
        if not rs or not cs: return
        X0, X1, Y0, Y1 = x0+cs[0][0], x0+cs[-1][1], y0+rs[0][0], y0+rs[-1][1]
        if X1-X0 < 120 or Y1-Y0 < 80: return
        out.append((X0, Y0, X1-X0, Y1-Y0, float(a[Y0:Y1, X0:X1].std())))
    cut(0, 40, 1280, 720)
    return out

def inter(b):
    if nx is None: return 0
    x0, y0 = max(b[0], nx), max(b[1], ny); x1, y1 = min(b[0]+b[2], nx+nw), min(b[1]+b[3], ny+nh)
    return max(0, x1-x0) * max(0, y1-y0)

import difflib
def parece(e, palabra, umbral=0.72):
    return any(difflib.SequenceMatcher(None, tok, palabra).ratio() >= umbral for tok in re.findall(r'[a-záéíóúñ]+', e))

def es_notetaker(a, b):
    x, y, w, h = b[:4]
    sub = a[y+10:y+h-10, x+10:x+w-10].reshape(-1, 3)
    med = np.median(sub, 0)
    return (np.abs(sub - med).max(1) < 10).mean() > 0.75      # cuadro gris plano con texto

def layout(t):
    a = frame(t)
    B = [b for b in tiles(a)]
    if not B: return None
    E = [etiqueta(a, b) for b in B]
    if any(parece(e, 'nicolas') or parece(e, 'gonzalez') for e in E): return 'NICO'   # Nicolás González afuera
    gente = [(b, e) for b, e in zip(B, E) if not es_notetaker(a, b)]
    nac = None
    if nx is not None:
        cand = max((b for b, e in gente), key=inter, default=None)
        if cand is not None and inter(cand) >= 0.5*nw*nh: nac = cand
    if nac is None:
        tag = [b for b, e in gente if parece(e, 'botas', 0.6) or parece(e, 'ignacio', 0.6)]
        if not tag: return None
        nac = max(tag, key=lambda b: b[2]*b[3])
    otros = [b for b, e in gente if b is not nac and b[4] > 22]
    # solo vista de galería: cuadros de tamaño parecido (si hay pantalla compartida, se descarta)
    if any(not (0.75 <= o[3]/nac[3] <= 1.33) for o in otros): return None
    return nac[:4], [o[:4] for o in otros]

def same(L1, L2, tol=10):
    if L1 == 'NICO' or L2 == 'NICO': return False
    if not L1 or not L2 or len(L1[1]) != len(L2[1]): return False
    f = lambda b, c: all(abs(p-q) <= tol for p, q in zip(b, c))
    return f(L1[0], L2[0]) and all(any(f(o, p) for p in L2[1]) for o in L1[1])

# candidatos: dentro de los momentos donde Nacho explica (clips ya elegidos), saltando el arranque
cands = []
if len(sys.argv) > 3: cands = [float(sys.argv[3])]
for c in C:
    for off in (4, 18, 32):
        if c['a'] + off + 10 < c['b']: cands.append(c['a'] + off)
# sin clips elegidos (o como reserva): puntos repartidos por la llamada
k = 0.15
while k < 0.86: cands.append(round(DUR*k, 1)); k += 0.05
pick = None
for t in cands:
    Ls = [layout(t + k) for k in (0, 3.3, 6.6, 10)]
    if Ls[0] not in (None, 'NICO') and all(same(Ls[0], L) for L in Ls[1:]) and Ls[0][1]:
        pick = (t, Ls[0]); break
if not pick:
    for t in cands:
        L = layout(t)
        if L not in (None, 'NICO') and same(L, layout(t+10)) and same(L, layout(t+5)): pick = (t, L); break
if not pick: sys.exit('sin layout estable: ' + d)
t, (nac, otros) = pick
boxes = [nac] + otros
X0 = min(b[0] for b in boxes) - 10; Y0 = min(b[1] for b in boxes) - 10
X1 = max(b[0]+b[2] for b in boxes) + 10; Y1 = max(b[1]+b[3] for b in boxes) + 10
X0, Y0 = max(0, X0) & ~1, max(40, Y0) & ~1
W, H = (min(1280, X1) - X0) & ~1, (min(720, Y1) - Y0) & ~1
# desenfoque fuerte sobre cada cuadro ajeno (cara y nombre)
fc = '[0:v]setpts=PTS-STARTPTS[v0]'
last = 'v0'
for i, (x, y, w, h) in enumerate(otros):
    x, y, w, h = x & ~1, y & ~1, (w & ~1), (h & ~1)
    fc += f';[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},boxblur=28:4,eq=brightness=-0.03[b{i}];[m{i}][b{i}]overlay={x}:{y}[v{i+1}]'
    last = f'v{i+1}'
fc += (f';[{last}]crop={W}:{H}:{X0}:{Y0},scale=1920:1080:force_original_aspect_ratio=decrease:flags=lanczos,'
       f'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x121212,fps=30,'
       f'eq=contrast=1.04:saturation=1.08,fade=t=in:d=0.25,fade=t=out:st=9.75:d=0.25,format=yuv420p[out]')
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-t','10','-i',src,'-filter_complex',fc,'-map','[out]','-an',
                '-c:v','libx264','-preset','slow','-b:v','4.2M','-maxrate','5M','-bufsize','8M','-movflags','+faststart',out],check=True)
print('ok', d, round(t,1), 'nacho', nac, 'otros', len(otros))
