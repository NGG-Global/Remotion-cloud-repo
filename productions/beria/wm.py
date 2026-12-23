# Single-connection Wikimedia fetcher. Honours Retry-After exactly.
import img,os,time,subprocess,glob
D=img.D
def want():
    L=[('film','belomor.webm','Беломорско-Балтийский водный путь (1933) документальный фильм.webm')]
    for f in ['img1.txt','img3.txt','img2.txt','img4.txt']+sorted(glob.glob('img[5-9].txt')):
        for l in open(f):
            if '|' in l:
                k,n=l.strip().split('|',1); L.append(('still',k+os.path.splitext(n)[1].lower(),n))
    return [(k,(D if k=='still' else D.replace('stills','film'))+o,n) for k,o,n in L]
bad=set(); time.sleep(int(os.environ.get('W','600')))
while True:
    todo=[x for x in want() if not os.path.exists(x[1]) and x[2] not in bad]
    if not todo: print('ALL DONE',flush=True); break
    k,o,n=todo[0]
    h=subprocess.run(['curl','-s','-m','900' if k=='film' else '60','-A','DocumentaryResearch/1.0','-D','cache/hdr','-o',o+'.tmp','-w','%{http_code}',img.url(n)],capture_output=True,text=True).stdout
    if h=='200': os.rename(o+'.tmp',o); print('ok',os.path.basename(o),flush=True); time.sleep(5)
    elif h=='429':
        ra=[l.split(':')[1].strip() for l in open('cache/hdr') if l.lower().startswith('retry-after')]
        w=int(ra[0]) if ra else 60; print('wait',w,flush=True); time.sleep(w+5)
    else: print('bad',h,n,flush=True); bad.add(n); time.sleep(5)
