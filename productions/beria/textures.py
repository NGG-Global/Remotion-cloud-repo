import numpy as np
from PIL import Image,ImageFilter
D='assets/stills/'; r=np.random.default_rng(7)
def noise(w,h,s): 
    a=Image.fromarray((r.random((h//s+2,w//s+2))*255).astype('uint8')).resize((w,h),Image.BICUBIC); return np.asarray(a)/255.-.5
def tex(n,w,h,c,amp):
    v=sum(noise(w,h,s)*k for s,k in((1,.5),(3,.4),(40,.7),(220,1.2)))
    f=r.random((h,w))>.9994; v[f]-=.8
    y,x=np.mgrid[0:h,0:w]; e=np.minimum.reduce([x,y,w-1-x,h-1-y])/90.; v-=np.exp(-e)*1.1
    im=np.clip(np.array(c)[None,None]*(1+v[...,None]*amp),0,255).astype('uint8'); Image.fromarray(im).save(D+n,quality=90)
tex('tx_paper.jpg',1000,1400,(222,209,180),.11)
tex('tx_wide.jpg',1600,900,(206,192,162),.13)
tex('tx_wood.jpg',1600,900,(38,29,24),.35)
