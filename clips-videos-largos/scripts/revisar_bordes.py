"""Revisa cómo arranca y cómo termina cada clip terminado.
Uso: python3 revisar_bordes.py clip1.mp4 [clip2.mp4 ...]
- Mide el nivel de los primeros y últimos 150 ms (3 ventanas de 50 ms). MIRAR = voz alta en el borde (> -25 dB).
- Con TRANSCRIBIR=1 además transcribe los primeros y últimos 3 s (faster-whisper medium) para escuchar si hay palabra cortada.
  Necesita FW_PY (python del venv de faster-whisper; por defecto ../.venv-fw/bin/python del repo).
Un arranque fuerte no siempre es error (la voz entra en el primer cuadro): mirá la transcripción antes de tocar nada."""
import json,subprocess,sys,os,numpy as np,tempfile
AQUI=os.path.dirname(os.path.abspath(__file__))
FW=os.environ.get('FW_PY',os.path.join(AQUI,'..','..','.venv-fw','bin','python'))
def lv(f,args):
    a=subprocess.run(['ffmpeg','-v','error']+args+['-i',f,'-vn','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    a=np.frombuffer(a,np.int16).astype(float)/32768
    return [round(20*np.log10(np.sqrt((a[i:i+800]**2).mean())+1e-9)) for i in range(0,len(a)-799,800)]
def tr(f,args):
    d=tempfile.mkdtemp(); w=d+'/a.wav'; j=d+'/a.json'
    subprocess.run(['ffmpeg','-v','error','-y']+args+['-i',f,'-ar','16000','-ac','1',w],check=True)
    subprocess.run([FW,'-I',os.path.join(AQUI,'transcribir_fw.py'),w,j],env=dict(os.environ,MOD='medium'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    return ' '.join(x['w'] for x in json.load(open(j))) if os.path.exists(j) else '(no se pudo transcribir)'
for f in sys.argv[1:]:
    i=lv(f,['-t','0.15']); e=lv(f,['-sseof','-0.15'])
    print('MIRAR' if e[-1]>-25 or i[0]>-25 else 'OK   ',os.path.basename(f),'| inicio',i,'| final',e)
    if os.environ.get('TRANSCRIBIR')=='1':
        print('   arranca:',tr(f,['-t','3'])); print('   termina:',tr(f,['-sseof','-3']))
