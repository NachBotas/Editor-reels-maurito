import json,sys,re,os
SUBF=int(os.environ.get('SUBF','72')); SUBY=int(os.environ.get('SUBY','1020'))
from PIL import ImageFont
T=json.load(open(sys.argv[1])); P=json.load(open(sys.argv[2])); SP=float(sys.argv[3]); OUT=sys.argv[4]; NSUB=int(sys.argv[5])
F=ImageFont.truetype('/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-bold.otf',SUBF)
W=T['words']; R=T['phr']
def ts(t):
    t=max(t,0); return '%d:%02d:%05.2f'%(int(t//3600),int(t%3600//60),t%60)
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,TeX Gyre Heros,SUBFPX,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,0,0,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
# split long phrases into pieces that fit in 2 lines (~1600 px)
ev=[]
for k in range(NSUB):
    a=R[k][0]; b=R[k+1][0] if k+1<len(R) else R[k][1]+0.3
    txt=P[k][2]
    if F.getlength(txt)<=1700: ev.append([a,b,txt]); continue
    toks=txt.split(); best=None
    for i in range(1,len(toks)):
        l=F.getlength(' '.join(toks[:i])); r=F.getlength(' '.join(toks[i:]))
        sc=max(l,r)
        if best is None or sc<best[0]: best=(sc,i)
    i=best[1]; frac=len(' '.join(toks[:i]))/len(txt)
    ww=[w for w in W if R[k][0]-0.05<=w['s']<=R[k][1]]
    tm=ww[min(len(ww)-1,max(1,round(frac*len(ww))))]['s'] if len(ww)>1 else a+(R[k][1]-a)*frac
    ev.append([a,tm,' '.join(toks[:i])]); ev.append([tm,b,' '.join(toks[i:])])
hdr=hdr.replace('SUBFPX',str(SUBF))
L=[]
for a,b,txt in ev:
    a=(a-0.05)/SP; b=(b-0.05)/SP
    L.append(f"Dialogue: 0,{ts(a)},{ts(b)},S,,0,0,0,,{{\\an5\\move(540,{SUBY+12},540,{SUBY},0,240)\\fad(180,110)\\blur6\\t(0,220,\\blur0.6)}}"+txt)
open(OUT,'w').write(hdr+'\n'.join(L)+'\n')
print('subs',len(L))
