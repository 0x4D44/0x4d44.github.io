"""Isomers • original score, 120 bpm / 48 bars. All voices and foley synthesised here."""
import wave
import numpy as np
from numpy import sin, cos, pi, exp, sqrt
SR=48000
length=96*SR
rng=np.random.default_rng(440)
twopi=pi*2
dry=np.zeros((length,2),np.float32)
hall=np.zeros_like(dry)
def time(d):
    return np.arange(round(d*SR))/SR
def clip(x):
    return np.clip(x,0,1)
def rise(t,d):
    return sin(clip(t/d)*pi/2)**2
def env(t,a,b):
    return rise(t,a)*rise(t[-1]-t,b)
def hz(m):
    return 440*2**((m-69)/12)
def put(at,x,level,p=0,wet=.33):
    a=round(at*SR)
    b=min(a+len(x),length)
    if b<=0 or a>=length: return
    y=x[max(0,-a):b-a]*level
    a=max(0,a)
    for ch,w in enumerate([sqrt(.5-.5*p),sqrt(.5+.5*p)]):
        dry[a:b,ch]+=y*w
        hall[a:b,ch]+=y*(.75*w+.2)*wet
def noise(t,lo,hi):
    f=np.fft.rfftfreq(len(t),1/SR)
    z=(rng.normal(size=len(f))+1j*rng.normal(size=len(f)))*np.minimum(1,f/(lo+.001))**1.8/(1+(f/hi)**4)
    y=np.fft.irfft(z,n=len(t))
    return y/np.std(y)
def chime(at,m,v,p=0,d=3.,rev=False):
    t=time(d)
    # Struck glass, a muted felt attack and two slightly detuned fundamentals.
    f=hz(m)
    ph=twopi*f*t
    y=(.6*sin(ph)+.4*sin(ph*1.0024))*exp(-t*4/d)
    for partial,g,r in [(2.008,.27,11),(3.01,.09,16),(4.18,.16,10),(6.76,.08,23),(8.91,.058,36)]:
        y+=sin(ph*partial)*exp(-t*r/d)*g
    n=round(SR*.028)
    y[:n]+=noise(t[:n],900,2800)*exp(-t[:n]*210)*.37
    y*=env(t,.003,.3)
    put(at-d if rev else at,y[::-1] if rev else y,v,p,.56)
    if not rev: put(at+.37,y,v*.16,-p,.78)
def reed(at,m,d,v,p=0):
    # Two string players per line, with independent bows and pitch drift.
    for i in (-1,1):
        t=time(d)
        r=rng.uniform(0,twopi)
        ph=twopi*hz(m)*(t*(1+i*rng.uniform(.001,.004)) + .000105*sin(t*rng.uniform(25,33)+r)*rise(t,.3)+.00014*sin(t*6+r))
        bow=.64+.23*sin(t*3+r)+.13*cos(t*5.9+r)
        y=sin(ph)
        for k in range(2,10):
            y+=(bow**.7)*sin(k*ph+.12*k)/(k**1.55)/(1+(k*hz(m)/2100)**3)
        y*=(.9+.16*bow)*env(t,min(.77,d*.38),min(.91,d*.37))
        put(at,y,v*.66,p+i*.28,.53)
def bass(at,m,d,v):
    t=time(d)
    ph=twopi*hz(m)*t+.33*rise(t,.08)
    y=sin(ph)+.42*sin(2*ph+.04)+.27*sin(3*ph+.13)+.11*sin(4*ph)+.055*sin(5*ph)
    put(at,y*env(t,.085,.27)*(.77+.23*exp(-3*t)),v,0,.072)
def pulse(at,m,v,p=0,d=.44):
    t=time(d)
    ph=twopi*hz(m)*t
    z=sin(ph)+.38*sin(2*ph)*exp(-12*t)+.16*sin(3*ph)*exp(-15*t)
    put(at,z*env(t,.009,.10)*exp(-t*4.3/d),v,p,.3)
def drum(at,v,p=0,tune=0):
    t=time(1.38)
    fundamental=hz(31+tune)
    ph=twopi*(fundamental*t+.90*(1-exp(-63*t))+.62*(1-exp(-7*t)))
    y=(sin(ph)+.42*sin(ph*1.63)*exp(-3*t)+.23*sin(ph*2.84)*exp(-7*t))*exp(-5*t)
    y+=noise(t,115,450)*exp(-18*t)*.28
    y+=noise(t,1150,4700)*exp(-160*t)*.24
    put(at,y*env(t,.0015,.04),v,p,.27)
def snap(at,v,p=0,ratio=1):
    t=time(.175)
    ph=twopi*t*ratio
    y=sin(ph*1180)*.57+sin(ph*2410)*.28+sin(ph*560)*.67
    y=y*exp(-t*93)+noise(t,1200,6300)*exp(-t*230)*.9
    put(at,env(t,.0006,.03)*y,v,p,.45)
def brush(at,v,p):
    t=time(.18)
    put(at,noise(t,6400,8700)*exp(-t*41)*env(t,.004,.05),v,p,.21)
def rush(at,d,v,side=1,tail=.78):
    # Moving air, a broad swell with the high frequencies arriving last.
    t=time(d+tail)
    peak=rise(t,d)*exp(-np.maximum(t-d,0)*4.6/tail)*env(t,.03,tail*.39)
    for i in (-1,1):
        u=(1+(t/d-1)*i*side*.7)
        y=noise(t,270,740)*peak**1.1 + noise(t,2800,5100)*peak**4*.34
        put(at-d,y*u,v,i*.85,.47)
def impact(at,v,root):
    t=time(3.24)
    y=sin(twopi*(t*hz(root)+1.44*(1-exp(-t*11))))
    put(at,y*env(t,.018,.6)*exp(-t*1.26),v,0,.22)
    for p in (-.87,.87):
        y=noise(t,2500,5300)*exp(-2.71*t)*.091+noise(t,75,173)*exp(-1.5*t)*.39
        put(at,env(t,.026,1)*y,v,p,.59)
def drop(at,m,p,v):
    t=time(.45)
    ph=twopi*hz(m)*(t-.011*(1-exp(-t*51)))
    put(at,(sin(ph)+.15*sin(2*ph))*exp(-t*21)*env(t,.002,.1),v,p,.6)

# One harmony per bar. E minor suspends until the final G major add-nine.
chords={
'e':(28,[47,52,55,62,66]),'c':(36,[43,52,55,59,62]),'a':(33,[48,52,55,59,64]),
'g':(31,[47,50,55,62,69]),'d':(38,[45,50,54,57,64]),'b':(35,[47,52,54,59,62]),
'f':(30,[45,50,57,62,64]),'x':(35,[45,51,54,59,63]),'s':(38,[45,50,55,57,62])}
sequence='eebb'+'ecgd'+'eeca'+'ggsd'+'acge'+'sx'+'ecgf'+'aebx'+'eeca'+'baxx'+'cggds'+'asx'+'gg'
assert len(sequence)==48
levels=[.38,.31,.29,.18, 1,.94,.96,.74, .67,.55,.69,.62,.71,.59,.62,.38,
        .77,.86,.88,.9,1.12,.73, .9,.84,.91,.78,.96,.82,.99,.61,
        .34,.22,.34,.36,.48,.65,.79,.19, .86,.82,.79,.73,.6, .21,.47,.81, 1.15,.71]
for bar,key in enumerate(sequence):
    at=bar*2
    root,notes=chords[key]
    level=levels[bar]
    if bar not in [1,3,15,29,31,37,43,47]:
        bass(at,root,2.18 if bar!=46 else 3.65,.225*level)
    for j,m in enumerate(notes):
        if bar in [0,1,2,3,30,31,32,33,43] and j not in [0,2,4]: continue
        if bar==47: continue
        d=2.61 if bar!=46 else 3.95
        if bar in [3,15,29,37,42,45]: d=1.66
        reed(at-.26+.045*j,m,d,level*[.102,.077,.076,.062,.048][j],[-.21,.31,-.48,.63,-.37][j])
    if bar in [4,5,6,18,19,20,22,26,28,36,38,39,45,46]:
        reed(at-.11,root+12,2.19 if bar!=46 else 3.5,.132*level,.02)

# A call of three descending intervals, answered by the other stereo channel.
for at,m,p,v in [(.45,76,-.5,.23),(.77,79,-.3,.13),(1.08,83,-.15,.08),
                 (2.91,83,.56,.16),(3.16,79,.37,.135),(3.8,76,.15,.12)]:
    drop(at,m,p,v)
for i in range(33):
    drop(rng.uniform(.37,2.45),rng.uniform(68,92),rng.uniform(-1,-.2),rng.uniform(.007,.028))
rush(3.42,1.14,.037,1,1.76)
chime(4,71,.19,.34,3.3)
chime(4.77,66,.14,.26)
chime(5.49,62,.13,-.15)
chime(6.02,64,.17,-.46)
chime(7.94,71,.14,-.51,1.77,True)

# Theme. A rising fifth turns back via D, A and G.
for at,m,v,p in [(8,64,.28,-.23),(8.75,71,.205,.27),(9.5,74,.16,.46),
    (10.26,69,.135,.18),(10.75,67,.175,-.25),(12,59,.146,-.6),
    (12.02,67,.19,-.22),(12.74,74,.156,.18),(13.52,78,.13,.45),
    (14.03,76,.157,.24),(14.75,69,.133,.05),(15.21,66,.088,-.32)]:
    chime(at,m,v,p,3.41)
for bar in [4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,34,35,36,38,39,40,41,42,44,45]:
    root,notes=chords[sequence[bar]]
    motif=[0,2,3,1,4,3,2,1] if bar%2==0 else [0,2,3,4,3,1,2,3]
    if bar>=34: motif=motif[::-1]
    for k,j in enumerate(motif):
        if bar<8 and k%2==1: continue
        if bar in [7,21,29,42,45] and k>3: continue
        ph=bar*2+.25*k+.012*(k%2)+rng.uniform(-.006,.006)
        v=[.18,.068,.105,.08,.115,.08,.105,.087][k]*rng.uniform(.92,1.11)
        if 8<=bar<=14 or bar in [34,35]: v*=.83
        pulse(ph,notes[j],v,(j-2)*.26)
        if 22<=bar<=28 or 38<=bar<=41:
            pulse(ph+.13,notes[4-j]+12,v*.32,(2-j)*.32,.32)
        if 12<=bar<=28 and k%2:
            brush(ph,.011 if k%4==1 else .018,(-1 if k<4 else 1)*.57)

# Bond assembly and the quiet before boiling.
for group in (16,24):
    for i,off in enumerate([.18,.68,1.44,2.18,2.49,3.21,4.03,4.68,5.46]):
        pan=(-.65 if group==16 else .52)+i*.01
        snap(group+off,.128 if i in [0,2,6] else .082,pan,1.32-i*.067)
        if i in [0,2,6]:
            chime(group+off,[64,71,67,64,59,62,71,62,67][i]+(3 if group==24 else 0),.117,pan,1.65)
for at,m,p in [(32.04,69,-.62),(33.52,72,-.07),(34.25,76,.66),(35.76,71,.42),
               (36.02,67,-.4),(37.49,74,-.13),(38.01,76,.41),(38.77,79,.53),
               (40,81,.13),(40.75,76,-.45),(41.5,74,.42),(42.01,71,-.13)]:
    chime(at,m,.154,p,2.77)
for i in range(26):
    u=(i/26)**.64
    drop(37.15+4.5*u,64+18*u+rng.uniform(-7,5),rng.uniform(-.89,.76),rng.uniform(.012,.033))

# Angular change and mirrored replies.
for bar in [4,5,6,7,9,11,12,13,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,35,36,38,39,40,41,42,45,46]:
    lvl=(.29 if 22<=bar<=29 else .205)*(.82 if bar in [9,11,12,13,14] else 1)
    drum(bar*2,lvl)
    if bar in [4,6,12,18,19,20,22,23,24,25,26,27,28,36,38,39,40,41,45]:
        drum(bar*2+.751,lvl*.52,-.22,7)
        drum(bar*2+1.25,lvl*.82,.13,3)
        if bar in [20,23,25,27,28,36,41]:
            drum(bar*2+1.747,lvl*.52,.48,12)
for at,m,p in [(44,64,-.5),(44.251,71,.52),(45.5,76,-.31),(46,67,-.52),(46.25,71,.47),(47.5,74,.42),
               (48,67,-.67),(48.25,74,-.4),(49.5,71,-.51),(50,69,.62),(50.25,74,.45),(51.5,78,.55),
               (52,69,.63),(52.25,72,-.57),(53.5,76,.42),(54,71,-.62),(54.25,67,.49),(55.5,64,-.32),
               (56,71,-.54),(56.25,74,-.21),(57.5,78,.47),(58,75,.24)]:
    chime(at,m,.172 if at%2==0 else .121,p,2.24)
    snap(at,.115,p,.8 if at%1==0 else 1.26)
for off,m in [(0,64),(.75,71),(1.5,74),(2,67),(2.5,66),(3.26,64)]:
    chime(60.08+off,m,.187,-.67+off*.14,2.74)
    chime(67.94-off,m,.164,.67-off*.14,2.42,True)
    chime(68+off,m,.12,.67-off*.14,1.99)
chime(64,83,.126,.47,3.89)
for i,m in enumerate([71,75,78,81,83]):
    chime(72+i*.38,m,.128,i*.27-.58,2.12)
snap(74.25,.18,-.72,.73)
snap(74.51,.18,.72,1.03)

# Release from the mirror. Two delicate woodwind-like phrases.
for i,m in enumerate([76,79,83,81,79,74,71,74,79,78,76,74]):
    at=76+[0,.74,1.5,2.25,3,3.52,4.0,4.74,5.49,6.25,7,8][i]
    p=(-.36 if i<6 else .36)
    reed(at-.08,m,1.34,.077,p)
    chime(at,m-12,.145,p)
for i in range(20):
    brush(76.1+i*.334+rng.uniform(-.08,.08),rng.uniform(.006,.018),rng.uniform(-1,1))
# Question, countdown, return to the theme.
for at,m,p in [(86.2,69,-.53),(87.2,72,-.21),(88.2,74,.17),(89.2,78,.57)]:
    chime(at,m,.13,p,1.45)
    snap(at,.091,p,1.22)
for i,m in enumerate([59,63,66,71,75,78]):
    pulse(90+i*.25,m,.16,i*.28-.72,.64)
    drum(90+i*.25,.108+i*.017,i*.18-.42,2*i)
for at,m,p,v in [(92,55,-.31,.21),(92.03,67,.27,.24),(92.32,74,.47,.176),
                 (92.81,71,.24,.143),(93.27,67,-.25,.15),(93.51,79,-.56,.073)]:
    chime(at,m,v,p,3.77)
for at,d,v,m in [(8,1.8,.36,28),(16,.75,.16,28),(24,.69,.145,31),(32,1.33,.26,33),
                 (40,.82,.193,38),(44,1.54,.32,28),(52,.73,.21,33),(60,1.92,.29,28),
                 (68,1.04,.16,35),(76,1.72,.27,36),(86,.7,.12,33),(92,1.56,.38,31)]:
    rush(at-.016,d,v*.143,(-1 if at%8==0 else 1))
    impact(at,v,m)

# Decorrelated plate and early chamber reflections.
def reverb(src):
    t=time(3.47)
    ir=np.zeros_like(t)
    for lo,hi,rt in [(150,540,3.48),(600,2400,2.58),(2500,6600,1.21)]:
        ir+=noise(t,lo,hi)*exp(-6.91*t/rt)*rise(t-.024,.075)
    ir*=.87/np.linalg.norm(ir)
    for a,v in [(.041,.27),(.073,-.21),(.103,.17),(.153,.16),(.198,-.14),(.263,.11)]:
        ir[round((a+rng.uniform(-.008,.008))*SR)]+=v
    out=np.zeros_like(src)
    n=2**19
    H=np.fft.rfft(ir,n)
    for i in range(0,len(src),n//2):
        z=np.fft.irfft(H*np.fft.rfft(src[i:i+n//2].astype(float),n),n)
        out[i:i+n]+=z[:len(out[i:i+n])]
    return out
mix=dry.copy()
for j in (0,1):
    mix[:,j]+=reverb(.72*hall[:,j]+.28*hall[:,1-j])
# Gentle tape compression, preserve space for narration, peak -1.5 dBFS.
mix*=env(time(96),.035,1.52)[:,None]
mix=np.tanh(mix*1.43)
mix*=.8414/np.max(abs(mix))
def db(x):
    return np.round(20*np.log10(np.maximum(1e-8,x)),1)
print('RMS',db(np.sqrt(np.mean(mix**2))),'peak',db(np.max(np.abs(mix))),'L/R correlation',round(np.corrcoef(mix.T)[0,1],3))
for a,b in [(0,8),(8,16),(16,32),(32,44),(44,60),(60,76),(76,86),(86,92),(92,96)]:
    y=mix[a*SR:b*SR,:]
    print(a,b,'RMS',db(np.sqrt(np.mean(y**2))),'peak',db(np.max(np.abs(y))))
with wave.open('.scratch/score.wav','wb') as w:
    w.setparams((2,2,SR,0,'NONE',''))
    w.writeframes(np.round(mix*32767).astype('<i2').tobytes())
