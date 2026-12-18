# Tapado final: lee la captura línea por línea (burbujas oscuras y comprobantes claros) y pone cajas rojas.
# Uso: python3 herramientas/tapar_datos.py captura.jpg salida.jpg config.json NOMBRE
# config.json (privado, en trabajo/): {"surnames": [apellidos a tapar], "img": {NOMBRE: {"cards": [[x0,x1]], "boxes": [[x0,y0,x1,y1]], "codes": true}}}
# Tapa con cajas finitas rojo apagado: apellidos, mails (deja 2 letras + dominio), teléfonos (últimos 4), CUIT/CUIL/CBU/CVU,
# cuentas, N° de operación, códigos y nombres de empresas (Prestigio Pagos, Abunda Prospera...). Los montos quedan visibles.
# Requiere tesseract-ocr y tesseract-ocr-spa (apt).
import sys, json, re, subprocess, csv, io
import numpy as np
from PIL import Image, ImageDraw
src, out, cfgj, name = sys.argv[1:5]
cfg = json.load(open(cfgj)); C = cfg.get('img', {}).get(name, {})
SUR = [s.lower().strip('.') for s in cfg['surnames'] + C.get('surnames', [])]
KEEP = [s.lower() for s in C.get('keep', [])]
im = Image.open(src).convert('RGB'); G = np.asarray(im.convert('L')).astype(int); H, Wd = G.shape
TMP = '/tmp/_tapar_%s.png' % name
boxes = []; log = []

def segment(x0, x1, mode):
    sub = G[:, x0:x1]
    if mode == 'dark': okrow = (sub < 75).mean(axis=1) > 0.5; ink = sub > 115
    else: okrow = (sub > 200).mean(axis=1) > 0.55; ink = sub < 175
    inkrow = (ink.sum(axis=1) >= 2) & okrow
    res = []; y = 0
    while y < H:
        if inkrow[y]:
            a = y
            while y < H and (inkrow[y] or (y + 1 < H and inkrow[y + 1])): y += 1
            if 7 <= y - a <= 70: res.append((a, y))
        y += 1
    out = []
    for a, b in res:
        cols = np.where(ink[a:b].any(axis=0))[0]
        # cortar en grupos separados por huecos grandes (texto vs. hora / íconos)
        groups = []; s = cols[0]; p = cols[0]
        for c in cols[1:]:
            if c - p > 2.2 * (b - a): groups.append((s, p)); s = c
            p = c
        groups.append((s, p))
        for s, p in groups:
            if p - s < 6: continue
            out.append((a, b, x0 + s, x0 + p))
    return out

def ocr(a, b, xs, xe, mode):
    crop = im.crop((max(0, xs - 6), max(0, a - 3), min(Wd, xe + 6), min(H, b + 3))).convert('L')
    if mode == 'dark':
        from PIL import ImageOps; crop = ImageOps.invert(crop)
    sc = 3 if b - a < 30 else 2
    crop = crop.resize((crop.width * sc, crop.height * sc), Image.LANCZOS); crop.save(TMP)
    r = subprocess.run(['tesseract', TMP, '-', '--psm', '7', '-l', 'spa+eng', 'tsv'], capture_output=True, text=True).stdout
    ws = []
    for row in csv.DictReader(io.StringIO(r), delimiter='\t', quoting=csv.QUOTE_NONE):
        t = (row.get('text') or '').strip()
        if not t: continue
        ws.append(dict(t=t, x=max(0, xs - 6) + int(row['left']) / sc, w=int(row['width']) / sc))
    return ws

def chars(w, i, j):
    n = max(len(w['t']), 1); cw = w['w'] / n
    return w['x'] + cw * i, w['x'] + cw * j

def last_digits(seq, add, need=4):
    for w in reversed(seq):
        idx = [m.start() for m in re.finditer(r'[0-9]', w['t'])]
        if not idx: continue
        if len(idx) >= need:
            x0, x1 = chars(w, idx[-need], idx[-1] + 1); add(x0, x1); return
        x0, x1 = chars(w, idx[0], idx[-1] + 1); add(x0, x1); need -= len(idx)

def is_amount(t): return bool(re.search(r'\d[.,]\d{3}', t)) or '$' in t or re.search(r'(USD|usd|CLP|ARS|PYG|DOP)', t)

def rules(a, b, ws, prev, mode):
    t = ' '.join(w['t'] for w in ws); act = []
    def add(x0, x1): boxes.append((x0, a, x1, b))
    if not ws: return
    f = ws[0]['t'].upper()
    if mode == 'light':
        if re.match(r'^(CUIT|CUIL|CU1T|CUlT|CBU|CVU|C8U|CUT|CVL|CUI)', f):
            last_digits(ws, add); act.append('label-ult4'); log.append('%d %s | %s' % (a, act, t)); return
        if re.match(r'^CA$', f) or re.match(r'^CA\s*(\$|USD)', t):
            last_digits(ws, add); act.append('cuenta-ult4'); log.append('%d %s | %s' % (a, act, t)); return
        if re.search(r'(operaci|identificaci|COELSA|comprobante)', prev, re.I) and not re.search(r'(operaci|identificaci|COELSA|Mago)', t, re.I):
            v = ws[-1]
            if re.search('[A-Za-z]', v['t']) and len(v['t']) >= 8:
                x0, x1 = chars(v, int(len(v['t']) * 0.45), len(v['t'])); add(x0, x1); act.append('valor-mitad')
            else: last_digits(ws, add); act.append('valor-ult4')
            log.append('%d %s | %s' % (a, act, t)); return
    low = [w['t'].lower() for w in ws]
    for k, w in enumerate(ws):
        if low[k].startswith('prestigio') or low[k] in ('electro',) or (low[k] == 'pago' and k + 1 < len(ws) and low[k + 1].startswith('virtual')):
            add(w['x'], ws[-1]['x'] + ws[-1]['w']); act.append('empresa'); break
        if low[k].startswith('abunda') or low[k].startswith('prospera'):
            e = k
            while e + 1 < len(ws) and re.match(r'^(prospera|llc)', low[e + 1]): e += 1
            add(w['x'], ws[e]['x'] + ws[e]['w']); act.append('empresa')
    for k, w in enumerate(ws):
        pl = low[k - 1].strip('.,:') if k else ''
        if low[k].startswith('ecom') or (low[k].startswith('e..') and pl.startswith('gonz')):
            add(w['x'], w['x'] + w['w']); act.append('ecom')
        vi = low[k].find('vexi')
        if vi >= 0:
            e = len(w['t'].rstrip('.,:;|'))
            if e > vi + 4: x0, x1 = chars(w, vi + 3.65, e + 0.5); add(x0, x1); act.append('vexicom')
        if low[k] == 'growing':
            x0, x1 = chars(w, 4, len(w['t'])); e = x1
            if k + 1 < len(ws) and low[k + 1].strip('.,') == 'ml': e = ws[k + 1]['x'] + ws[k + 1]['w']
            add(x0, e); act.append('growing')
        if low[k] == 'del' and pl == 'crecimiento' and k + 1 < len(ws) and low[k + 1].strip('.,') == 'ml':
            add(w['x'], ws[k + 1]['x'] + ws[k + 1]['w']); act.append('growing')
    for k, w in enumerate(ws):
        tt = w['t']; tl = tt.lower().strip('.,:;()~@')
        if tl in KEEP: continue
        dm = re.search(r'(gmail|hotmail|yahoo|outlook|icloud)\.', tt)
        if dm and '@' not in tt and dm.start() > 3:
            x0, x1 = chars(w, 2, dm.start() - 1); add(x0, x1); act.append('mail'); continue
        if re.search(r'[A-Za-z0-9._\-]{2}@[A-Za-z0-9]', tt):
            at = tt.index('@'); x0, x1 = chars(w, 2, at); add(x0, x1); act.append('mail'); continue
        if tl and any(tl == s or (len(s) >= 5 and (tl.startswith(s) or s in tl)) for s in SUR):
            add(w['x'], w['x'] + w['w']); act.append('apellido'); continue
        if is_amount(tt) and not tt.startswith('+'): continue
        if mode == 'dark' and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', tt) and re.fullmatch(r'\d[\d\-]+\d', tt) and len(re.sub(r'\D', '', tt)) >= 7 and '-' in tt:
            idx = [m.start() for m in re.finditer(r'\d', tt)][-4]; x0, x1 = chars(w, idx, len(tt)); add(x0, x1); act.append('tel-guion'); continue
        dg = re.sub(r'\D', '', tt)
        if len(dg) == 11 and dg[:2] in ('20', '23', '24', '27', '30', '33') and not tt.startswith('+') and not tt.startswith('0'):
            last_digits([w], add); act.append('cuit-ult4'); continue
        if len(dg) >= 9 and (tt.startswith('+') or tt.startswith('0') or (mode == 'dark' and len(dg) >= 10)):
            # teléfono pegado: últimos 4 dígitos
            idx = [m.start() for m in re.finditer(r'\d', tt)][-4]; x0, x1 = chars(w, idx, len(tt)); add(x0, x1); act.append('tel'); continue
        if re.search(r'\d{1,2}/\d{1,2}/\d{2,4}', tt) or re.search(r'\d{1,2}:\d{2}', tt): continue
        if len(dg) >= 7 and mode == 'light' and not re.search(r'[a-z]{3}', tt): last_digits([w], add); act.append('num-ult4'); continue
        if re.fullmatch(r'\d{6}\.?', tt) and C.get('codes'): add(w['x'], w['x'] + w['w']); act.append('codigo'); continue
        if len(tt) >= 10 and re.fullmatch(r'[A-Za-z0-9\-_]+', tt) and len(dg) >= 2 and re.search('[A-Za-z]', tt) and (mode == 'light' or (re.search('[a-z]', tt) and re.search('[A-Z]', tt))):
            add(w['x'], w['x'] + w['w']); act.append('id'); continue
    # teléfono partido en grupos: +54 9 3518 10-6506 / +51 986 188 354
    pi = [k for k, w in enumerate(ws) if re.fullmatch(r'\+\d{1,3}', w['t'])]
    if pi:
        seq = [w for w in ws[pi[0] + 1:] if re.fullmatch(r'[\d\-]+', w['t'])]
        need = 4
        for w in reversed(seq):
            idx = [m.start() for m in re.finditer(r'\d', w['t'])]
            if len(idx) >= need: x0, x1 = chars(w, idx[-need], len(w['t'])); add(x0, x1); break
            add(w['x'], w['x'] + w['w']); need -= len(idx)
        act.append('tel-grupos')
    log.append('%d %s | %s' % (a, act, t))

for mode, x0, x1 in [('dark', 120, min(Wd, 1050))] + [('light', r[0], r[1]) for r in C.get('cards', [[140, 600], [150, 990]])]:
    prev = ''
    for a, b, xs, xe in segment(x0, x1, mode):
        ws = ocr(a, b, xs, xe, mode)
        rules(a, b, ws, prev, mode); prev = ' '.join(w['t'] for w in ws)
for bx in C.get('boxes', []): boxes.append(tuple(bx))
import os as _os
_g = _os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(src))), 'ocr', name + '.json')
if _os.path.exists(_g):
    for w in json.load(open(_g)):
        tl = w['t'].lower(); vi = tl.find('vexi'); e = len(w['t'].rstrip('.,:;|'))
        if vi >= 0 and e > vi + 4:
            cw = w['w'] / max(len(w['t']), 1)
            boxes.append((w['x'] + cw * (vi + 3.65), w['y'] - 2, w['x'] + cw * (e + 0.5), w['y'] + w['h'] + 2)); log.append('global vexicom %s' % w['t'])
import os
names = sorted(os.listdir(os.path.dirname(os.path.abspath(src))))
COL = (168, 74, 70)
d = ImageDraw.Draw(im)
for (x0, y0, x1, y1) in boxes:
    d.rounded_rectangle((x0 - 2, y0 - 1, x1 + 2, y1 + 1), radius=3, fill=COL)
im.save(out, quality=95)
open(out + '.log', 'w').write('\n'.join(log))
print(name, len(boxes))
