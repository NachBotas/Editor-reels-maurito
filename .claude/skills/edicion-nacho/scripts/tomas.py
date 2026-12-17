import subprocess, re, json, soundfile as sf, numpy as np
from transformers import pipeline
log = subprocess.run(['ffmpeg','-hide_banner','-i','audio16.wav','-af','silencedetect=n=-35dB:d=0.45','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',log)]
x,sr=sf.read('audio16.wav'); dur=len(x)/sr
segs=[]; cur=0.0
for s,e in zip(st,en+[dur]):
    if s-cur>0.3: segs.append((max(0,cur-0.05),min(dur,s+0.05)))
    cur=e
if dur-cur>0.3: segs.append((cur-0.05,dur))
asr=pipeline('automatic-speech-recognition',model='openai/whisper-small',device='cpu')
out=[]
for i,(a,b) in enumerate(segs):
    seg=x[int(a*sr):int(b*sr)].astype(np.float32)
    if len(seg)<sr*0.4: continue
    r=asr({'raw':seg,'sampling_rate':sr},generate_kwargs={'language':'spanish'},return_timestamps='word')
    words=[{'w':c['text'].strip(),'s':round(a+(c['timestamp'][0] or 0),2),'e':round(a+(c['timestamp'][1] or c['timestamp'][0] or 0),2)} for c in r['chunks']]
    out.append({'i':len(out),'a':round(a,2),'b':round(b,2),'text':r['text'].strip(),'words':words})
    print('%3d %7.2f-%7.2f %s'%(len(out)-1,a,b,r['text'].strip()[:150]),flush=True)
json.dump(out,open('tomas.json','w'),ensure_ascii=False)
print('FIN')
