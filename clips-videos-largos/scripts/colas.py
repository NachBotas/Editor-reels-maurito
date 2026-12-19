"""Muestra qué se dice en la llamada original justo antes del inicio (a) y después del final (b) de un clip,
para saber si el clip arranca a mitad de idea o se corta antes del remate.
Uso: python3 colas.py <carpeta_llamada> <n>     (lee <carpeta>/clips.json y <carpeta>/call.mp4)
Necesita FW_PY (python del venv de faster-whisper; por defecto ../.venv-fw/bin/python del repo)."""
import json,sys,subprocess,os,tempfile
AQUI=os.path.dirname(os.path.abspath(__file__))
FW=os.environ.get('FW_PY',os.path.join(AQUI,'..','..','.venv-fw','bin','python'))
d,n=sys.argv[1],sys.argv[2]
c=[x for x in json.load(open(os.path.join(d,'clips.json'))) if x['n']==n][0]
def tr(s,nombre,dur=8):
    t=tempfile.mkdtemp(); w=t+'/a.wav'; j=t+'/a.json'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,s)),'-t',str(dur),'-i',os.path.join(d,'call.mp4'),'-ar','16000','-ac','1',w],check=True)
    subprocess.run([FW,'-I',os.path.join(AQUI,'transcribir_fw.py'),w,j],env=dict(os.environ,MOD='medium'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    print(nombre,' '.join('%s@%.1f'%(q['w'],q['s']+max(0,s)) for q in json.load(open(j))))
print(c['t'],c['a'],c['b'])
tr(c['a']-5,'ANTES DEL INICIO:'); tr(c['b']-3,'DESPUÉS DEL FINAL:',15)
print('el texto empieza:',c['txt'][:80]); print('el texto termina:',c['txt'][-80:])
