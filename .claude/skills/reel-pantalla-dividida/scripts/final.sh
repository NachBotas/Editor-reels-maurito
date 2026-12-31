# uso: WORD=VENTAS FX=/ruta/fx bash final.sh DIR frases.json NSUB IDX_MINIATURA VELOCIDAD musica.mp3 salida.mp4
# Variables de diseño (las aprobadas): CAMH=860 IPY=1010 SUBF=62 SUBY=935 THY=1050 THW=840 PILLY=935
# PYW = python con faster-whisper (por defecto python3)
set -e
D=$1; FR=$2; NSUB=$3; ITH=$4; SPD=$5; MUS=$6; OUT=$7
K=$(cd "$(dirname "$0")" && pwd); PYW=${PYW:-python3}; cd $D
ffmpeg -v error -y -i voz_cut.wav -ar 16000 -ac 1 voz_cut16.wav
$PYW -I $K/alinear_frases.py voz_cut16.wav $FR tiempos.json > align.log
python3 $K/subtitulos.py tiempos.json $FR $SPD subs.ass $NSUB
FX=$FX SPD=$SPD NSUB=$NSUB ITH=$ITH FR=$FR python3 - <<'PY'
import json,wave,numpy as np,subprocess,os,re
SPD=float(os.environ['SPD']); NSUB=int(os.environ['NSUB']); ITH=int(os.environ['ITH'])
T=json.load(open('tiempos.json')); P=json.load(open(os.environ['FR'])); W=T['words']; R=T['phr']
n=lambda s:re.sub(r'[^\w]','',s.lower())
rot=[('finger_snap',.12),('woosh',.07),('sun_shine',.09),('ui_riser',.06),('finger_snap',.11),('deep_woosh',.09),('sun_shine_2',.11),('outro_logo_instagram',.05)]
ev=[];k=0
for i,p in enumerate(P[:NSUB]):
    kw,col=p[3],p[4]
    if not kw: continue
    a,b=R[i]; f=n(kw.split()[0])[:4]
    t=next((w['s'] for w in W if a-0.05<=w['s']<=b and n(w['w']).startswith(f)),a)
    if col=='r': ev.append((t,'hit_shattered',.07))
    else: ev.append((t,)+rot[k%len(rot)]); k+=1
ev.append((R[ITH][0],'deep_woosh',.12)); ev.append((R[NSUB][0],'riser',.07))
json.dump({'thumb':(R[ITH][0]-0.1)/SPD,'pill':(R[NSUB][0]-0.1)/SPD},open('cta_times.json','w'))
def peak(f):
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(float); return int(np.argmax(np.abs(x).sum(1)))/48000
FX=os.environ['FX'].rstrip('/')+'/'
ins=['-i','voz_cut.wav']; fl=[]; m=1
for t,name,v in ev:
    d=max(t-peak(FX+name+'.wav'),0); ins+=['-i',FX+name+'.wav']; fl.append(f'[{m}:a]volume={v*1.6:.3f},adelay={int(d*1000)}|{int(d*1000)}[f{m}]'); m+=1
fc=('[0:a]highpass=f=70,afftdn=nr=8:nf=-52:tn=1,equalizer=f=250:t=q:w=1.2:g=-1.5,equalizer=f=3500:t=q:w=1.5:g=2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=1.5,aformat=channel_layouts=stereo[v];'
    +';'.join(fl)+';[v]'+''.join(f'[f{j}]' for j in range(1,m))+f'amix=inputs={m}:normalize=0:duration=first,atempo={SPD},apad=pad_dur=3[o]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-map','[o]','-ar','48000','-c:a','pcm_s16le','voz_sfx.wav'],check=True)
print('sfx',len(ev))
PY
read T1 T2 < <(python3 -c "import json;j=json.load(open('cta_times.json'));print('%.3f %.3f'%(j['thumb'],j['pill']))")
python3 $K/boton_cta.py $WORD 14 pill.mov >/dev/null
ffmpeg -v error -y -i base_v.mp4 -loop 1 -i thumb_card.png -i pill.mov -filter_complex "
[0:v]setpts=PTS/$SPD,fps=30,tpad=stop_mode=clone:stop_duration=3,ass=subs.ass[b];
[1:v]format=rgba,scale=${THW:-840}:-1,fade=t=in:st=$T1:d=0.35:alpha=1[th];
[2:v]format=rgba,setpts=PTS-STARTPTS+$T2/TB[pl];
[b][th]overlay=(W-w)/2:${THY:-1040}:enable='gte(t,$T1)':shortest=1[x];
[x][pl]overlay=(W-w)/2:${PILLY:-935}-h/2:eof_action=repeat,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset medium -crf 18 -threads 3 -r 30 video_sin_audio.mp4
BED=8 BIN=0 bash $K/../../edicion-nacho/scripts/musica_mix.sh video_sin_audio.mp4 voz_sfx.wav "$MUS" 0 $OUT
echo FINAL_OK
