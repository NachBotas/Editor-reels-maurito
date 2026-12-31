import wave,numpy as np,json,re,sys,difflib
from faster_whisper import WhisperModel
wav,frases,out=sys.argv[1:4]
w=wave.open(wav); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype('float32')/32768
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=4)
s,_=m.transcribe(x,language='es',word_timestamps=True,condition_on_previous_text=False)
W=[{'w':ww.word.strip(),'s':ww.start,'e':ww.end} for q in s for ww in q.words]
n=lambda t:re.sub(r'[^\w]','',t.lower().replace('.000','000'))
P=json.load(open(frases))
ref=[];own=[]
for k,p in enumerate(P):
    for t in p[2].split(): ref.append(n(t)); own.append(k)
hyp=[n(w['w']) for w in W]
sm=difflib.SequenceMatcher(None,ref,hyp,autojunk=False)
mp={}
for a,b,size in sm.get_matching_blocks():
    for i in range(size): mp[a+i]=b+i
R=[]
for k,p in enumerate(P):
    idx=[i for i in range(len(ref)) if own[i]==k]
    hit=[mp[i] for i in idx if i in mp]
    if not hit: R.append(None); continue
    R.append([W[min(hit)]['s'],W[max(hit)]['e']])
# fill gaps
for k in range(len(R)):
    if R[k] is None:
        a=R[k-1][1] if k else 0; b=next(r[0] for r in R[k+1:] if r)
        R[k]=[a,b]
json.dump({'words':W,'phr':R},open(out,'w'),ensure_ascii=False)
for p,r in zip(P,R): print('%6.2f %6.2f %s'%(r[0],r[1],p[2]))
