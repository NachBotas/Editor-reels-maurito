# Uso: ventanas_fw.py video.mp4 a-b a-b ...  -> w_<a>.json con tiempos absolutos
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
MOD=__import__('os').environ.get('MOD','small')
m = WhisperModel(MOD, device='cpu', compute_type='int8', cpu_threads=4)
src = sys.argv[1]
for ab in sys.argv[2:]:
    a, b = [float(x) for x in ab.split('-')]
    raw = subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-to',str(b),'-i',src,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language='es', word_timestamps=True, vad_filter=True, beam_size=1, condition_on_previous_text=False)
    W = [{'w': w.word.strip(), 's': round(a + w.start, 2), 'e': round(a + w.end, 2)} for s in segs for w in s.words]
    json.dump(W, open(('w_%d' % a)+('_'+MOD if MOD!='small' else '')+'.json', 'w'), ensure_ascii=False)
    print('ok', ab, len(W), flush=True)
