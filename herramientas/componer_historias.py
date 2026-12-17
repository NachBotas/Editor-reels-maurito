# Arma historias de testimonios: fondo CLOSERS CLUB + captura (comprobante + mensaje) + textos estilo IG.
# Uso: HIST_DIR=<carpeta> python3 herramientas/componer_historias.py specs.json salida/
# specs.json: [{"img":"<id captura>","rec":[x0,y0,x1,y1],"msg":[x0,y0,x1,y1],"hook":["texto"],"res":["linea 1","linea 2"]}]
# Necesita fonts-noto-color-emoji (apt) e Inter. Ver skill historias-testimonios.
import json, sys, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
S=os.environ.get('HIST_DIR','trabajo/historias-closers/')  # carpeta con hist_bg.png y historias/red/<id>.jpg
BG=Image.open(S+'hist_bg.png').convert('RGB')
F_BOLD='/usr/share/fonts/truetype/inter/Inter-ExtraBold.ttf'
import glob
def font(w,sz):
    c=[p for p in glob.glob('/usr/share/fonts/**/Inter*.?tf',recursive=True)+glob.glob('/usr/local/share/fonts/**/Inter*.?tf',recursive=True)+glob.glob('/root/.fonts/**/Inter*.?tf',recursive=True) if w in p.split('/')[-1] and 'Display' not in p and 'Italic' not in p]
    return ImageFont.truetype(sorted(c,key=len)[0],sz)
EMO=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
EMRE=re.compile('([\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u2190-\u21FF\u2934\u2935\u203C\uFE0F\U0001F1E6-\U0001F1FF]+)')
def emoji_img(e,h):
    im=Image.new('RGBA',(160*len(e),160),(0,0,0,0)); ImageDraw.Draw(im).text((0,0),e,font=EMO,embedded_color=True)
    im=im.crop(im.getbbox()); return im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
def measure(txt,f):
    w=0
    for seg in EMRE.split(txt):
        if not seg: continue
        if EMRE.fullmatch(seg): w+=emoji_img(seg,int(f.size*0.95)).width+4
        else: w+=f.getlength(seg)
    return int(w)
def draw_line(canvas,xy,txt,f,fill):
    x,y=xy; d=ImageDraw.Draw(canvas)
    asc,desc=f.getmetrics()
    for seg in EMRE.split(txt):
        if not seg: continue
        if EMRE.fullmatch(seg):
            e=emoji_img(seg,int(f.size*0.95)); canvas.alpha_composite(e,(int(x)+2,int(y+asc-e.height+f.size*0.1))); x+=e.width+4
        else:
            d.text((x,y),seg,font=f,fill=fill); x+=f.getlength(seg)
def textbox(canvas,cy,lines,f,fg,bg,glow=None,pad=(30,16),r=18,lh=1.18):
    asc,desc=f.getmetrics(); h1=int(f.size*lh)
    ws=[measure(l,f) for l in lines]; W=max(ws)+2*pad[0]; H=h1*len(lines)+2*pad[1]
    x0=(1080-W)//2; y0=int(cy)
    if glow:
        g=Image.new('RGBA',canvas.size,(0,0,0,0)); ImageDraw.Draw(g).rounded_rectangle((x0,y0,x0+W,y0+H),r,fill=glow+(200,))
        g=g.filter(ImageFilter.GaussianBlur(26)); canvas.alpha_composite(g); canvas.alpha_composite(g)
    ImageDraw.Draw(canvas).rounded_rectangle((x0,y0,x0+W,y0+H),r,fill=bg)
    for i,l in enumerate(lines):
        draw_line(canvas,((1080-ws[i])//2,y0+pad[1]+i*h1+(h1-f.size)//2-int(f.size*0.12)),l,f,fg)
    return y0+H
def card(src,box,maxw,maxh,radius=26,cap=9):
    im=Image.open(src).convert('RGB').crop(box)
    s=min(maxw/im.width,maxh/im.height,cap); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,im.width-1,im.height-1),radius,fill=255)
    out=Image.new('RGBA',im.size); out.paste(im,(0,0),m); return out
def shadow(canvas,img,xy):
    sh=Image.new('RGBA',canvas.size,(0,0,0,0)); a=img.split()[3]
    blk=Image.new('RGBA',img.size,(0,0,0,170)); sh.paste(blk,(xy[0],xy[1]+14),a)
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(24))); canvas.alpha_composite(img,xy)
def build(spec,out):
    cv=BG.convert('RGBA')
    hook=spec['hook']; res=spec['res']
    rc=card(S+'historias/red/'+spec['img']+'.jpg',spec['rec'],780,900)
    mc=card(S+'historias/red/'+spec['img']+'.jpg',spec['msg'],880,440,30,1.15) if spec.get('msg') else Image.new('RGBA',(1,1),(0,0,0,0))
    gap=-50 if spec.get('msg') else 0
    total=rc.height+mc.height+gap
    fh=font('ExtraBold',60); fr=font('ExtraBold',54)
    top=420; ybot=1830
    hookH=int(60*1.18)*len(hook)+32
    resH=int(54*1.18)*len(res)+32
    avail=ybot-top-hookH-resH-80
    if total>avail:
        k=avail/total; rc=rc.resize((int(rc.width*k),int(rc.height*k)),Image.LANCZOS); mc=mc.resize((int(mc.width*k),int(mc.height*k)),Image.LANCZOS); total=avail
    free=avail-total; top=top+max(0,free//2)
    y=textbox(cv,top,hook,fh,(0,0,0),(255,255,255))+40
    shadow(cv,rc,((1080-rc.width)//2,y))
    my=y+rc.height+gap
    shadow(cv,mc,((1080-mc.width)//2,my))
    y=my+mc.height+40
    textbox(cv,y,res,fr,(255,255,255),(10,10,10),glow=(232,190,95))
    cv.convert('RGB').save(out,quality=93)
if __name__=='__main__':
    specs=json.load(open(sys.argv[1]))
    for i,s in enumerate(specs,1): build(s,sys.argv[2]+'/ejemplo_%02d.jpg'%i); print(i)
