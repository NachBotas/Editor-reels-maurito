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
        elif tag=='replace' and i2-i1>j2-j1:
            # más palabras oídas que escritas (se sacó algo en el medio): emparejar cada palabra
            # escrita con la oída más parecida, en orden; si ninguna se parece, queda sin tiempo
            A_=a[i1:i2]; B_=b[j1:j2]; m,n=len(A_),len(B_)
            sim=[[difflib.SequenceMatcher(None,B_[y],A_[x]).ratio() for x in range(m)] for y in range(n)]
            D=[[0.0]*(m+1) for _ in range(n+1)]; P=[[0]*(m+1) for _ in range(n+1)]
            for y in range(1,n+1):
                for x in range(0,m+1):
                    D[y][x]=-1e9
                    if x>=y:
                        o1=D[y][x-1] if x-1>=y else -1e9          # saltear palabra oída
                        o2=D[y-1][x-1]+sim[y-1][x-1]               # emparejar
                        D[y][x],P[y][x]=(o2,1) if o2>=o1 else (o1,0)
            x=m
            for y in range(n,0,-1):
                while P[y][x]==0: x-=1
                if sim[y-1][x-1]>=0.5: out[j1+y-1]=(W[i1+x-1]['s'],W[i1+x-1]['e'])
                x-=1
        elif tag=='replace':
            s0,e0=W[i1]['s'],W[i2-1]['e']; n=j2-j1
            for k in range(n): out[j1+k]=(s0+(e0-s0)*k/n, s0+(e0-s0)*(k+1)/n)
    # huecos: interpolar
    for j in range(len(T)):
        if out[j] is None:
            p=next((out[k] for k in range(j-1,-1,-1) if out[k]),None); q=next((out[k] for k in range(j+1,len(T)) if out[k]),None)
            s=p[1] if p else (q[0]-0.3 if q else 0); e=q[0] if q else s+0.3
            out[j]=(s, s+min(0.45,max(0.12,(e-s)/2)))  # palabra no reconocida: no estirarla sobre lo que se sacó
    return [{'w':T[j],'s':round(out[j][0],2),'e':round(out[j][1],2)} for j in range(len(T))]

import numpy as np
def voz(src,a,b):
    """Energía real del audio cada 10 ms (dB) entre a y b del original."""
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',src,'-vn','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True)
    x=np.frombuffer(r.stdout,dtype=np.float32); n=len(x)//160
    db=20*np.log10(np.sqrt((x[:n*160].reshape(n,160)**2).mean(1))+1e-9)
    return db
def ritmo(src,W,Wc):
    """Tramos ajustados al audio real: empiezan y terminan donde hay voz de verdad,
    nunca adentro de una palabra, y las pausas entre frases quedan cortas."""
    A=W[0]['s']-1.0; B=W[-1]['e']+1.5
    db=voz(src,A,B); fr=lambda t:min(len(db)-1,max(0,int((t-A)*100)))
    piso=np.percentile(db,15); thr=max(piso+12,np.percentile(db,60)-22)
    on=db>thr
    # tapar huecos de menos de 90 ms (consonantes, respiraciones cortas dentro de la palabra)
    i=0
    while i<len(on):
        if not on[i]:
            j=i
            while j<len(on) and not on[j]: j+=1
            if 0<i and j<len(on) and j-i<9: on[i:j]=True
            i=j
        else: i+=1
    tod=sorted(Wc,key=lambda w:w['s'])
    def sig(t):  # inicio de la próxima palabra dicha (aunque no esté en el texto)
        return min([w['s'] for w in tod if w['s']>t+0.05]+[B])
    def ant(t):
        return max([w['e'] for w in tod if w['e']<t-0.05]+[A])
    segs=[]   # [inicio, fin, rango donde puede ir el corte de inicio, rango del corte de fin]
    for iw,w in enumerate(W):
        s,e=w['s'],w['e']; nx=sig(w['s']); pv=ant(w['e'])
        # primera y última palabra del clip: que terminen enteras aunque la transcripción las ubique mal
        if iw==len(W)-1: nx=max(nx,sig(w['e']+0.4))
        if iw==0: pv=min(pv,ant(w['s']-0.4))
        k=fr(e)                      # estirar el final hasta que termine la voz real
        lim=fr(min(nx-0.02,e+0.9))
        while k<lim and on[k]: k+=1
        e=max(e,A+k/100)
        if iw==len(W)-1:             # la última palabra: esperar a que la voz se apague del todo (colas suaves)
            k=fr(e); lim=fr(min(nx-0.02,e+0.5))
            while k<lim and db[k]>piso+6: k+=1
            e=max(e,A+k/100)
        k=fr(s)                      # y el inicio hasta donde arranca la voz
        lim=fr(max(pv+0.02,s-0.5))
        while k>lim and on[k-1]: k-=1
        s=min(s,A+k/100)
        if iw==0:                    # la primera: arrancar donde empieza de verdad la voz
            k=fr(s); lim=fr(max(pv+0.02,s-0.3))
            while k>lim and db[k-1]>piso+6: k-=1
            s=min(s,A+k/100)
        # aire chico, pero nunca metiéndose en la palabra de al lado (cuando se habla de corrido)
        s2=max(s-0.08,min(s,pv+0.01)); e2=min(e+0.12,max(e,nx-0.01))
        rs=(max(pv+0.01,s2-0.1),w['s']); re_=(max(w['e'],e-0.03),max(e2,nx-0.01) if nx-e2<0.15 else e2+0.1)
        if segs and s2-segs[-1][1]<0.25: segs[-1][1]=max(segs[-1][1],e2); segs[-1][3]=re_
        else: segs.append([s2,e2,rs,re_])
    for i in range(1,len(segs)):
        if segs[i][0]<segs[i-1][1]: segs[i][0]=segs[i-1][1]
    # silencios largos DENTRO de un tramo (la transcripción a veces estira una palabra sobre la pausa)
    out=[]
    for s,e,rs,re_ in segs:
        a=fr(s); b=fr(e); k=a; cur=s; rcur=rs
        while k<b:
            if not on[k]:
                j=k
                while j<b and not on[j]: j+=1
                if j-k>=35 and k>a and j<b:          # pausa de 0,35 s o más con voz a los dos lados
                    t1=A+k/100+0.12; t0=A+j/100-0.08
                    out.append([cur,t1,rcur,(t1-0.1,t1+0.1)]); cur=t0; rcur=(t0-0.1,t0+0.1)
                k=j
            else: k+=1
        out.append([cur,e,rcur,re_])
    # llevar cada corte al punto más silencioso dentro de su rango (el hueco entre dos palabras)
    def hueco(t,r):
        i0,i1=fr(min(t,r[0])),fr(max(t,r[1]))
        return A+(i0+int(np.argmin(db[i0:i1+1])))/100 if i1>i0 else t
    out=[[hueco(x,rx),hueco(y,ry)] for x,y,rx,ry in out]
    for i in range(1,len(out)):
        if out[i][0]<out[i-1][1]: out[i][0]=out[i-1][1]
    return [x for x in out if x[1]-x[0]>0.15]

GAP=0.55   # silencio que se corta (s): más chico corta palabras
def cortar(src,W,crop,out,Wc=None):
    """Cortes de ritmo: deja solo los tramos donde se dicen las palabras del texto corregido
    (saca silencios, muletillas y repeticiones) y alterna un zoom suave para tapar el salto."""
    segs=ritmo(src,W,Wc) if Wc else []
    for w in ([] if Wc else W):
        s,e=w['s']-0.15,w['e']+0.28   # margen generoso: whisper marca el final de la palabra antes de tiempo
        if segs and s-segs[-1][1]<GAP: segs[-1][1]=max(segs[-1][1],e)
        else: segs.append([s,e])
    segs=[x for x in segs if x[1]-x[0]>0.18]
    for i in range(1,len(segs)):
        if segs[i][0]<segs[i-1][1]: segs[i][0]=segs[i-1][1]
    fw,fh=[int(v) for v in subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip().split(',')[:2]]
    x,y,w_,h_=[int(v) for v in crop.split(',')]; cx,cy=x+w_/2,y+h_/2
    # Se renderiza por tandas de tramos cercanos: un solo filtro con muchos tramos lejanos
    # guarda en memoria todos los cuadros del medio y se queda sin RAM.
    z=1.0;since=0;t=0;mp=[];zs=[]
    for i,(s,e) in enumerate(segs):
        if i>0 and since>=3.0: z=1.08 if z==1.0 else 1.0; since=0
        zs.append(z); mp.append((s,e,t)); t+=e-s; since+=e-s
    grupos=[[0]]
    for i in range(1,len(segs)):
        g=grupos[-1]
        if len(g)>=8 or segs[i][1]-segs[g[0]][0]>40: grupos.append([i])
        else: g.append(i)
    out2=out.replace('.mp4','.mkv'); partes=[]
    for gi,g in enumerate(grupos):
        off=max(0,segs[g[0]][0]-1); fc=[];ins=[]
        for k,i in enumerate(g):
            s,e=segs[i]; z=zs[i]
            cw,ch=int(fw/z)//2*2,int(fh/z)//2*2; x0=int(cx*(1-1/z)); y0=int(cy*(1-1/z))
            zf=f',crop={cw}:{ch}:{x0}:{y0},scale={fw}:{fh}:flags=lanczos' if z!=1.0 else ''
            fc.append(f'[0:v]trim={s-off:.3f}:{e-off:.3f},setpts=PTS-STARTPTS{zf},setsar=1[v{k}]')
            fc.append(f'[0:a]atrim={s-off:.3f}:{e-off:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={0.06 if i==0 else 0.02},afade=t=out:st={max(0,e-s-(0.12 if i==len(segs)-1 else 0.04)):.3f}:d={0.12 if i==len(segs)-1 else 0.04}[a{k}]')
            ins.append(f'[v{k}][a{k}]')
        fc.append(''.join(ins)+f'concat=n={len(g)}:v=1:a=1[v][a]')
        pp=out2.replace('.mkv','_p%02d.mkv'%gi); partes.append(pp)
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{off:.3f}','-to',f'{segs[g[-1]][1]+1:.3f}','-i',src,'-filter_complex',';'.join(fc),'-map','[v]','-map','[a]','-c:v','libx264','-crf','12','-preset','fast','-c:a','pcm_s16le','-ar','48000',pp],check=True)
    if len(partes)==1: os.replace(partes[0],out2)
    else:
        lst=out2+'.txt'; open(lst,'w').write(''.join("file '%s'\n"%os.path.abspath(pp) for pp in partes))
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-c','copy',out2],check=True)
        for pp in partes: os.remove(pp)
        os.remove(lst)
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
        src,W,a,b=cortar(src,W,c['crop'],os.path.join(d,'cut_%s.mp4'%c['n']),Wc if os.environ.get('RITMO','1')=='1' else None)
    wf=os.path.join(d,'w_final_%s.json'%c['n']); json.dump(W,open(wf,'w'),ensure_ascii=False)
    out=os.path.join(SALIDA,'%s_%s.mp4'%(os.path.basename(os.path.abspath(d)),c['n']))
    subprocess.run(['python3',os.path.join(AQUI,'clip_fathom.py'),'render',src,wf,str(round(a,2)),str(round(b,2)),c['t'],c['crop'],out],check=True,env=dict(os.environ,BN='1') if c.get('bn') else None)
    vel=float(os.environ.get('VEL','1.1'))   # Nacho: todo a 1,1x, sin perder palabras (atempo no cambia el tono)
    if vel!=1.0:
        tmp=out.replace('.mp4','_vel.mp4')
        subprocess.run(['ffmpeg','-v','error','-y','-i',out,'-filter_complex',f'[0:v]setpts=PTS/{vel}[v];[0:a]atempo={vel}[a]','-map','[v]','-map','[a]',
            '-r','30','-c:v','libx264','-crf','18','-preset','medium','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',tmp],check=True)
        os.replace(tmp,out)
    print('ok',c['n'],round((b-a)/vel,1),'s',flush=True)
