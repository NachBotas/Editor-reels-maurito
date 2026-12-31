import json,subprocess,sys
D=sys.argv[1]; CAM=sys.argv[2]; IPAD=sys.argv[3]; OFF=float(sys.argv[4]); ISL=sys.argv[5]; FACE=sys.argv[6] if len(sys.argv)>6 else '700,80,2395,2040,1650,1000'
import os; os.chdir(D)
CAMH=int(os.environ.get('CAMH','920')); IPY=int(os.environ.get('IPY','1120'))
I=json.load(open(ISL)); GR=open('grade2.txt').read().strip()
x0,y0,W,H,fx,fy=map(int,FACE.split(',')); rx,ry=(fx-x0)/W,(fy-y0)/H
lst=open('segs2_list.txt','w'); A=[]
for i,g in enumerate(I):
    a0=g[0][0]; P=[]
    for s,e in g:
        rs=round((s-a0)*30)/30; re_=round((e-a0)*30)/30; P.append((rs,re_))
    d=P[-1][1]+0.05; nfr=int(round(sum(b-a for a,b in P)*30))
    sel='+'.join(f'between(t,{a:.4f},{b-0.0005:.4f})' for a,b in P)
    z=1.0 if i%2==0 else 1.08
    w=int(W/z)//2*2; h=int(H/z)//2*2; cx=int(fx-rx*w); cy=int(fy-ry*h)
    fc=(f"[0:v]setpts=PTS-STARTPTS,fps=30,select='{sel}',setpts=N/30/TB,crop={w}:{h}:{cx}:{cy},scale=1080:{CAMH}:flags=lanczos,format=gbrp,{GR},format=yuv420p[c];"
        f"[1:v]setpts=PTS-STARTPTS,fps=30,select='{sel}',setpts=N/30/TB,crop=2100:1296:150:342,scale=1080:669:flags=lanczos[i];"
        f"color=black:s=1080x1920:r=30:d={nfr/30+1:.3f}[bg];[bg][c]overlay=0:0:shortest=1[t];[t][i]overlay=0:{IPY}:shortest=1,format=yuv420p[v]")
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{a0:.3f}','-t',f'{d:.3f}','-i',CAM,'-ss',f'{a0+OFF:.3f}','-t',f'{d:.3f}','-i',IPAD,
         '-filter_complex',fc,'-map','[v]','-frames:v',str(nfr),'-c:v','libx264','-preset','fast','-crf','17','-threads','3',f'p_{i:02d}.mp4'],check=True)
    lst.write(f"file 'p_{i:02d}.mp4'\n"); lst.flush()
    for a,b in P: A.append((a0+a,b-a))
    print('grupo',i,len(P),nfr,flush=True)
lst.close()
json.dump(A,open('audio_pieces.json','w'))
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','concat','-safe','0','-i','segs2_list.txt','-c','copy','base_v.mp4'],check=True)
fa=';'.join(f"[0:a]atrim=start={s:.4f}:duration={d:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={d-0.01:.4f}:d=0.01[a{k}]" for k,(s,d) in enumerate(A))
fa+=';'+''.join(f'[a{k}]' for k in range(len(A)))+f'concat=n={len(A)}:v=0:a=1[a]'
open('fa2.txt','w').write(fa)
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',CAM,'-filter_complex_script','fa2.txt','-map','[a]','-ac','1','-ar','48000','-c:a','pcm_s16le','voz_cut.wav'],check=True)
print('BASE_OK',flush=True)
