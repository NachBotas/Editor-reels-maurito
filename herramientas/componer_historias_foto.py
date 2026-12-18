# Uso: python3 herramientas/componer_historias_foto.py specs_foto.json salida/
# specs: [{"bg":"foto.jpg","img":"<id>","crop":[x0,y0,x1,y1],"hook":"TOP 🏆","ytop":300,"ybot":1860,"maxw":920,"dark":0.85,"fy":0.5}]
# Variante con foto de fondo: foto a pantalla completa (un poco oscurecida), texto corto arriba y la captura del chat como tarjeta.
import json, sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import componer_historias as C  # mismo directorio (herramientas/)
def cover(im, box=None, fy=0.5):
    im = ImageOps.exif_transpose(im).convert('RGB')
    if box: im = im.crop(tuple(box))
    k = max(1080 / im.width, 1920 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = (im.width - 1080) // 2; y = int((im.height - 1920) * fy)
    return im.crop((x, y, x + 1080, y + 1920))
def build(sp, out):
    bg = cover(Image.open(sp['bg']), sp.get('bgcrop'), sp.get('fy', 0.5))
    bg = ImageEnhance.Brightness(bg).enhance(sp.get('dark', 0.78))
    cv = bg.convert('RGBA')
    im = Image.open(C.S + 'historias/red/' + sp['img'] + '.jpg').convert('RGB').crop(tuple(sp['crop']))
    hh = int(C.F.size * 1.45) + 30
    k = min(sp.get('maxw', 860) / im.width, (sp['ybot'] - sp['ytop'] - hh) / im.height)
    im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    top = sp['ybot'] - im.height - hh if sp.get('anchor') == 'bottom' else sp['ytop']
    y = C.hook(cv, top, sp['hook']) + 30
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), 30, fill=255)
    card = Image.new('RGBA', im.size, (0, 0, 0, 0)); card.paste(im, (0, 0), m)
    x = (1080 - card.width) // 2
    sh = Image.new('RGBA', cv.size, (0, 0, 0, 0)); sh.paste(Image.new('RGBA', card.size, (0, 0, 0, 200)), (x, y + 16), m)
    cv.alpha_composite(sh.filter(ImageFilter.GaussianBlur(26))); cv.alpha_composite(card, (x, y))
    cv.convert('RGB').save(out, quality=93)
if __name__ == '__main__':
    for i, sp in enumerate(json.load(open(sys.argv[1])), 1): build(sp, sys.argv[2] + '/foto_%02d.jpg' % i)
