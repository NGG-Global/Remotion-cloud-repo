import hashlib,urllib.parse,subprocess,sys,os,time
from concurrent.futures import ThreadPoolExecutor
D='/home/user/Remotion-cloud-repo/productions/beria/assets/stills/'
def url(n):
    n=n.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest()
    return f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(n)}"
def get(line):
    k,n=line.strip().split('|',1);o=D+k+os.path.splitext(n)[1].lower()
    if os.path.exists(o): return 'have '+k
    time.sleep(1.5)
    for i in range(2):
        c=subprocess.run(['curl','-s','-m','40','-A','DocumentaryResearch/1.0','-o',o,'-w','%{http_code}',url(n)],capture_output=True,text=True).stdout
        if c=='200': return f'ok {k} {os.path.getsize(o)//1000}KB'
        if os.path.exists(o): os.remove(o)
        if c=='404': break
        time.sleep(12)
    return f'FAIL {c} {k} {n}'
if __name__=='__main__':
    with ThreadPoolExecutor(1) as ex:
        for r in ex.map(get,[l for l in open(sys.argv[1]) if '|' in l]): print(r)
