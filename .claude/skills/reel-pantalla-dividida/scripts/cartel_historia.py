# uso: python3 cartel_historia.py "¿Querés ser closer?" "Escuchá esto" salida.png
# Cartel en 2 líneas estilo texto con fondo de historia de Instagram (bloque negro que abraza cada línea).
import sys
from PIL import Image,ImageDraw,ImageFilter,ImageFont
L=sys.argv[1:-1]; out=sys.argv[-1]
F=ImageFont.truetype('/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-bold.otf',60)
d0=ImageDraw.Draw(Image.new('L',(1,1))); ws=[d0.textlength(t,font=F) for t in L]; asc,desc=F.getmetrics()
LH=asc+desc+18; padx=30; r=22; W=int(max(ws))+2*padx+40; H=LH*len(L)+40
im=Image.new('RGBA',(W+40,H+40),(0,0,0,0)); m=Image.new('L',im.size,0); dm=ImageDraw.Draw(m); cx=im.width/2; y0=40
for i,w in enumerate(ws):
    y1=y0+i*LH-6; y2=y1+LH+6; dm.rounded_rectangle((cx-w/2-padx,y1,cx+w/2+padx,y2+(8 if i<len(L)-1 else 0)),r,fill=255)
m=m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.putalpha(m.point(lambda v:int(v*0.5))); sh=sh.filter(ImageFilter.GaussianBlur(10)); im.alpha_composite(sh,(0,6))
bg=Image.new('RGBA',im.size,(0,0,0,0)); bg.putalpha(m.point(lambda v:int(v*0.95))); im.alpha_composite(bg)
d=ImageDraw.Draw(im)
for i,(t,w) in enumerate(zip(L,ws)): d.text((cx-w/2,y0+i*LH+3),t,font=F,fill=(255,255,255,255))
bb=im.getbbox(); im.crop((bb[0]-10,bb[1]-10,bb[2]+10,bb[3]+10)).save(out)
