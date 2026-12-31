import wave,numpy as np,json,sys
wav,rangos,out=sys.argv[1:4]
w=wave.open(wav); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype('float32')/32768
r=np.sqrt(np.convolve(x**2,np.ones(320)/320,'same'))[::160]; db=20*np.log10(r+1e-9)
P=json.load(open(rangos)); TH=-46; MINSIL=0.22; PAD=0.08; fr=0.01; O=[]
for a,b in P:
    i0,i1=int(a*100),int(b*100); v=db[i0:i1]>TH; isl=[];st=None
    for k,s in enumerate(v):
        if s and st is None: st=k
        if not s and st is not None: isl.append([st,k]); st=None
    if st is not None: isl.append([st,len(v)])
    m=[]
    for s,e in isl:
        if m and (s-m[-1][1])*fr<MINSIL: m[-1][1]=e
        else: m.append([s,e])
    m=[p for p in m if (p[1]-p[0])*fr>0.08]
    O.append([[round(a+max(s*fr-PAD,0),3),round(min(a+e*fr+PAD,b),3)] for s,e in m])
json.dump(O,open(out,'w')); print(json.dumps(O))
