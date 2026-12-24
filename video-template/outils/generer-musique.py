import numpy as np, wave, sys
SR=44100; BPM=118; beat=60/BPM; bar=4*beat
DUR=float(sys.argv[2]); N=int(SR*DUR); t=np.arange(N)/SR
out=np.zeros(N)
rng=np.random.default_rng(3)
def lp(x,a):  # one-pole lowpass
    y=np.empty_like(x); acc=0.0
    for i in range(len(x)): acc+=a*(x[i]-acc); y[i]=acc
    return y
def note(f): return 440*2**((f-69)/12)
def saw(f,n,det=0): 
    tt=np.arange(n)/SR; return 2*((tt*f*(1+det))%1)-1
def add(sig,start):
    i=int(start*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=sig[:j-i]
# progression Am F C G (midi roots)
prog=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55,60]),(55,[55,59,62])]
nbars=int(np.ceil(DUR/bar))
for b in range(nbars):
    root,ch=prog[b%4]; t0=b*bar
    # pad
    n=int(bar*SR); env=np.minimum(1,np.arange(n)/(0.3*SR))*np.minimum(1,(n-np.arange(n))/(0.3*SR))
    pad=sum(saw(note(m+12),n,d) for m in ch for d in (-0.003,0.003))
    add(lp(pad,0.04)*env*0.05,t0)
    # bass: 8th notes
    for k in range(8):
        n=int(beat/2*SR); e=np.exp(-np.arange(n)/SR*6)
        s=np.sin(2*np.pi*note(root-12)*np.arange(n)/SR)+0.3*saw(note(root-12),n)
        add(lp(s,0.08)*e*0.22,t0+k*beat/2)
    # pluck arpeggio 16ths
    arp=ch+[ch[1]+12]
    for k in range(16):
        n=int(0.25*SR); e=np.exp(-np.arange(n)/SR*18)
        m=arp[k%len(arp)]+12
        s=saw(note(m),n)*0.6+np.sin(2*np.pi*note(m)*np.arange(n)/SR)
        add(lp(s,0.15)*e*0.05,t0+k*beat/4)
    # drums (from bar 1 on, intro bar lighter)
    for k in range(4):
        n=int(0.35*SR); tt=np.arange(n)/SR
        f=50+90*np.exp(-tt*30); kick=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
        if b>0: add(kick*0.45,t0+k*beat)
        n2=int(0.06*SR); hat=rng.standard_normal(n2)*np.exp(-np.arange(n2)/SR*70)
        hat=hat-lp(hat,0.5)
        add(hat*0.07,t0+k*beat+beat/2)
        if k in (1,3) and b>0:
            n3=int(0.2*SR); cl=rng.standard_normal(n3)*np.exp(-np.arange(n3)/SR*25); cl=cl-lp(cl,0.2)
            add(cl*0.09,t0+k*beat)
# fades
fi=np.minimum(1,t/1.0); fo=np.minimum(1,(DUR-t)/2.0)
out*=fi*fo
out/=np.max(np.abs(out))*1.12
st=np.stack([out,np.roll(out,int(0.012*SR))],1)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
