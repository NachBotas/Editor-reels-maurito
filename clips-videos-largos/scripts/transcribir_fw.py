# Transcribe una llamada completa con faster-whisper (palabras con tiempos) -> words.json
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
m = WhisperModel(__import__('os').environ.get('MOD','small'), device='cpu', compute_type='int8', cpu_threads=3)
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, info = m.transcribe(audio, language='es', word_timestamps=True, vad_filter=True, beam_size=1, condition_on_previous_text=False)
W = []
for s in segs:
    for w in s.words:
        W.append({'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)})
    json.dump(W, open(out, 'w'), ensure_ascii=False)
print('listo', out, len(W))
