#!/usr/bin/env python3
"""qc.py film: format, length, black/frozen picture, stray cuts against the cut list, audio against the supplied narration."""
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1];sys.argv=['x','qc'];import cut
def sh(c): return subprocess.run(c,shell=True,capture_output=True)
print(sh(f"ffprobe -v error -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,color_space,color_range,sample_rate,channels,nb_frames,duration:format=duration,size,bit_rate -of default=nw=1 '{F}'").stdout.decode().replace('\n',' '))
FR=cut.TOT
def vid(k):
    a=k*FR//4;b=(k+1)*FR//4
    d=sh(f"ffmpeg -v error -threads 1 -ss {a/24-.005 if a else 0:.4f} -i '{F}' -an -frames:v {b-a} -vf scale=64:36:flags=area,format=gray -f rawvideo -").stdout
    return np.frombuffer(d,np.uint8).reshape(-1,64*36)
def aud():
    A=[np.frombuffer(sh(f"ffmpeg -v error -i '{f}' -vn -ac 1 -ar 8000 -f s16le -").stdout,np.int16).astype('f4') for f in(F,'source-audio/beria.mp3')];n=min(map(len,A))
    r=[]
    for t in(5,300,630,900,1200,1255):
        x=A[0][t*8000:t*8000+32000];y=A[1][t*8000:t*8000+32000];c=np.fft.irfft(np.fft.rfft(x,65536)*np.conj(np.fft.rfft(y,65536)));l=int(c.argmax());l=l-65536 if l>32768 else l
        r.append((t,round(l/8,2),round(float(c.max()/np.sqrt((x*x).sum()*(y*y).sum())),4)))
    return len(A[0])/8000,len(A[1])/8000,r
with ThreadPoolExecutor(5) as ex: au=ex.submit(aud);V=np.concatenate(list(ex.map(vid,range(4))));au=au.result()
print('frames decoded',len(V),'expected',FR,'| audio s, source s, (t, offset ms, correlation):',au)
f=V.astype('f4');S=cut.load();B=[s['f0'] for s in S]
def runs(m,n):
    o=[];s=None
    for i,x in enumerate(list(m)+[False]):
        if x and s is None:s=i
        if not x and s is not None:
            if i-s>=n:o.append((round(s/24,2),round(i/24,2)))
            s=None
    return o
print('near black >=0.5s:',runs(f.max(1)<26,12));print('frozen >=1s:',runs(np.r_[False,np.abs(np.diff(f,axis=0)).mean(1)<.02],24))
z=(f-f.mean(1,keepdims=True))/(f.std(1,keepdims=True)+2);c=np.r_[1,(z[1:]*z[:-1]).mean(1)]
bad=[]
for i in range(1,len(c)):
    if c[i]<.7 and c[i]<np.median(c[max(0,i-8):i+9])-.2:
        d=min(abs(i-b) for b in B);s=[s for s in S if s['f0']<=i][-1]
        if d and s['k']=='f': bad.append((round(i/24,2),s['n'],'L%d'%s['ln'],'%+.2fs into %.2f'%((i-s['f0'])/24,(s['f1']-s['f0'])/24)))
print('unplanned cuts inside footage:',len(bad));[print('  ',*b) for b in bad]
