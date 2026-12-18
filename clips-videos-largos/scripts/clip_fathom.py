"""Clips de llamadas (Fathom/Meet) con el formato "título arriba + video en franja + subtítulos amarillos".

Paso 1 — palabras con tiempos de un tramo (para elegir el corte exacto):
  python clip_fathom.py palabras video.mp4 INICIO FIN salida.json
Paso 2 — render:
  python clip_fathom.py render video.mp4 palabras.json INICIO FIN "Título con *clave*" CROP salida.mp4
  CROP = x,y,w,h del recuadro de la persona en el video original.
Medidas copiadas de la referencia (1080x1920): título en y≈550-593, blanco + clave amarilla #F8ED04;
video en franja y=622-1297; subtítulos amarillos itálica con borde negro centrados en y≈1260; voz a -14 LUFS.
"""
import os, sys, json, subprocess, tempfile, re

def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60; return f"{h}:{m:02d}:{s:05.2f}"

def palabras(src, a, b, out):
    from transformers import pipeline
    wav=tempfile.mktemp(suffix='.wav')
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',src,'-ar','16000','-ac','1',wav],check=True)
    asr=pipeline('automatic-speech-recognition',model='openai/whisper-small',device='cpu')
    r=asr(wav,generate_kwargs={'language':'spanish'},return_timestamps='word',chunk_length_s=30)
    W=[{'w':c['text'].strip(),'s':round(a+(c['timestamp'][0] or 0),2),'e':round(a+(c['timestamp'][1] or c['timestamp'][0] or 0),2)} for c in r['chunks'] if c['text'].strip()]
    json.dump(W,open(out,'w'),ensure_ascii=False,indent=0)
    print(' '.join(f"{w['w']}@{w['s']:.1f}" for w in W))

def render(src, wjson, a, b, titulo, crop, out):
    W=[w for w in json.load(open(wjson)) if w['s']>=a-0.05 and w['s']<b]
    x,y,w,h=[int(v) for v in crop.split(',')]
    # franja: ancho 1080, alto según la proporción del recorte (máx 675, como la referencia)
    R=1080/675
    if w/h<R: nh=int(w/R); y+=(h-nh)//2; h=nh
    BH=int(round(1080*h/w/2))*2; SUBY=622+BH-38
    # subtítulos: grupos de 2-3 palabras, cortando en pausas o puntuación
    grupos=[]; g=[]
    for i,p in enumerate(W):
        g.append(p)
        pausa = i+1<len(W) and W[i+1]['s']-p['e']>0.35
        if len(g)>=3 or (len(g)>=2 and (pausa or re.search(r'[.,?!]$',p['w']))) or i==len(W)-1:
            grupos.append(g); g=[]
    # título: una línea a 58 px; si no entra, achica hasta 50 y si igual no entra, dos líneas
    from PIL import ImageFont
    plano=titulo.replace('*','')
    def ancho(t,sz): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',sz).getlength(t)
    TS=58
    while TS>50 and ancho(plano,TS)>990: TS-=2
    if ancho(plano,TS)>990:
        TS=58; pal=titulo.split(' '); best=None
        for k in range(1,len(pal)):
            l1=' '.join(pal[:k]).replace('*',''); l2=' '.join(pal[k:]).replace('*','')
            m=max(ancho(l1,TS),ancho(l2,TS))
            if best is None or m<best[0]: best=(m,k)
        titulo=' '.join(pal[:best[1]])+'\\N'+' '.join(pal[best[1]:])
        TY=571-34
    else: TY=571
    tit=re.sub(r'\*(.+?)\*', r'{\\c&H0004EDF8&}\1{\\c&H00FFFFFF&}', titulo)
    tit=f'{{\\fs{TS}}}'+tit
    ass=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: T,Inter SemiBold,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,-1,0,1,0,0,5,40,40,0,1
Style: S,Inter,44,&H0004EDF8,&H0004EDF8,&H00000000,&H00000000,1,1,0,0,100,100,0,0,1,3.2,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,{ts(0)},{ts(b-a)},T,,0,0,0,,{{\\pos(540,{TY})}}{tit}
"""
    for i,g in enumerate(grupos):
        s=g[0]['s']-a; e=(grupos[i+1][0]['s']-a) if i+1<len(grupos) else b-a
        e=min(e, g[-1]['e']-a+0.6)
        txt=' '.join(p['w'] for p in g).strip(' ,')
        ass+=f"Dialogue: 0,{ts(max(0,s))},{ts(e)},S,,0,0,0,,{{\\pos(540,{SUBY})}}{txt}\n"
    af=tempfile.mktemp(suffix='.ass'); open(af,'w').write(ass)
    vf=(f"crop={w}:{h}:{x}:{y},scale=1080:{BH}:flags=lanczos,curves=all='0/0 0.06/0.04 0.25/0.22 0.5/0.51 0.75/0.79 0.94/0.95 1/0.98',colorbalance=rs=-0.02:bs=0.025:rm=0.035:gm=0.005:bm=-0.035:rh=0.02:bh=-0.02,eq=saturation=1.16,"
        +("hue=s=0,eq=contrast=1.12,noise=alls=9:allf=t,fps=15," if os.environ.get('BN')=='1' else '')+
        f"unsharp=5:5:0.5,pad=1080:1920:0:622:black,ass={af},format=yuv420p")
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',src,'-vf',vf,
        '-af','loudnorm=I=-14:TP=-1.5:LRA=11','-r','30','-c:v','libx264','-crf','18','-preset','medium',
        '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',out],check=True)
    print('listo', out)

if __name__=='__main__':
    c=sys.argv[1]
    if c=='palabras': palabras(sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5])
    else: render(sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), sys.argv[6], sys.argv[7], sys.argv[8])
