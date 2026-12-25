import cv2,os,numpy as np
A='./'; O='../public/assets/shell/'; os.makedirs(O,exist_ok=True)
def w(src,dst,q,size=None):
    if not os.path.exists(A+src): return
    a=cv2.imread(A+src,-1)
    if size: a=cv2.resize(a,size,interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+dst,a,[cv2.IMWRITE_WEBP_QUALITY,q]); print(dst,a.shape,os.path.getsize(O+dst)//1024,'KB')
import sys; sys.path.insert(0,A); import post
for o in 'vh':
    if os.path.exists(A+f'cover_{o}_serpiente.exr'): post.finish(A+f'cover_{o}_serpiente.exr',A+f'cover_{o}_serpiente.png',expo=.80,sat=1.32,vig=0,bloom=.8)
    _a=cv2.imread(A+f'cover_{o}_serpiente.png',-1).astype(np.float32); _a[...,:3]*=np.array([.97,.965,1.06]); cv2.imwrite(A+f'cover_{o}_serpiente.png',np.clip(_a,0,255).astype(np.uint8))
    w(f'cover_{o}_fondo.png',f'portada-{o}-fondo.webp',80); w(f'cover_{o}_serpiente.png',f'portada-{o}-serpiente.webp',84)
w('vort.png','vortice.webp',74)
for m,n in(('red_vital','red-vital'),('assault','assault'),('survival','supervivencia'),('vital_flow','vital-flow')): w(f'm_{m}.jpg',n+'.webp',82)
