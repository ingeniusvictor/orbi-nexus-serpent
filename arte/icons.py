import cv2,numpy as np,os
A='./'; P='../'
bg=cv2.imread(A+'ic_fondo.png',-1)[...,:3]; fg=cv2.imread(A+'ic_serpiente.png',-1).astype(np.float32); fg[...,:3]=np.clip(fg[...,:3]*np.array([.97,.965,1.06]),0,255)
Z=lambda x:cv2.resize(x[62:62+665,66:66+665],(864,864),interpolation=cv2.INTER_CUBIC)  # la cabeza manda en tamaño chico
bg=Z(bg); fg=np.clip(Z(fg),0,255)
bg=np.clip(bg.astype(np.float32)*.92,0,255)
a=fg[...,3:]/255; full=np.clip(bg*(1-a)+fg[...,:3]*a,0,255).astype(np.uint8)
R=P+'android/res/'
cv2.imwrite(R+'drawable-xxxhdpi/icon_bg.png',cv2.resize(bg.astype(np.uint8),(432,432),interpolation=cv2.INTER_AREA)); cv2.imwrite(R+'drawable-xxxhdpi/icon_fg.png',cv2.resize(fg.astype(np.uint8),(432,432),interpolation=cv2.INTER_AREA))
n=864; c=int(n*(1-72/108)/2); crop=full[c:n-c,c:n-c]
def rnd(im,r):
    h=im.shape[0]; m=np.zeros((h*4,h*4),np.uint8); q=int(r*h*4); cv2.rectangle(m,(q,0),(h*4-q,h*4),255,-1); cv2.rectangle(m,(0,q),(h*4,h*4-q),255,-1)
    for x in(q,h*4-q):
        for y in(q,h*4-q): cv2.circle(m,(x,y),q,255,-1)
    return np.dstack([im,cv2.resize(m,(h,h),interpolation=cv2.INTER_AREA)])
s512=cv2.resize(crop,(512,512),interpolation=cv2.INTER_CUBIC); s192=cv2.resize(crop,(192,192),interpolation=cv2.INTER_AREA)
cv2.imwrite(R+'drawable-xxxhdpi/icon.png',rnd(s192,.2)); cv2.imwrite(R+'drawable/icon.png',cv2.resize(rnd(s192,.2),(96,96),interpolation=cv2.INTER_AREA))
I=P+'public/icons/'; cv2.imwrite(I+'icon-512.png',rnd(s512,.2)); cv2.imwrite(I+'icon-192.png',rnd(s192,.2)); cv2.imwrite(I+'icon-maskable-512.png',cv2.resize(full[int(n*.1):int(n*.9),int(n*.1):int(n*.9)],(512,512),interpolation=cv2.INTER_AREA))
cv2.imwrite(A+'ORBI_Nexus_Serpent_icono_512.png',s512)
m=np.zeros((512,512),np.uint8); cv2.circle(m,(256,256),256,255,-1,cv2.LINE_AA); pv=np.hstack([rnd(s512,.2)[...,:3],(s512*(m[...,None]/255)).astype(np.uint8),cv2.copyMakeBorder(cv2.resize(rnd(s192,.2)[...,:3],(96,96)),208,208,20,20,0)]); cv2.imwrite(A+'p.jpg',pv)
