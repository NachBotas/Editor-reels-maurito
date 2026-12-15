import numpy as np, soundfile as sf, sys
SR=44100; out=sys.argv[1]
def t(d): return np.arange(int(SR*d))/SR
def sq(f,d,duty=0.5): x=t(d); return np.where((x*f)%1<duty,1.0,-1.0)
def sqsweep(f0,f1,d,duty=0.5): x=t(d); ph=np.cumsum(np.linspace(f0,f1,len(x)))/SR; return np.where(ph%1<duty,1.0,-1.0)
def tri(f,d): x=t(d); return 2*np.abs(2*((x*f)%1)-1)-1
def noise(d): return np.random.default_rng(1).uniform(-1,1,int(SR*d))
def env(x,a=0.002,r=None): n=len(x); e=np.ones(n); ai=max(1,int(a*SR)); e[:ai]=np.linspace(0,1,ai); e*=np.linspace(1,0,n)**(1.5 if r is None else r); return x*e
def cat(*xs): return np.concatenate(xs)
def save(n,x,v=0.5): sf.write(f'{out}/sfx/{n}.wav',(x*v).astype(np.float32),SR)
save('blip',env(sq(1200,0.05,0.25)),0.25)
save('tick',env(sq(2000,0.025,0.5)),0.18)
save('select',cat(env(sq(880,0.05)),env(sq(1320,0.08))),0.3)
save('jump',env(sqsweep(300,900,0.16,0.25),r=1),0.35)
save('coin',cat(env(sq(988,0.07),r=0.3),env(sq(1319,0.25),r=1.2)),0.3)
save('hurt',env(sqsweep(500,90,0.35,0.5),r=0.8)*0.7+env(noise(0.35))*0.3,0.4)
save('error',env(sq(110,0.45,0.5)*0.6+sq(116,0.45,0.5)*0.4,r=0.5),0.3)
save('whoosh',env(noise(0.25)*np.linspace(0.2,1,int(SR*0.25)),r=1),0.25)
save('boom',env(noise(0.6),r=2)*0.8+env(sqsweep(120,40,0.6),r=2)*0.5,0.45)
save('powerup',cat(*[env(sq(f,0.06,0.25),r=0.4) for f in [523,659,784,1047,659,784,1047,1319]]),0.3)
save('levelup',cat(*[env(sq(f,d,0.5),r=0.6) for f,d in [(784,0.1),(988,0.1),(1175,0.1),(1568,0.35)]]),0.3)
save('pop',env(sqsweep(400,1200,0.08,0.5),r=1),0.3)
save('gameover',cat(*[env(sq(f,0.22,0.5),r=0.5) for f in [392,370,349,330]],env(sq(262,0.6,0.5),r=1.5)),0.3)
# music: tense (A minor) and happy (C major), 140 bpm
def track(chords,bars,happy):
    bpm=140; b=60/bpm; step=b/4; L=int(SR*bars*4*b); m=np.zeros(L)
    def put(x,st): i=int(st*SR); x=x[:max(0,L-i)]; m[i:i+len(x)]+=x
    for bar in range(bars):
        ch=chords[bar%len(chords)]; root=ch[0]
        for s in range(16):
            st=(bar*16+s)*step
            if s%4==0: put(env(tri(root/2,b*0.9),r=0.6)*0.5,st)
            if s%2==0 and s%4: put(env(tri(root/2*1.5,b*0.4),r=1)*0.3,st)
            f=ch[s%len(ch)]*(2 if happy else 1)*(2 if s%8>=4 else 1)
            put(env(sq(f,step*0.9,0.25),r=0.8)*0.18,st)
            if s%2==0: put(env(noise(0.03),r=3)*(0.12 if s%4 else 0.06),st)
            if s%8==4: put(env(noise(0.12),r=2)*0.18,st)
    return m
a=440; n=lambda k: a*2**(k/12)
tense=track([[n(0),n(3),n(7)],[n(-4),n(0),n(3)],[n(-7),n(-4),n(0)],[n(-5),n(-1),n(2)]],28,False)
happy=track([[n(3),n(7),n(10)],[n(-2),n(2),n(5)],[n(5),n(8),n(12)],[n(-2),n(2),n(7)]],28,True)
for nm,x in [('mus_tense',tense),('mus_happy',happy)]: sf.write(f'{out}/{nm}.wav',(x/np.abs(x).max()*0.6).astype(np.float32),SR)
print('ok')
