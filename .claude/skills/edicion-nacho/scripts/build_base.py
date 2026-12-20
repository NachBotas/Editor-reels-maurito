# Uso: python3 build_base.py crudo.mp4 cortes.json salida_dir
# cortes.json: [[a,b],...] en segundos del crudo. Gradea cada corte y concatena -> base.mp4, voz.wav, cuts.json
import json, subprocess, sys, os
src, cuts_f, out = sys.argv[1], sys.argv[2], sys.argv[3]
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), os.environ.get('GRADE', 'grade_dlog.sh'))  # GRADE=grade_selfie.sh para celular
cuts = json.load(open(cuts_f)); os.makedirs(out + '/seg', exist_ok=True)
lst, starts, t = [], [], 0.0
for i, (a, b) in enumerate(cuts):
    a2, b2 = max(0, a - 0.06), b + 0.14
    f = '%s/seg/%02d.mp4' % (out, i)
    subprocess.run(['bash', G, src, f, '%.3f' % a2, '%.3f' % (b2 - a2)], check=True, stdin=subprocess.DEVNULL)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    starts.append(round(t, 2)); t += d; lst.append("file '%s'" % os.path.abspath(f))
    print(i, a, b, round(d, 2), flush=True)
open(out + '/list.txt', 'w').write('\n'.join(lst) + '\n')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', out + '/list.txt', '-c:v', 'copy',
                '-af', 'afade=t=in:d=0.02', '-c:a', 'pcm_s16le', out + '/base.mp4'], check=True, stdin=subprocess.DEVNULL)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '/base.mp4', '-vn', '-ac', '1', '-ar', '16000', out + '/voz16.wav'], check=True, stdin=subprocess.DEVNULL)
json.dump({'starts': starts, 'total': round(t, 2)}, open(out + '/cuts.json', 'w'))
print('total', round(t, 2), 'starts', starts)
