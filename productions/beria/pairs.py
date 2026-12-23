# pairs.py film out.jpg t...: frame just before and just after each time
import sys,subprocess,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
F,o,*T=sys.argv[1:]
def g(t):
    t=float(t);r=[]
    d=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t-3/24-.005:.4f}','-i',F,'-an','-frames:v','6','-vf','scale=224:126','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    a=np.frombuffer(d,np.uint8).reshape(-1,126,224,3);x=np.hstack([a[1],a[4]]).copy();cv2.putText(x,f'{t:.2f}',(4,16),0,.5,(0,255,255),1);cv2.rectangle(x,(0,0),(447,125),(0,0,200),1);return x
with ThreadPoolExecutor(4) as e:R=list(e.map(g,T))
while len(R)%4:R.append(R[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(R[i:i+4]) for i in range(0,len(R),4)]))
