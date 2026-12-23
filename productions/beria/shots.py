# shots.py film : cuts by correlation of contrast-normalised 64x48 frames (robust to flicker and fading)
import subprocess,sys,numpy as np,json
f=sys.argv[1]; fps=12
p=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-i','assets/film/'+f,'-an','-vf',f'fps={fps},scale=64:48:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
prev=None;c=[]
while True:
    b=p.stdout.read(3072)
    if len(b)<3072: break
    a=np.frombuffer(b,np.uint8).astype('f4');s=a.std();a=(a-a.mean())/(s+2)
    c.append(1. if prev is None else float((a*prev).mean()));prev=a
c=np.array(c);cuts=[0.]
for i in range(1,len(c)):
    w=np.median(c[max(0,i-6):i+7])
    if c[i]<.62 and c[i]<w-.22 and i/fps-cuts[-1]>.5: cuts.append(round(i/fps,2))
cuts.append(round(len(c)/fps,2)); json.dump(cuts,open('cache/cuts/'+f.split('/')[-1]+'.json','w')); print(f,len(cuts),cuts[-1],flush=True)
