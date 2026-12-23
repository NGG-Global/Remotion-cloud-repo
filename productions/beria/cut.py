#!/usr/bin/env python3
"""Picture edit: reads edl.txt and renders the film.
  cut.py check            validate timing, sources and source-cut collisions
  cut.py proof A B        contact sheet of shots starting between A and B seconds
  cut.py part i n         render slice i of n to renders/part_i.mp4
EDL line:  start | f:reel@in  or  s:still  or  a:Anim@in  [ // fallback ] | options
Options: sp=speed  y=0..1 crop height  z=1>1.06 push  p=cx,cy,z>cx,cy,z still move  x=sec dissolve in  col=1 keep colour  g=gamma  blk=sec fade from black  out=sec fade to black"""
import sys,os,json,subprocess,re,numpy as np,cv2
P=os.path.dirname(os.path.abspath(__file__));os.chdir(P);FPS=24;W,H=1280,720;END=1263.175;TOT=int(np.ceil(END*FPS))
cv2.setNumThreads(1)
def still(n):
    for e in('.jpg','.png','.jpeg','.tif'):
        if os.path.exists(f'assets/stills/{n}{e}'): return f'assets/stills/{n}{e}'
def film(n):
    p=f'assets/proxy/{n}.mp4'
    if os.path.exists(p): return p
    if os.path.exists(f'assets/film/{n}.mp4'): return f'assets/film/{n}.mp4'
def load():
    S=[]
    for ln,l in enumerate(open('edl.txt'),1):
        l=l.split('#')[0].strip()
        if not l: continue
        a,src,*o=[x.strip() for x in l.split('|')];o=dict(kv.split('=',1) for kv in ' '.join(o).split());pick=None
        for c in src.split('//'):
            k,r=c.strip().split(':',1);r,_,i=r.partition('@')
            co=dict(o)
            if ' ' in i: i,*ex=i.split();co.update(kv.split('=',1) for kv in ex)
            if ' ' in r: r,*ex=r.split();co.update(kv.split('=',1) for kv in ex)
            path={'f':film,'s':still,'a':lambda n:(lambda q:q if os.path.exists(q) else None)(f'scenes/anim/{n}.mp4')}[k](r) or (k=='a' and sys.argv[1]=='check' and f'scenes/anim/{r}.mp4')
            if path: pick=dict(k=k,n=r,path=path,i=float(i or 0),o=co);break
        if not pick: print(f'line {ln}: MISSING {src}');MISS.append(ln);continue
        pick.update(f0=round(float(a)*FPS),ln=ln,src=src);S.append(pick)
    for s,t in zip(S,S[1:]+[None]): s['f1']=t['f0'] if t else TOT; s['tail']=round(float(t['o'].get('x',0))*FPS) if t else 0
    for s in S: fit(s)
    return S
CUTS={};MISS=[]
# soft cuts and dissolves the detector misses, found by eye
X=dict(mayday50=[260.0,263.75,267.95,275.3,278.4],lenin=[35.3,37.45,39.9,136.85,140.4],russia1=[643.9,647.3,649.9,651.95,716.4,719.35,746.8,748.9,460.2],atomic=[226.0,230.6,1729.8,1733.4,1737.2,1745.0,1749.7],
 russia2=[2264.9],moviecamera=[1751.0,409.0,413.3,1567.0,1569.9,1572.4],potsdam=[98.8])
def fit(s):
    '''keep a footage shot inside its source shot: slide the in-point, then slow down to at most 0.72x'''
    if s['k']!='f': return
    p='cache/cuts/'+os.path.basename(s['path'])+'.json'
    if not os.path.exists(p): return
    J=CUTS.setdefault(p,sorted(json.load(open(p))+X.get(s['n'],[])));J=[x for x in J if not(s['n']=='mayday50' and 355<x<356)];a=max(x for x in J if x<=s['i']+.3);b=min([x for x in J if x>s['i']+.3] or [J[-1]]);a+=.12;b-=.12
    d=(s['f1']-s['f0']+s['tail'])/FPS;sp=float(s['o'].get('sp',1))
    if s['i']<a: s['i']=a
    if s['i']+d*sp>b:
        s['i']=max(a,b-d*sp)
        if s['i']+d*sp>b+.01:
            s['o']['sp']=sp=(b-a)/d;s['i']=a
            if sp<.72: s['bad']=f"source shot {a:.1f}-{b:.1f} too short for {d:.1f}s";s['o']['sp']='.72'
def levels(s,L=None):
    lo,hi=np.percentile(L,[.6,99.4]);lo=min(lo,70);hi=max(hi,lo+45);x=np.clip((np.arange(256)-lo)/(hi-lo),0,1)
    med=np.clip((np.median(L)-lo)/(hi-lo),.05,.95);g=np.clip(np.log(.40)/np.log(med),.72,1.35)*float(s['o'].get('g',1));x=x**g
    return (12+x*222).astype(np.uint8)
def rng(s,key,d): 
    a,_,b=s['o'].get(key,d).partition('>');return [np.array([float(v) for v in q.split(',')]) for q in(a,b or a)]
TINT=np.array([-5.,0.,4.5],np.float32)  # B,G,R offset: shared warm silver tone
TL=np.clip(np.arange(256,dtype=np.float32)[:,None]+TINT,0,255).astype(np.uint8)[None].transpose(1,0,2)
def tone(g): return cv2.LUT(cv2.merge([g,g,g]),TL)
def frames(s,n):
    """yield n BGR frames"""
    k,o=s['k'],s['o'];N=max(1,s['f1']-s['f0'])
    if k=='a':
        p=subprocess.Popen(['ffmpeg','-v','error','-ss',f"{s['i']:.3f}",'-i',s['path'],'-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE);last=None
        for i in range(n):
            b=p.stdout.read(W*H*3);last=np.frombuffer(b,np.uint8).reshape(H,W,3) if len(b)==W*H*3 else last;yield last
        p.kill();return
    if k=='s':
        im=cv2.imread(s['path']);h,w=im.shape[:2]
        if not int(o.get('col',0)): im=tone(levels(s,cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)[::4,::4])[cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)])
        else:
            f=im.astype(np.float32);g=f.mean(2,keepdims=True);im=np.clip((g+(f-g)*.62)*np.array([.86,.93,.98],np.float32)*.94,0,255).astype(np.uint8)
        fit1='fit' in o;sc=H/h if fit1 else max(W/w,H/h)
        while sc<.45: im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);h,w=im.shape[:2];sc=H/h if fit1 else max(W/w,H/h)
        if fit1:
            k2=max(8,int(w*.10));m=np.ones(w,np.float32);r=.5-.5*np.cos(np.pi*(np.arange(k2)+.5)/k2);m[:k2]=r;m[-k2:]=r[::-1];bg=np.array([13,17,20],np.float32);im=(bg+(im-bg)*m[None,:,None]).astype(np.uint8)
        A,B=rng(s,'p','.5,.5,1.02>.5,.5,1.10')
        for i in range(n):
            u=(i+s.get('sk',0))/N;u=u if 'lin' in o else .5*u+.5*u*u*(3-2*u);cx,cy,z=A+(B-A)*u;q=sc*z;hx,hy=W/2/q/w,H/2/q/h
            cx=min(max(cx,hx),1-hx) if not fit1 else cx;cy=min(max(cy,hy),1-hy)
            yield cv2.warpAffine(im,np.float32([[q,0,W/2-cx*w*q],[0,q,H/2-cy*h*q]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(13,17,20))
        return
    sp=float(o.get('sp',1));y=float(o.get('y',.42));m=float(o.get('m',.07))
    pr=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height,sample_aspect_ratio','-of','json',s['path']],capture_output=True,text=True).stdout)['streams'][0]
    w,h=pr['width'],pr['height'];sar=[int(v) for v in pr.get('sample_aspect_ratio','1:1').replace('N/A','1:1').split(':')];sar=sar[0]/sar[1] if sar[0] and sar[1] else 1
    if s['n']=='funeral': # 4:3 picture pillarboxed inside a 16:9 file
        bw=h*4/3/sar;x0=(w-bw)/2
    else: bw=w;x0=0
    cw=bw*(1-m*2);ch=min(cw*sar*9/16,h*(1-m));cx=x0+bw*m;cy=(h-ch)*(m/2+(1-m)*y)
    vf=f"setpts=(PTS-STARTPTS)/{sp},fps={FPS},crop={int(cw)}:{int(ch)}:{int(cx)}:{int(cy)},scale={W}:{H}:flags=lanczos,unsharp=5:5:0.45,format=gray"
    pre=['-ss',f"{max(0,s['i']-.01):.3f}",'-i',s['path']]
    p=subprocess.Popen(['ffmpeg','-v','error','-threads','2',*pre,'-an','-vf',vf,'-frames:v',str(n),'-f','rawvideo','-'],stdout=subprocess.PIPE);buf=[]
    def rd():
        b=p.stdout.read(W*H);return np.frombuffer(b,np.uint8).reshape(H,W) if len(b)==W*H else None
    while len(buf)<min(n,30):
        q=rd()
        if q is None: break
        buf.append(q)
    if not buf: raise SystemExit(f"no frames line {s['ln']} {s['src']}")
    lut=levels(s,np.stack([q[::12,::12] for q in buf]));za,zb=[float(v[0]) for v in rng(s,'z','1')];last=buf[-1]
    for i in range(n):
        q=buf[i] if i<len(buf) else rd()
        if q is None: q=last
        last=q;z=za+(zb-za)*i/N
        if z!=1: q=cv2.warpAffine(q,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
        yield tone(cv2.LUT(q,lut))
    p.kill()
R=np.random.default_rng(3);GR=[cv2.GaussianBlur(R.normal(0,1,(H,W)).astype(np.float32),(0,0),.8)*2.6*1.9 for _ in range(12)]
yy,xx=np.mgrid[0:H,0:W];V=np.clip(1.06-.30*(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)**1.2*.5,.6,1).astype(np.float32)[...,None]
GI=[cv2.merge([np.round(g).astype(np.int16)]*3) for g in GR];GA=[cv2.merge([np.round(g*.75).astype(np.int16)]*3) for g in GR];V3=cv2.merge([V[...,0]]*3)
def finish(f,n,s):
    x=cv2.multiply(f,V3,dtype=cv2.CV_8U) if s['k']!='a' else f
    x=cv2.add(x,(GA if s['k']=='a' else GI)[(n*7+n//12)%12],dtype=cv2.CV_8U)
    o=s['o'];a=1.;i=n-s['f0']
    if 'blk' in o: a=min(a,i/(float(o['blk'])*FPS))
    if 'out' in o: a=min(a,(s['f1']-1-n)/(float(o['out'])*FPS))
    return x if a>=1 else cv2.convertScaleAbs(x,alpha=max(0,a))
def render(S,f0,f1,out):
    e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','2','-preset','faster','-crf','19','-g','48','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','12288',out],stdin=subprocess.PIPE)
    tail=[]
    for s in S:
        if s['f1']+s['tail']<=f0 or s['f0']>=f1: continue
        for j,f in enumerate(frames(s,s['f1']-s['f0']+s['tail'])):
            n=s['f0']+j
            if n>=s['f1']: tail.append((n,f));continue
            for q,(m,t) in enumerate(tail):
                if m==n: d=round(float(s['o'].get('x',0))*FPS);u=(j+1)/(d+1);f=cv2.addWeighted(t,1-u,f,u,0);break
            if f0<=n<f1: e.stdin.write(finish(f,n,s).tobytes())
        tail=[t for t in tail if t[0]>=s['f1']]
    e.stdin.close();e.wait()
def check(S):
    bad=0;use={}
    if S[0]['f0']: print('does not start at 0')
    for s in S:
        d=(s['f1']-s['f0'])/FPS
        if d<=0: print('ORDER line',s['ln']);bad+=1
        if s.get('bad'): print('SHORT line',s['ln'],s['n'],s['i'],s['bad'])
        if s['k']=='f':
            a=s['i'];b=a+(d+s['tail']/FPS)*float(s['o'].get('sp',1));c='cache/cuts/'+os.path.basename(s['path'])+'.json'
            if os.path.exists(c):
                J=json.load(open(c));h=[x for x in J if a+.05<x<b-.05]
                if h or b>J[-1]: print(f"CUT line {s['ln']} {s['n']} {a:.1f}-{b:.1f} crosses {h}");bad+=1
            for (x,y,l) in use.get(s['n'],[]):
                if a<y and x<b: print(f"REPEAT line {s['ln']} {s['n']} {a:.1f} also line {l}")
            use.setdefault(s['n'],[]).append((a,b,s['ln']))
    D=[(s['f1']-s['f0'])/FPS for s in S];T={k:sum(d for d,s in zip(D,S) if s['k']==k) for k in 'fsa'}
    print(len(S),'shots; mean',round(np.mean(D),2),'max',max(D),'| seconds footage/stills/anim',{k:round(v) for k,v in T.items()},'problems',bad)
if __name__=='__main__':
    S=load();c=sys.argv[1]
    if c=='check': check(S)
    elif c=='proof':
        from concurrent.futures import ThreadPoolExecutor
        a,b=float(sys.argv[2]),float(sys.argv[3]);Q=[s for s in S if a<=s['f0']/FPS<b]
        def g(s):
            n=s['f1']-s['f0'];o=[]
            for i in(2,n-3):
                q=dict(s);sk=max(0,i)
                if s['k']=='s': q['sk']=sk
                else: q['i']=s['i']+sk/FPS*(float(s['o'].get('sp',1)) if s['k']=='f' else 1)
                for f in frames(q,1): o.append(cv2.resize(finish(f,s['f0']+max(i,14 if 'blk' in s['o'] else i),s),(320,180),interpolation=cv2.INTER_AREA))
            q=np.hstack(o if len(o)==2 else [o[0]]*2);cv2.putText(q,f"{s['f0']/FPS:.1f} {s['n']} L{s['ln']}",(5,15),0,.5,(0,255,255),1);return q
        with ThreadPoolExecutor(4) as ex:o=list(ex.map(g,Q))
        while len(o)%3:o.append(np.zeros_like(o[0]))
        cv2.imwrite(f'cache/sheets/cut_{int(a)}.jpg',np.vstack([np.hstack(o[i:i+3]) for i in range(0,len(o),3)]));print(len(Q))
    elif c=='part':
        if MISS: raise SystemExit('missing sources: '+str(MISS))
        i,n=int(sys.argv[2]),int(sys.argv[3]);b=[S[min(range(len(S)),key=lambda q:abs(S[q]['f0']-TOT*k/n))]['f0'] for k in range(n)]+[TOT]
        import hashlib
        body=open('cut.py').read();body=body[body.index('def levels'):body.index('def check')]
        key=hashlib.sha256((body+repr([(s,os.path.getmtime(s['path'])) for s in S if s['f1']+s['tail']>b[i] and s['f0']<b[i+1]])+str(b[i:i+2])).encode()).hexdigest()
        o=f'scenes/part_{i:02d}';ok=os.path.exists(o+'.key') and open(o+'.key').read()==key and os.path.exists(o+'.mp4')
        if ok: print('cached',i);raise SystemExit
        render(S,b[i],b[i+1],o+'.tmp.mp4');os.replace(o+'.tmp.mp4',o+'.mp4');open(o+'.key','w').write(key);print('part',i,b[i],b[i+1])
