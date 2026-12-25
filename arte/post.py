import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2, numpy as np
def read(p):
    import OpenEXR
    f=OpenEXR.File(p); ch=f.channels(); c=ch.get('RGBA') or ch.get('RGB'); x=c.pixels.astype(np.float32)
    return x[...,[2,1,0]+([3] if x.shape[2]==4 else [])]
def aces(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def finish(src,dst,expo=1.0,bloom=.9,sat=1.12,vig=.35,q=92,size=None):
    a=read(src); rgb=np.nan_to_num(a[...,:3]); al=a[...,3:] if a.shape[2]==4 else None; h,w=rgb.shape[:2]
    hi=np.clip(rgb-1.1,0,7); B=np.zeros_like(rgb); base=max(w,h)
    sm=cv2.resize(hi,(w//4,h//4),interpolation=cv2.INTER_AREA)
    for s,k in ((.004,.55),(.012,.40),(.035,.28),(.09,.20)): B+=cv2.resize(cv2.GaussianBlur(sm,(0,0),base*s/4),(w,h))*k
    x=aces((rgb+B*bloom*.55)*expo); 
    g=x@np.array([.114,.587,.299],np.float32); x=np.clip(g[...,None]+(x-g[...,None])*sat,0,1)
    x=np.power(x,1/2.2); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=((xx/w-.5)**2+(yy/h-.5)**2)*2; x*=(1-vig*np.clip(d,0,1)**1.3)[...,None]
    o=(x*255).astype(np.uint8)
    if al is not None and al.min()<.99:
        A=np.maximum(al[...,0],np.clip(B.max(2)*.5,0,1)); o=np.dstack([o,(np.clip(A,0,1)*255).astype(np.uint8)])
    if size: o=cv2.resize(o,size,interpolation=cv2.INTER_AREA)
    cv2.imwrite(dst,o,[cv2.IMWRITE_JPEG_QUALITY,q] if dst.endswith('jpg') else [])
    return o
