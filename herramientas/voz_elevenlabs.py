"""Genera la voz en off con ElevenLabs y los tiempos de cada palabra.

  python herramientas/voz_elevenlabs.py guion.txt salida/   [--voz AYsCmpDhPcHnzDaY1aUt] [--semilla 100]

Sale: salida/voz.mp3, salida/voz.wav (48 kHz) y salida/words.json  [{w, s, e}, ...]
La clave NO va en este archivo ni en el repo: la inyecta el proxy del entorno de Claude Code
(se cargó una vez con el formulario seguro). Por eso el encabezado lleva un valor de relleno.
Voz fija de los reels: Nahuel (argentina) = AYsCmpDhPcHnzDaY1aUt.
"""
import argparse, base64, json, pathlib, re, subprocess, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument('guion'); ap.add_argument('salida')
ap.add_argument('--voz', default='AYsCmpDhPcHnzDaY1aUt'); ap.add_argument('--semilla', type=int, default=100)
ap.add_argument('--modelo', default='eleven_multilingual_v2')
a = ap.parse_args()
out = pathlib.Path(a.salida); out.mkdir(parents=True, exist_ok=True)
texto = pathlib.Path(a.guion).read_text(encoding='utf-8').strip()
body = {'text': texto, 'model_id': a.modelo, 'seed': a.semilla,
        'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True}}
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{a.voz}/with-timestamps?output_format=mp3_44100_128',
                             data=json.dumps(body).encode(), headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
j = json.load(urllib.request.urlopen(req))
(out / 'voz.mp3').write_bytes(base64.b64decode(j['audio_base64']))
al = j['alignment']; chars, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
words, cur = [], None
for c, s, e in zip(chars, st, en):
    if c.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {'w': c, 's': round(s, 3), 'e': round(e, 3)}
    else: cur['w'] += c; cur['e'] = round(e, 3)
if cur: words.append(cur)
(out / 'words.json').write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'voz.mp3'), '-ar', '48000', '-ac', '2', str(out / 'voz.wav')], check=True)
print(len(words), 'palabras ·', words[-1]['e'], 's ·', len(texto), 'caracteres gastados')
