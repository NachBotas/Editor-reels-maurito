"""Busca y baja efectos de sonido libres de Openverse (api.openverse.org; la mayoría vienen de Freesound).

Uso:
  python3 -I herramientas/buscar_sfx_openverse.py "whoosh"                 # lista resultados
  python3 -I herramientas/buscar_sfx_openverse.py "whoosh" --bajar 6 --dest sfx_openverse/
Opciones: --max-seg 2.5 (duración máxima), --licencias cc0 (por defecto cc0; con "cc0,by" hay que dar crédito a los CC-BY).

Cada sonido bajado queda en WAV 48 kHz con el pico a -3 dB y se anota en creditos.txt (título, autor, licencia, link).
También marca cuántos golpes tiene: a Nacho no le gustan los efectos que suenan 2-3 veces seguidas.
Openverse sin clave: máximo 20 resultados por búsqueda y límite de pedidos (si devuelve "throttled", esperar un minuto).
"""
import argparse, json, os, subprocess, sys, urllib.parse, urllib.request

import numpy as np

UA = {'User-Agent': 'reel-editor/1.0'}


CRED = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'trabajo', 'openverse_credenciales.json')


def token():
    """Si hay clave registrada (herramientas/registrar_openverse.sh), pide un token (dura 12 h); si no, va sin clave."""
    if not os.path.exists(CRED): return None
    c = json.load(open(CRED))
    if 'client_id' not in c: return None
    data = urllib.parse.urlencode({'grant_type': 'client_credentials', 'client_id': c['client_id'], 'client_secret': c['client_secret']}).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request('https://api.openverse.org/v1/auth_tokens/token/', data=data, headers=UA), timeout=60) as r:
            return json.loads(r.read())['access_token']
    except Exception as e:
        print('(no se pudo usar la clave, sigo sin clave: %s)' % e); return None


def get(url, auth=None):
    h = dict(UA)
    if auth: h['Authorization'] = 'Bearer ' + auth
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r:
        return r.read()


def golpes(path):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, dtype=np.float32)
    if not len(x): return 0
    w = 160; env = np.array([np.abs(x[i:i + w]).max() for i in range(0, len(x) - w, w)])
    thr = env.max() * 0.35; n = 0; below = 5
    for v in env:
        if v < thr * 0.5: below += 1
        if v >= thr and below >= 5: n += 1; below = 0
        elif v >= thr: below = 0
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('q'); ap.add_argument('--bajar', type=int, default=0); ap.add_argument('--dest', default='sfx_openverse')
    ap.add_argument('--max-seg', type=float, default=2.5); ap.add_argument('--licencias', default='cc0')
    a = ap.parse_args()
    tk = token()
    url = 'https://api.openverse.org/v1/audio/?' + urllib.parse.urlencode({'q': a.q, 'license': a.licencias, 'page_size': 50 if tk else 20})
    j = json.loads(get(url, tk))
    if 'results' not in j: sys.exit(j)
    res = [r for r in j['results'] if r.get('duration') and r['duration'] <= a.max_seg * 1000]
    print('%d resultados, %d de hasta %.1f s' % (j.get('result_count', 0), len(res), a.max_seg))
    for i, r in enumerate(res):
        print('%2d  %-45s %4.1fs  %-4s %s' % (i, r['title'][:45], r['duration'] / 1000, r['license'], r.get('creator', '')[:20]))
    if not a.bajar: return
    os.makedirs(a.dest, exist_ok=True)
    cred = open(os.path.join(a.dest, 'creditos.txt'), 'a')
    for r in res[:a.bajar]:
        name = ''.join(c if c.isalnum() else '_' for c in r['title'].lower())[:40].strip('_') or r['id'][:8]
        tmp = os.path.join(a.dest, name + '.src'); out = os.path.join(a.dest, name + '.wav')
        open(tmp, 'wb').write(get(r['url']))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ar', '48000', '-ac', '2', '-af', 'afade=t=in:d=0.008', out], check=True)
        os.remove(tmp)
        peak = float(subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
                     .stderr.split('max_volume: ')[1].split(' dB')[0])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-af', 'volume=%.1fdB' % (-3 - peak), out + '.tmp.wav'], check=True)
        os.replace(out + '.tmp.wav', out)
        g = golpes(out)
        print('bajado %-40s golpes: %d%s' % (name, g, '  <- varios golpes, no usar' if g > 1 else ''))
        cred.write('%s | %s | %s | %s | %s\n' % (name, r['title'], r.get('creator', ''), r['license'].upper(), r.get('foreign_landing_url', r['url'])))


if __name__ == '__main__':
    main()
