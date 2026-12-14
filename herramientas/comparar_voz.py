"""Compara la voz de un audio contra otros (huella de voz con SpeechBrain ECAPA). Sirve para detectar qué voz de ElevenLabs usa un reel.

  python herramientas/comparar_voz.py referencia.wav candidato1.mp3 candidato2.mp3 ...
Parecido: > 0,70 muy probable misma voz · 0,50–0,70 parecida · < 0,40 distinta.
"""
import sys, subprocess, numpy as np, torch
from speechbrain.inference.speaker import EncoderClassifier
enc = EncoderClassifier.from_hparams(source='speechbrain/spkrec-ecapa-voxceleb', savedir='/tmp/ecapa')
def load(p): return torch.from_numpy(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy())
def emb(w):
    seg = [w[i:i + 64000] for i in range(0, max(1, len(w) - 32000), 48000)] or [w]
    e = torch.stack([enc.encode_batch(s.unsqueeze(0)).squeeze() for s in seg if len(s) > 16000]).mean(0); return e / e.norm()
ref = emb(load(sys.argv[1]))
for c in sorted(sys.argv[2:], key=lambda c: -float(ref @ emb(load(c)))): print(round(float(ref @ emb(load(c))), 3), c)
