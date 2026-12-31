# uso: python3 pill_anim.py PALABRA DURACION salida.mov
import sys,math,subprocess
from PIL import Image,ImageDraw,ImageFilter,ImageFont
word,dur,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
FB='/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-bold.otf'
F1=ImageFont.truetype(FB,54); F2=ImageFont.truetype(FB,58)
GREEN=(34,197,94)
def pill():
    t1='Comentá'; t2='«'+word+'»'
    w1=F1.getlength(t1); w2=F2.getlength(t2)
    H=112; ic=84; pad=16
    W=int(pad+ic+26+w1+16+w2+30+34+30)
    im=Image.new('RGBA',(W+80,H+80),(0,0,0,0))
    sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((40,48,40+W,48+H),H//2,fill=(0,0,0,120)); sh=sh.filter(ImageFilter.GaussianBlur(14)); im.alpha_composite(sh)
    gl=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(gl).rounded_rectangle((40,40,40+W,40+H),H//2,outline=GREEN+(170,),width=10); gl=gl.filter(ImageFilter.GaussianBlur(12)); im.alpha_composite(gl)
    d=ImageDraw.Draw(im); x0,y0=40,40
    d.rounded_rectangle((x0,y0,x0+W,y0+H),H//2,fill=(255,255,255,255))
    cx=x0+pad+ic//2; cy=y0+H//2
    d.ellipse((cx-ic//2,cy-ic//2,cx+ic//2,cy+ic//2),fill=GREEN+(255,))
    # chat bubble
    d.rounded_rectangle((cx-22,cy-18,cx+22,cy+12),11,fill=(255,255,255,255))
    d.polygon([(cx-12,cy+8),(cx-4,cy+8),(cx-16,cy+22)],fill=(255,255,255,255))
    for k in (-11,0,11): d.ellipse((cx+k-3,cy-6,cx+k+3,cy),fill=GREEN+(255,))
    tx=x0+pad+ic+26
    bb=d.textbbox((0,0),t1,font=F1); d.text((tx,cy-(bb[3]+bb[1])/2),t1,font=F1,fill=(17,17,17,255))
    tx+=w1+16; bb=d.textbbox((0,0),t2,font=F2); d.text((tx,cy-(bb[3]+bb[1])/2),t2,font=F2,fill=(22,163,74,255))
    ax=tx+w2+30+17; ay=cy
    d.line([(ax,ay-17),(ax,ay+9)],fill=(22,163,74,255),width=8); d.polygon([(ax-14,ay+2),(ax+14,ay+2),(ax,ay+19)],fill=(22,163,74,255))
    return im
P=pill(); CW,CH=P.width+60,P.height+40
def ease(t): return 1-(1-t)**3
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{CW}x{CH}','-r','30','-i','-','-c:v','png','-pix_fmt','rgba',out],stdin=subprocess.PIPE)
N=int(dur*30)
for i in range(N):
    t=i/30
    if t<0.35: u=t/0.35; s=0.6+0.5*ease(u) if u<0.75 else 1.05-0.05*((u-0.75)/0.25); a=min(1,t/0.18)
    else:
        ph=((t-0.35)%1.6)/1.6; s=1+0.045*math.sin(math.pi*min(ph/0.35,1)) if ph<0.35 else 1.0; a=1
    w,h=int(P.width*s),int(P.height*s)
    fr=Image.new('RGBA',(CW,CH),(0,0,0,0)); q=P.resize((w,h),Image.LANCZOS)
    if a<1: q.putalpha(q.getchannel('A').point(lambda v:int(v*a)))
    fr.alpha_composite(q,((CW-w)//2,(CH-h)//2))
    p.stdin.write(fr.tobytes())
p.stdin.close(); p.wait()
P.save(out.replace('.mov','.png')); print(CW,CH)
