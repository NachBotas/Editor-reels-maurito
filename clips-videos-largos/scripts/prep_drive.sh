#!/usr/bin/env bash
# prep_drive.sh <salida> <carpeta> [carpeta...] -> versiones livianas con el título como nombre + lista de hashes
# Correr desde la carpeta de trabajo (la que tiene clips/ y una carpeta por llamada con clips.json).
V="${V:-$PWD}"; out=$V/$1; shift; mkdir -p $out
python3 - "$V" "$out" "$@" <<'PY'
import json,re,sys,os
V=sys.argv[1].rstrip('/')+'/'; out=sys.argv[2]; L=[]
for d in sys.argv[3:]:
    for c in json.load(open(V+d+'/clips.json')):
        t=re.sub(r'[*"\'?¿/:]','',c['t']).strip()
        src=V+'clips/%s_%s.mp4'%(d,c['n'])
        if not os.path.exists(src): src=V+'clips/%s_%s.mp4'%(d,re.sub(r'[ab]$','',c['n']))  # clips en 2 partes ya unidos
        dst=out+'/%s.mp4'%t
        if os.path.exists(src) and dst not in [x[1] for x in L]: L.append((src,dst))
open(out+'/lista.txt','w').write('\n'.join(a+'\t'+b for a,b in L)+'\n')
PY
while IFS=$'\t' read -r a b; do [ -f "$b" ] || $(dirname "$(realpath "$0")")/liviano.sh "$a" "$b" < /dev/null; done < $out/lista.txt
cd $out && for f in *.mp4; do echo "$(sha256sum "$f" | cut -d' ' -f1)|$f"; done > hashes.txt; echo LISTO
