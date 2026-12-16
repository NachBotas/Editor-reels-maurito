"""Recorta a la persona cuadro por cuadro (máscaras para poner el texto DETRÁS de ella).

  python -I recorte_persona.py base.mp4 carpeta_salida/

Saca los cuadros a 540x960, corre rembg (modelo isnet-general-use, ~1,3 s por cuadro en CPU)
y guarda PNG 1080x1920 con la persona en el canal alfa: 0001.png, 0002.png...
(birefnet-portrait recorta mejor el pelo pero tarda ~10 s/cuadro y se queda sin memoria.)
"""
import sys, os, glob, subprocess, tempfile, time
from rembg import new_session, remove
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', 'scale=540:960', os.path.join(tmp, '%04d.png')], check=True)
s = new_session('isnet-general-use'); t = time.time()
fs = sorted(glob.glob(os.path.join(tmp, '*.png')))
for i, f in enumerate(fs):
    o = os.path.join(dst, os.path.basename(f))
    if os.path.exists(o): continue
    m = remove(Image.open(f), session=s, only_mask=True).convert('L').resize((1080, 1920), Image.BILINEAR)
    a = Image.new('LA', (1080, 1920), 0); a.putalpha(m); a.save(o, optimize=True)
    if i % 50 == 0: print(f'{i}/{len(fs)}  {round(time.time() - t)} s', flush=True)
print('listo:', len(fs), 'cuadros')
