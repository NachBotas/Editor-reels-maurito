"""Transcribe un audio o video con Whisper (corre en CPU).

  python herramientas/transcribir.py archivo.m4a [salida.txt] [--modelo small|medium]
"""
import sys, subprocess, tempfile, os
from transformers import pipeline
args = [x for x in sys.argv[1:] if not x.startswith('--')]
modelo = 'medium' if '--modelo' in sys.argv and sys.argv[sys.argv.index('--modelo') + 1] == 'medium' else 'small'
src = args[0]; dst = args[1] if len(args) > 1 else os.path.splitext(src)[0] + '_transcripcion.txt'
wav = tempfile.mktemp(suffix='.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ar', '16000', '-ac', '1', wav], check=True)
asr = pipeline('automatic-speech-recognition', model=f'openai/whisper-{modelo}', device='cpu')
r = asr(wav, generate_kwargs={'language': 'spanish'}, return_timestamps=True, chunk_length_s=30)
lines = [f"[{int(c['timestamp'][0] or 0)//60:02d}:{int(c['timestamp'][0] or 0)%60:02d}] {c['text'].strip()}" for c in r['chunks']]
open(dst, 'w', encoding='utf-8').write('\n'.join(lines)); print('listo:', dst)
