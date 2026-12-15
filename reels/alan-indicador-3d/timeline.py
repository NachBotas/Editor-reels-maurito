import json, numpy as np, soundfile as sf
def lines(p): return [l.strip() for l in open(p, encoding='utf-8').read().split('\n') if l.strip()]
def load(d, txt):
    a, sr = sf.read(f'{d}/voz.wav'); W = json.load(open(f'{d}/words.json')); L = lines(txt); out = []; k = 0
    for l in L:
        n = len(l.split()); ws = W[k:k + n]; k += n
        assert [w['w'] for w in ws] == l.split(), (l, [w['w'] for w in ws])
        s0, s1 = max(0, ws[0]['s'] - 0.06), ws[-1]['e'] + 0.12
        out.append({'text': l, 'audio': a[int(s0 * sr):int(s1 * sr)], 'words': [{'w': w['w'], 's': w['s'] - s0, 'e': w['e'] - s0} for w in ws]})
    assert k == len(W), (k, len(W)); return out, sr
A, sr = load('v_alan', 'alan.txt'); C, _ = load('v_claude', 'claude.txt')
# order + the silent action beats (seconds of action BEFORE the line)
order = [('A', 0, 1.6, 'try1'), ('A', 1, 1.7, 'try2'), ('A', 2, 2.0, 'try3'), ('C', 0, 0.5, 'talk'), ('A', 3, 0.25, 'talk'), ('C', 1, 0.25, 'talk'),
         ('A', 4, 0.25, 'talk'), ('C', 2, 0.3, 'talk'), ('C', 3, 0.25, 'talk'), ('C', 4, 0.2, 'talk'), ('A', 5, 2.4, 'win'), ('C', 5, 0.3, 'win'),
         ('A', 6, 0.25, 'win'), ('C', 6, 0.3, 'cta')]
t = 0.0; buf = []; segs = []
for who, i, gap, beat in order:
    seg = (A if who == 'A' else C)[i]; t += gap
    buf.append(np.zeros((int(gap * sr), 2))); buf.append(seg['audio'])
    segs.append({'who': who, 'i': i, 'beat': beat, 'start': round(t, 3), 'end': round(t + len(seg['audio']) / sr, 3), 'text': seg['text'],
                 'words': [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in seg['words']]})
    t += len(seg['audio']) / sr
buf.append(np.zeros((int(2.4 * sr), 2)))
sf.write('dialogo.wav', np.concatenate(buf), sr)
json.dump({'total': round(t + 2.4, 3), 'segs': segs}, open('timeline.json', 'w'), ensure_ascii=False, indent=0)
for s in segs: print(s['who'], s['start'], s['end'], s['text'])
print('total', round(t + 2.4, 2))
