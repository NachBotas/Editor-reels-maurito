# Uso: render_lote.py carpeta [n1 n2 ...] -> renderiza carpeta/clips.json en fathom/clips/
# Cada clip: a, b, t (título), crop, w (archivo o lista de archivos de palabras), txt (texto corregido, opcional).
# Con txt: se alinea con las palabras del audio (difflib) y el clip se recorta a la primera/última palabra del texto.
import json, sys, subprocess, os, re, difflib
import unicodedata
def norm(x):  # sin tildes: whisper a veces escribe 'sabes' y el texto 'sabés'
    x=''.join(ch for ch in unicodedata.normalize('NFD',x.lower()) if unicodedata.category(ch)!='Mn')
    return re.sub(r'[^\w%]','',x)
def alinear(W, txt):
    T=txt.split(); a=[norm(w['w']) for w in W]; b=[norm(t) for t in T]
    sm=difflib.SequenceMatcher(None,a,b,autojunk=False); out=[None]*len(T)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal' or (tag=='replace' and i2-i1==j2-j1):
            for k in range(j2-j1): out[j1+k]=(W[i1+k]['s'],W[i1+k]['e'])
        elif tag=='replace':
            s0,e0=W[i1]['s'],W[i2-1]['e']; n=j2-j1
            for k in range(n): out[j1+k]=(s0+(e0-s0)*k/n, s0+(e0-s0)*(k+1)/n)
    # huecos: interpolar
    for j in range(len(T)):
        if out[j] is None:
            p=next((out[k] for k in range(j-1,-1,-1) if out[k]),None); q=next((out[k] for k in range(j+1,len(T)) if out[k]),None)
            s=p[1] if p else (q[0]-0.3 if q else 0); e=q[0] if q else s+0.3
            out[j]=(s, s+max(0.12,(e-s)/2))
    return [{'w':T[j],'s':round(out[j][0],2),'e':round(out[j][1],2)} for j in range(len(T))]

GAP=0.55   # silencio que se corta (s): más chico corta palabras
def cortar(src,W,crop,out):
    """Cortes de ritmo: deja solo los tramos donde se dicen las palabras del texto corregido
    (saca silencios, muletillas y repeticiones) y alterna un zoom suave para tapar el salto."""
    segs=[]
    for w in W:
        s,e=w['s']-0.15,w['e']+0.28   # margen generoso: whisper marca el final de la palabra antes de tiempo
        if segs and s-segs[-1][1]<GAP: segs[-1][1]=max(segs[-1][1],e)
        else: segs.append([s,e])
    segs=[x for x in segs if x[1]-x[0]>0.18]
    for i in range(1,len(segs)):
        if segs[i][0]<segs[i-1][1]: segs[i][0]=segs[i-1][1]
    fw,fh=[int(v) for v in subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip().split(',')[:2]]
    x,y,w_,h_=[int(v) for v in crop.split(',')]; cx,cy=x+w_/2,y+h_/2
    fc=[];ins=[];z=1.0;since=0;t=0;mp=[]; off=max(0,segs[0][0]-1)
    for i,(s,e) in enumerate(segs):
        if i>0 and since>=3.0: z=1.08 if z==1.0 else 1.0; since=0
        cw,ch=int(fw/z)//2*2,int(fh/z)//2*2; x0=int(cx*(1-1/z)); y0=int(cy*(1-1/z))
        zf=f',crop={cw}:{ch}:{x0}:{y0},scale={fw}:{fh}:flags=lanczos' if z!=1.0 else ''
        fc.append(f'[0:v]trim={s-off:.3f}:{e-off:.3f},setpts=PTS-STARTPTS{zf},setsar=1[v{i}]')
        fc.append(f'[0:a]atrim={s-off:.3f}:{e-off:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0,e-s-0.04):.3f}:d=0.04[a{i}]')
        ins.append(f'[v{i}][a{i}]'); mp.append((s,e,t)); t+=e-s; since+=e-s
    fc.append(''.join(ins)+f'concat=n={len(segs)}:v=1:a=1[v][a]')
    a1=segs[-1][1]+1
    out2=out.replace('.mp4','.mkv')
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{off:.3f}','-to',f'{a1:.3f}','-i',src,'-filter_complex',';'.join(fc),'-map','[v]','-map','[a]','-c:v','libx264','-crf','12','-preset','fast','-c:a','pcm_s16le','-ar','48000',out2],check=True)
    W2=[]
    for w in W:
        for s,e,t0 in mp:
            if s-0.001<=w['s']<=e:
                W2.append({'w':w['w'],'s':round(t0+w['s']-s,2),'e':round(t0+min(w['e'],e)-s,2)}); break
    return out2,W2,0.0,t

d=sys.argv[1]; solo=sys.argv[2:]
C=json.load(open(os.path.join(d,'clips.json')))
AQUI=os.path.dirname(os.path.abspath(__file__))
SALIDA=os.environ.get('SALIDA',os.path.join(os.path.dirname(os.path.abspath(d)),'clips'))
os.makedirs(SALIDA,exist_ok=True)
for c in C:
    if solo and c['n'] not in solo: continue
    fs=c['w'] if isinstance(c['w'],list) else [c['w']]
    W=[]
    for f in fs:
        X=json.load(open(os.path.join(d,f)))
        lo=X[0]['s'] if X else 0
        W=[w for w in W if w['s']<lo]+X
    W=sorted(W,key=lambda w:w['s'])
    a,b=c['a'],c['b']
    if c.get('txt'):
        Wc=[w for w in W if a-1.5<=w['s']<b+1.5]
        W=alinear(Wc,c['txt']); a=max(a-1.5,W[0]['s']-0.15); b=min(b+1.5,W[-1]['e']+0.45)
    src=os.path.join(d,'call.mp4')
    if c.get('txt') and not c.get('sin_cortes'):
        src,W,a,b=cortar(src,W,c['crop'],os.path.join(d,'cut_%s.mp4'%c['n']))
    wf=os.path.join(d,'w_final_%s.json'%c['n']); json.dump(W,open(wf,'w'),ensure_ascii=False)
    out=os.path.join(SALIDA,'%s_%s.mp4'%(os.path.basename(os.path.abspath(d)),c['n']))
    subprocess.run(['python3',os.path.join(AQUI,'clip_fathom.py'),'render',src,wf,str(round(a,2)),str(round(b,2)),c['t'],c['crop'],out],check=True)
    print('ok',c['n'],round(b-a,1),'s',flush=True)
