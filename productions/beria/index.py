# index.py film start end : labelled mid-frame of every shot >=1.6s in range
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
f,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);mn=float(sys.argv[4]) if len(sys.argv)>4 else 1.6
c=json.load(open(f"cache/cuts/{f.split('/')[-1]}.json"));S=[(x,y) for x,y in zip(c,c[1:]) if y-x>=mn and x>=a and x<b][:132]
def g(k):
    i,(x,y)=k;o=f'cache/ix/{f.split('/')[-1]}_{int(a)}_{i:03d}.jpg'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{(x+y)/2:.2f}','-i','assets/film/'+f,'-frames:v','1','-vf',f"scale=190:142,drawtext=text='{x:.1f} +{y-x:.1f}':fontsize=17:fontcolor=yellow:box=1:boxcolor=black",o]);return o
import os;os.makedirs('cache/ix',exist_ok=True)
with ThreadPoolExecutor(3) as ex:o=list(ex.map(g,enumerate(S)))
o=[x for x in o if os.path.exists(x)];subprocess.run(['montage',*o,'-geometry','+2+2','-tile','10x','-background','#222',f'cache/sheets/ix_{f.split('/')[-1]}_{int(a)}.jpg']);[os.remove(x) for x in o if os.path.exists(x)];print(len(o))
