"""B-roll de 10 s de una llamada: toda la llamada desenfocada salvo el cuadro de Nacho, sin audio.
uso: broll2.py <carpeta> <salida.mp4|-> [t] [crop x,y,w,h]
con salida '-' solo elige el momento y guarda una foto de control (sin desenfoque) para revisarla."""
import sys, os, json, subprocess, re
import numpy as np
from PIL import Image
sys.argv_bak = list(sys.argv)
d, out = sys.argv[1], sys.argv[2]
T = float(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] not in ('', 'auto') else None
CROP = sys.argv[4] if len(sys.argv) > 4 else None
sys.argv = ['x', d, '/dev/null']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'broll_detector.py')).read().split('# candidatos')[0])
d, out = sys.argv_bak[1], sys.argv_bak[2]
if CROP: nx, ny, nw, nh = [int(v) for v in CROP.split(',')]
assert nx is not None, 'falta la posición del cuadro de Nacho'

def tile_nacho(t):
    B = tiles(frame(t))
    b = max(B, key=inter, default=None)
    if b is None or inter(b) < 0.6*nw*nh: return None
    if b[2]*b[3] > 3.2*nw*nh: return (nx, ny, nw, nh)        # el corte se comió varios cuadros: uso la posición guardada
    return b[:4]

def ok(t):
    if any(layout(t+k) == 'NICO' for k in (0, 5, 10)): return None
    Ts = [tile_nacho(t+k) for k in (0, 3.3, 6.6, 10)]
    if any(x is None for x in Ts): return None
    if any(max(abs(p-q) for p, q in zip(Ts[0], x)) > 12 for x in Ts[1:]): return None
    a = frame(t+5); x, y, w, h = Ts[0]
    sub = a[y+8:y+h-8, x+8:x+w-8].reshape(-1, 3)
    if (np.abs(sub - np.median(sub, 0)).max(1) < 12).mean() > 0.35: return None   # cámara apagada (avatar)
    return Ts[0]

cands = [T] if T is not None else []
for c in C:
    for off in (4, 18, 32, 46):
        if c['a'] + off + 10 < c['b']: cands.append(c['a'] + off)
LIM = float(os.environ.get('HASTA', '1'))
k = 0.2
while k < 0.86 * LIM: cands.append(round(DUR*k, 1)); k += 0.07
pick = None
if os.environ.get('FORZAR') and T is not None:
    pick = (T, (nx, ny, nw, nh))
for t in ([] if pick else cands):
    b = ok(t)
    if b: pick = (t, b); break
if not pick: sys.exit('sin momento estable: ' + d)
t, (x, y, w, h) = pick
x, y, w, h = x & ~1, y & ~1, w & ~1, h & ~1
base = os.path.splitext(out)[0] if out != '-' else os.path.join('broll', 'chk', os.path.basename(d.rstrip('/')))
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t+5),'-i',src,'-frames:v','1','-vf','scale=640:-1',base+'_control.jpg'])
json.dump({'t': t, 'tile': [x, y, w, h]}, open(base + '_momento.json', 'w'))
if out == '-':
    print('momento', d, round(t, 1), (x, y, w, h)); sys.exit()
fc = (f'[0:v]crop=1280:680:0:40,split[a][b];[a]boxblur=30:4,eq=brightness=-0.04[bl];'
      f'[b]crop={w}:{h}:{x}:{y-40}[n];[bl][n]overlay={x}:{y-40},'
      f'scale=1920:1020:flags=lanczos,pad=1920:1080:0:30:color=0x121212,fps=30,'
      f'eq=contrast=1.04:saturation=1.08,fade=t=in:d=0.25,fade=t=out:st=9.75:d=0.25,format=yuv420p[out]')
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-t','10','-i',src,'-filter_complex',fc,'-map','[out]','-an',
                '-c:v','libx264','-preset','slow','-b:v','4.2M','-maxrate','5M','-bufsize','8M','-movflags','+faststart',out],check=True)
print('ok', d, round(t, 1), (x, y, w, h))
