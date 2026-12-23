# strip.py out film:a:b ... : one labelled thumbnail per 0.5 s
import sys,subprocess,os
from concurrent.futures import ThreadPoolExecutor
def g(x):
    f,a,b=x.split(':');a=float(a);b=float(b);p=f'assets/proxy/{f}.mp4';p=p if os.path.exists(p) else f'assets/film/{f}.mp4';o=f'cache/ix/st_{f}_{a}.png'
    n=min(26,int((b-a)*2)+1)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-i',p,'-frames:v','1','-vf',f"fps=2,scale=140:105,drawtext=text='%{{eif\\:{a}*10+t*10\\:d}}':fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=26x1:nb_frames={n}",o]);return o
with ThreadPoolExecutor(4) as ex:o=list(ex.map(g,sys.argv[2:]))
subprocess.run(['convert',*o,'-append','cache/sheets/'+sys.argv[1]])
