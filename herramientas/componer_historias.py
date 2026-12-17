# Historia de testimonio: fondo CLOSERS CLUB + captura del chat tal cual (una sola tarjeta) + un texto corto arriba con emoji de Apple.
# Uso: HIST_DIR=<carpeta> python3 herramientas/componer_historias.py specs.json salida/
# specs.json: [{"img":"<id captura>","crop":[x0,y0,x1,y1],"hook":"BOOM 💥"}]
# Emojis de Apple: PNG de 160 px por codepoint, se bajan de Emojipedia, p. ej.
#   curl -o emoji_apple/1f4a5.png https://em-content.zobj.net/source/apple/391/collision_1f4a5.png
#   (trophy_1f3c6, fire_1f525, rocket_1f680, bomb_1f4a3). No se suben al repo.
import json, sys, os, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S=os.environ.get('HIST_DIR','trabajo/historias-closers/')  # carpeta con hist_bg.png y historias/red/<id>.jpg
EMO_DIR=os.environ.get('EMOJI_DIR',S+'emoji_apple/')   # PNG de emojis de Apple, nombre = codepoint hex (1f4a5.png)
BG=Image.open(S+'hist_bg.png').convert('RGB')
F=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',64)
EMRE=re.compile('([\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u203C\uFE0F]+)')
def emoji(e,h):
    cp='-'.join('%x'%ord(c) for c in e if c!='\ufe0f')
    im=Image.open(EMO_DIR+cp+'.png').convert('RGBA'); return im.resize((h,h),Image.LANCZOS)
def hook(cv,y,txt):
    segs=[s for s in EMRE.split(txt) if s]; eh=int(F.size*1.05)
    w=sum(emoji(s,eh).width+10 if EMRE.fullmatch(s) else F.getlength(s) for s in segs)
    pad=34; H=int(F.size*1.45); W=int(w+2*pad); x0=(1080-W)//2
    ImageDraw.Draw(cv).rounded_rectangle((x0,y,x0+W,y+H),20,fill=(255,255,255))
    x=x0+pad; asc,_=F.getmetrics()
    for s in segs:
        if EMRE.fullmatch(s):
            e=emoji(s,eh); cv.alpha_composite(e,(int(x)+6,y+(H-eh)//2)); x+=e.width+10
        else:
            ImageDraw.Draw(cv).text((x,y+(H-F.size)//2-int(F.size*0.14)),s,font=F,fill=(0,0,0)); x+=F.getlength(s)
    return y+H
def build(sp,out):
    cv=BG.convert('RGBA')
    im=Image.open(S+'historias/red/'+sp['img']+'.jpg').convert('RGB').crop(tuple(sp['crop']))
    top=400; yb=1870; hh=int(F.size*1.45)+36
    k=min(920/im.width,(yb-top-hh)/im.height); im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS)
    top=top+max(0,(yb-top-hh-im.height)//2)
    y=hook(cv,top,sp['hook'])+36
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,im.width-1,im.height-1),34,fill=255)
    card=Image.new('RGBA',im.size,(0,0,0,0)); card.paste(im,(0,0),m)
    x=(1080-card.width)//2
    sh=Image.new('RGBA',cv.size,(0,0,0,0)); sh.paste(Image.new('RGBA',card.size,(0,0,0,190)),(x,y+16),m)
    cv.alpha_composite(sh.filter(ImageFilter.GaussianBlur(26)))
    gl=Image.new('RGBA',cv.size,(0,0,0,0)); ImageDraw.Draw(gl).rounded_rectangle((x-3,y-3,x+card.width+3,y+card.height+3),36,outline=(214,176,96,150),width=3)
    cv.alpha_composite(gl); cv.alpha_composite(card,(x,y))
    cv.convert('RGB').save(out,quality=93)
if __name__=='__main__':
    for i,sp in enumerate(json.load(open(sys.argv[1])),1): build(sp,sys.argv[2]+'/historia_%02d.jpg'%i)
