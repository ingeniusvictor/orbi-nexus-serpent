"""Arte de ORBI Nexus Serpent: serpiente blindada con nueve núcleos. Geometría propia, generada por código."""
import bpy, bmesh, math, random, sys
import numpy as np
from mathutils import Vector, Matrix, noise
ENER=[(1.0,.62,.05),(.05,.45,1.0),(.55,.95,1.0),(1.0,.16,.03),(1.0,.05,.42),(.45,1.0,.05),(1.0,.34,.0),(.05,1.0,.5),(.62,.12,1.0)]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def nodes(name):
    m=bpy.data.materials.new(name); 
    try: m.use_nodes=True
    except Exception: pass
    return m,m.node_tree.nodes,m.node_tree.links
def metal(name,col,rough=.28,var=.12,bump=.05,coat=0.0,scale=6,metallic=1.0):
    m,n,l=nodes(name); b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value=metallic; b.inputs['Coat Weight'].default_value=coat
    tc=n.new('ShaderNodeTexCoord'); ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=scale; ns.inputs['Detail'].default_value=8
    l.new(tc.outputs['Object'],ns.inputs['Vector'])
    r=n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough-var; r.inputs['To Max'].default_value=rough+var; l.new(ns.outputs['Fac'] if 'Fac' in ns.outputs else ns.outputs[0],r.inputs['Value']); l.new(r.outputs[0],b.inputs['Roughness'])
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.3; cr.color_ramp.elements[1].position=.68
    cr.color_ramp.elements[0].color=(col[0]*.84,col[1]*.78,col[2]*.68,1); cr.color_ramp.elements[1].color=(*col,1); l.new(ns.outputs[0],cr.inputs[0])
    # canto desgastado y más claro
    ge=n.new('ShaderNodeNewGeometry'); pr=n.new('ShaderNodeValToRGB'); pr.color_ramp.elements[0].position=.5; pr.color_ramp.elements[1].position=.62
    pr.color_ramp.elements[0].color=(0,0,0,1); pr.color_ramp.elements[1].color=(1,1,1,1); l.new(ge.outputs['Pointiness'],pr.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(pr.outputs[0],mx.inputs[0]); l.new(cr.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(min(1,col[0]*1.15+.05),min(1,col[1]*1.25+.06),min(1,col[2]*1.6+.08),1); l.new(mx.outputs[2],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump*3; bp.inputs['Distance'].default_value=.02; l.new(ns.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def glow(name,col,s):
    m,n,l=nodes(name)
    for x in list(n):
        if x.type!='OUTPUT_MATERIAL': n.remove(x)
    e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=s; l.new(e.outputs[0],next(x for x in n if x.type=='OUTPUT_MATERIAL').inputs[0]); return m
def obj(name,verts,faces,mat,smooth=True,mods=()):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    for m in (mat if isinstance(mat,(list,tuple)) else [mat]): me.materials.append(m)
    for t,kw in mods:
        q=o.modifiers.new(t,t)
        for k,v in kw.items(): setattr(q,k,v)
    return o
class Spine:
    def __init__(s,pts,rad,up=(0,0,1),n=1600,cam=None,free=4.0):
        P=[Vector(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; raw=[]
        for i in range(1,len(P)-2):
            for k in range(80):
                t=k/80; a,b,c,d=P[i-1:i+3]
                raw.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        raw.append(P[-2]); A=np.array([tuple(v) for v in raw]); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]
        s.L=d[-1]; u=np.linspace(0,s.L,n); s.p=np.stack([np.interp(u,d,A[:,k]) for k in range(3)],1); T=np.gradient(s.p,axis=0); s.t=T/np.linalg.norm(T,axis=1)[:,None]
        # el lomo se transporta desde la cabeza (final) hacia la cola
        U=np.zeros_like(s.t); w=np.array(up,float); 
        for i in range(n-1,-1,-1):
            w=w-s.t[i]*np.dot(w,s.t[i]); w/=np.linalg.norm(w); U[i]=w
        if cam is not None:  # el lomo mira a cámara, salvo en el cuello, que gira hasta la cabeza
            C=np.array(cam,float); V=C-s.p; V/=np.linalg.norm(V,axis=1)[:,None]; V=V*.75+np.array([0,0,.55]); V-=s.t*np.sum(V*s.t,1)[:,None]; V/=np.linalg.norm(V,axis=1)[:,None]
            for i in range(1,n):
                if np.dot(V[i],V[i-1])<0: pass
            k=np.clip((s.L-u-1.2)/free,0,1); k=(k*k*(3-2*k)); a=np.arctan2(np.sum(np.cross(U,V)*s.t,1),np.sum(U*V,1)); a=np.unwrap(a[::-1])[::-1]
            B=np.cross(s.t,U); U=U*np.cos(a*k)[:,None]+B*np.sin(a*k)[:,None]
        s.u=U; s.r=rad; s.n=n
    def at(s,d):
        x=np.clip(d/s.L*(s.n-1),0,s.n-1.001); i=int(x); f=x-i
        g=lambda a:a[i]*(1-f)+a[i+1]*f
        t=g(s.t); t/=np.linalg.norm(t); u=g(s.u); u-=t*np.dot(u,t); u/=np.linalg.norm(u); return g(s.p),t,u,np.cross(u,t)
    def pt(s,d,ang,rad):  # ang 0 = lomo, + = izquierda
        p,t,u,b=s.at(d); return Vector(p+(u*math.cos(ang)+b*math.sin(ang))*rad)
def tube(sp,a,b,n,k,mat,rf,name='tubo'):
    v=[];f=[]
    for i in range(n+1):
        d=a+(b-a)*i/n
        for j in range(k): v.append(sp.pt(d,2*math.pi*j/k,rf(d)))
    for i in range(n):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    return obj(name,v,f,mat)
def horn(base,ctrl,tip,r0,mat,k=10,n=18,flat=1.0,name='cuerno',ridge=.12,M=None,sink=.9):
    B,C,T=Vector(base),Vector(ctrl),Vector(tip); B=B-(C-B).normalized()*r0*sink; v=[];f=[]; pu=None
    for i in range(n+1):
        t=i/n; p=B*(1-t)**2+C*2*t*(1-t)+T*t*t; tg=(C-B)*2*(1-t)+(T-C)*2*t; tg.normalize()
        pu=(pu or Vector((0,0,1)) if abs(tg.z)<.95 or pu else Vector((1,0,0))); pu=(pu-tg*pu.dot(tg)).normalized(); s=tg.cross(pu)
        rr=r0*(1-t)**.8*(1+ridge*(math.sin(i*2.6)))*(1+.35*max(0,1-t*7))+.004
        for j in range(k): a=2*math.pi*j/k; v.append(p+pu*math.cos(a)*rr*flat+s*math.sin(a)*rr)
    for i in range(n):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f.append(tuple(range(k))[::-1])
    if M: v=[M@q for q in v]
    return obj(name,v,f,mat)
def loft(st,half,mat,M,mods,name,creases={2:.75,3:.85,6:.8,8:.6}):
    """st: estaciones; half(st)->puntos (y,z) de la mitad izquierda, del centro superior al centro inferior."""
    v=[];f=[];m=None
    for s in st:
        h=half(s); ring=h+[(-y,z) for y,z in reversed(h[1:-1])]; m=len(ring); v+=[Vector((s[0],y,z)) for y,z in ring]
    for i in range(len(st)-1):
        for j in range(m): f.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    f.append(tuple(range(m))[::-1]); f.append(tuple(range((len(st)-1)*m,len(st)*m)))
    o=obj(name,[M@q for q in v],f,mat,True,mods)
    at=o.data.attributes.new('crease_edge','FLOAT','EDGE'); half=m//2+1
    for e in o.data.edges:
        a,b=e.vertices[0]%m,e.vertices[1]%m; r=min(a,m-a) if a else 0
        if a==b and r in creases: at.data[e.index].value=creases[r]
    return o
def ellip(c,s,mat,M,rot=None,seg=20,name='e'):
    v=[];f=[];n=seg//2
    R=Matrix.Rotation(0,3,'X') if rot is None else rot
    for i in range(n+1):
        th=math.pi*i/n
        for j in range(seg): ph=2*math.pi*j/seg; v.append(M@(Vector(c)+R@Vector((s[0]*math.sin(th)*math.cos(ph),s[1]*math.sin(th)*math.sin(ph),s[2]*math.cos(th)))))
    for i in range(n):
        for j in range(seg): f.append((i*seg+j,(i+1)*seg+j,(i+1)*seg+(j+1)%seg,i*seg+(j+1)%seg))
    return obj(name,v,f,mat)
def serpent(pts,R=1.0,up=(0,0,1),pal=None,cores=True,jaw=26,tail=.12,head_scale=1.0,neck=.86,look=None,seg=.40,energy=(1.0,.5,.06),orb=True,eye=(.35,.95,1.0),corecols=ENER,spikes=1.0,cam=None):
    antes=set(bpy.data.objects)
    g=pal or (metal('oro',(1.0,.56,.13),.26,.11,.05,.3),metal('oro_claro',(1.0,.74,.34),.22,.08,.03,.3),metal('titanio',(.05,.06,.085),.34,.1,.06))
    gold,light,dark=g; hot=glow('energia',energy,3.2); hot2=glow('energia_fuerte',energy,7)
    sp0=Spine(pts,None,up,cam=cam)
    rf=lambda d:R*(tail+(1-tail)*min(1,(d/sp0.L)/.5)**.75)*(1-(1-neck)*max(0,min(1,(d-(sp0.L-3.2*R))/(3.2*R))))
    tube(sp0,0,sp0.L,420,20,hot,lambda d:rf(d)*.93,'nucleo')
    d=.02*sp0.L; i=0; plates=[]; nc=9; cpos=[sp0.L-(3.0*R+(k+.5)*(sp0.L*.70)/nc) for k in range(nc)] if cores else []
    while d<sp0.L-.35*R:
        r=rf(d); step=seg*r+.03*R; near=[k for k,c in enumerate(cpos) if abs(c-d)<step*.52]
        nx,nt=5,25; v=[];f=[]
        for a in range(nx):
            for b in range(nt):
                th=math.radians(-112+224*b/(nt-1)); lob=abs(math.cos(1.5*th))**.8
                ln=step*(1.18+.55*lob); u=a/(nx-1); dd=d-ln*u   # la placa crece hacia la cola
                v.append(sp0.pt(dd,th,rf(max(0,dd))*(1.0+.02+.17*u**1.3+.035*lob*u)))
        for a in range(nx-1):
            for b in range(nt-1): q=a*nt+b; f.append((q,q+nt,q+nt+1,q+1))
        obj('placa',v,f,gold if i%4 else light,True,[('SOLIDIFY',dict(thickness=.055*r,offset=1)),('BEVEL',dict(width=.016*r,segments=2,limit_method='ANGLE'))])
        v=[];f=[]
        for a in range(3):
            for b in range(9):
                th=math.radians(122+116*b/8); u=a/2; dd=d-step*1.12*u; v.append(sp0.pt(dd,th,rf(max(0,dd))*(.98+.09*u)))
        for a in range(2):
            for b in range(8): q=a*9+b; f.append((q,q+9,q+10,q+1))
        obj('vientre',v,f,dark,True,[('SOLIDIFY',dict(thickness=.05*r,offset=1)),('BEVEL',dict(width=.015*r,segments=2,limit_method='ANGLE'))])
        # aleta dorsal, más alta hacia el cuello
        if i%2==0:
            fr=d/sp0.L; hh=r*(.55+.65*max(0,math.sin(fr*math.pi*.98))+(.35 if fr>.8 else 0))*spikes
            p,t,uu,bb=[Vector(x) for x in sp0.at(d)]; base=p+uu*r*1.04
            horn(base+t*.18*r,base+uu*hh*.75-t*hh*.25,base+uu*hh-t*hh*1.25,.20*r,light,k=8,n=10,flat=1.0,name='aleta',ridge=.03)
            for sd in (-1,1):
                q=sp0.pt(d,sd*math.radians(62),r*1.12); o=(uu*math.cos(1.08)+bb*sd*math.sin(1.08)); horn(q,q+o*hh*.22-t*hh*.2,q+o*hh*.26-t*hh*.62,.11*r,gold,k=7,n=8,name='aleta',ridge=.02)
        for k in near:
            col=corecols[k%len(corecols)]; c=cpos[k]; rr=rf(c); gm=glow(f'nuc{k}',[x**1.25 for x in col],3.1); 
            band=lambda a,b,q,mat:tube(sp0,a,b,4,48,mat,lambda x:rr*q,'anillo')
            band(c-.24*rr,c-.17*rr,1.27,dark); band(c+.17*rr,c+.24*rr,1.27,dark); band(c-.17*rr,c+.17*rr,1.215,gm)
            for x in (c-.24*rr,c+.24*rr):
                v=[];f=[];K=48
                for j in range(K):
                    for q in (1.0,1.33): v.append(sp0.pt(x+(.035*rr if q>1.2 else 0)*(1 if x>c else -1),2*math.pi*j/K,rr*q))
                for j in range(K): a=2*j;b=2*((j+1)%K); f.append((a,a+1,b+1,b))
                obj('brida',v,f,dark,True,[('SOLIDIFY',dict(thickness=.09*rr,offset=0)),('BEVEL',dict(width=.02*rr,segments=2))])
            if orb:
                for sd in (-1,1):
                    q=sp0.pt(c,sd*math.radians(58),rr*1.26); I=Matrix.Identity(4); ellip(q,(.30*rr,)*3,gm,I,seg=24,name='orbe')
                    p,t,uu,bb=[Vector(x) for x in sp0.at(c)]; o=(q-p).normalized(); a1=t; a2=o.cross(t); K=28; v=[];f=[]
                    for j in range(K):
                        an=2*math.pi*j/K
                        for w in range(8): bn=2*math.pi*w/8; v.append(q+o*.03*rr+(a1*math.cos(an)+a2*math.sin(an))*(.40*rr+.075*rr*math.cos(bn))+o*.09*rr*math.sin(bn))
                    for j in range(K):
                        for w in range(8): f.append((j*8+w,j*8+(w+1)%8,((j+1)%K)*8+(w+1)%8,((j+1)%K)*8+w))
                    obj('engaste',v,f,light)
            L=bpy.data.lights.new('ln','POINT'); L.energy=26*rr*rr; L.color=[min(1,x*.9+.1) for x in col]; L.shadow_soft_size=.3; lo=bpy.data.objects.new('ln',L); lo.location=sp0.pt(c,0,rr*2.1); bpy.context.scene.collection.objects.link(lo)
        d+=step; i+=1
    # ---- cabeza ----
    p,t,u,b=[Vector(x) for x in sp0.at(sp0.L)]
    if look is not None: t=(Vector(look)-p).normalized(); u=(u-t*u.dot(t)).normalized(); b=u.cross(t)
    s=R*head_scale; M=Matrix((( t.x*s,b.x*s,u.x*s,p.x),(t.y*s,b.y*s,u.y*s,p.y),(t.z*s,b.z*s,u.z*s,p.z),(0,0,0,1)))
    sub=[('SUBSURF',dict(levels=2,render_levels=2))]
    #      x    w    ztop  zbrow zmid  zlow
    up_=[(-1.5,.80,.86,.62,.05,-.50),(-.9,1.10,1.10,.80,.12,-.46),(-.2,1.24,1.18,.92,.18,-.34),(.45,1.10,1.08,.94,.20,-.20),(.95,.86,.84,.72,.20,-.08),(1.5,.66,.62,.50,.18,-.02),(2.1,.56,.50,.38,.16,.0),(2.65,.52,.52,.38,.14,-.02),(3.0,.40,.42,.28,.08,-.08),(3.18,.18,.22,.16,.02,-.08)]
    hu=lambda q:[(0,q[2]),(q[1]*.30,q[2]*.985),(q[1]*.52,q[2]*.93),(q[1]*.86,q[3]),(q[1]*.93,q[3]*.80),(q[1]*.94,q[4]+.10),(q[1],q[4]),(q[1]*.92,q[5]+.03),(q[1]*.70,q[5]),(0,q[5]+.10)]
    loft(up_,hu,gold,M,sub,'craneo')
    Hj=Matrix.Translation((-.7,0,-.35))@Matrix.Rotation(math.radians(jaw),4,'Y')@Matrix.Translation((.7,0,.35))
    jw=[(-1.0,.86,-.38,-.86),(-.5,1.02,-.34,-.98),(.1,.98,-.26,-.86),(.7,.80,-.18,-.66),(1.3,.62,-.14,-.50),(1.9,.52,-.12,-.42),(2.4,.46,-.10,-.40),(2.75,.34,-.10,-.36),(2.92,.14,-.14,-.28)]
    hj=lambda q:[(0,q[2]-.10),(q[1]*.70,q[2]-.03),(q[1]*.92,q[2]),(q[1],q[2]-.10),(q[1]*.86,(q[2]+q[3])/2-.05),(q[1]*.45,q[3]),(0,q[3])]
    loft(jw,hj,gold,M@Hj,sub,'mandibula',{2:.8,3:.7,5:.7})
    ellip((.1,0,-.42),(1.0,.46,.12),glow('garganta',(1.0,.22,.02) if eye==(.35,.95,1.0) else energy,3.2),M@Matrix.Rotation(math.radians(jaw*.45),4,'Y'),name='aliento')
    for sd in (-1,1):
        Y=lambda q:(q[0],q[1]*sd,q[2])
        H=lambda a,c,e,r,m,**k:horn(Y(a),Y(c),Y(e),r,m,M=M,**k)
        ellip(Y((.98,.80,.50)),(.27,.10,.125),glow('ojo',[x*.9+.02 for x in eye] if eye[0]>.5 or eye!=(.35,.95,1.0) else (.05,.72,1.0),7),M,Matrix.Rotation(math.radians(-sd*17),3,'Z')@Matrix.Rotation(math.radians(16),3,'Y'),name='ojo')
        ellip(Y((.95,.76,.50)),(.40,.10,.21),dark,M,Matrix.Rotation(math.radians(-sd*17),3,'Z')@Matrix.Rotation(math.radians(16),3,'Y'),name='cuenca')
        ellip(Y((1.02,.875,.50)),(.045,.05,.12),dark,M,Matrix.Rotation(math.radians(-sd*17),3,'Z'),name='pupila')
        # ceja blindada y cornamenta
        H((1.75,.42,.56),(.95,1.00,.92),(-.75,1.28,1.36),.17,light,k=10,flat=1.25,ridge=0,name='ceja')
        H((-.35,.66,1.02),(-1.7,1.30,2.05),(-3.9,1.55,2.35),.30,light,k=12,n=30,ridge=.05)
        H((-.75,1.02,.72),(-1.9,1.75,1.25),(-3.3,2.30,1.05),.21,gold,k=10,n=24,ridge=.04)
        H((-.95,1.08,.25),(-1.9,1.85,.45),(-2.95,2.45,.05),.17,light,k=9,n=20,ridge=.03)
        H((-.85,1.02,-.35),(-1.6,1.65,-.45),(-2.45,2.05,-.95),.15,gold,k=9,n=18,ridge=.03)
        H((-.75,.80,-.80),(-1.4,1.15,-1.15),(-2.0,1.30,-1.75),.12,light,k=8,n=14,ridge=.02)
        H((2.55,.30,.46),(2.35,.46,.74),(1.95,.52,.86),.10,light,k=8,n=10,ridge=0)      # nariz
        ellip(Y((2.92,.30,.24)),(.11,.05,.06),hot2,M,name='narina')
        # pómulo: línea de energía
        H((2.3,.55,.13),(1.0,1.02,.05),(-.7,1.20,.02),.035,hot2,k=6,n=16,ridge=0)
        for j,x in enumerate((2.80,2.45,2.05,1.65,1.25,.85)):
            w=.40+.10*(2.8-x) if x>1.9 else .56+(1.9-x)*.28; L=(.50,.24,.40,.22,.28,.2)[j]
            H((x,w,.02),(x+.03,w,-.02-L*.6),(x-.07,w*.94,-.04-L),.075,mat_t(),k=8,n=8,ridge=0,name='colmillo')
        for j,x in enumerate((2.60,2.25,1.9,1.5,1.1)):
            w=.34+(2.6-x)*.18; L=(.40,.2,.32,.2,.24)[j]
            horn(Y((x,w,-.16)),Y((x+.03,w,-.16+L*.6)),Y((x-.05,w*.94,-.14+L)),.065,mat_t(),k=8,n=8,ridge=0,M=M@Hj,name='colmillo')
        # bigotes de luz
        H((2.75,.42,.10),(2.9,2.3,.9),(-.8,3.3,1.9),.026,glow('bigote',(.1,.8,1.0) if eye==(.35,.95,1.0) else eye,4),k=6,n=40,ridge=0)
    for x,z,h in ((1.35,.72,.34),(.75,.98,.52),(.05,1.16,.78),(-.65,1.12,1.0)):
        horn((x,0,z-.06),(x-.25,0,z+h*.7),(x-.95-h*.5,0,z+h),.15,light,k=8,n=12,ridge=.02,M=M,name='cresta')
    for (x0,x1,w0,w1,z0,z1,mt_) in ((1.35,2.55,.20,.15,.70,.60,light),(-.1,1.15,.34,.22,1.19,.86,light)):
        v=[M@Vector((x,y,z+dz)) for x,w,z in ((x0,w0,z0),(x0*.4+x1*.6,(w0+w1)*.62,(z0*.45+z1*.55)),(x1,w1*.35,z1)) for y,dz in ((-w,-.03),(0,.05),(w,-.03))]
        obj('blasón',v,[(0,1,4,3),(1,2,5,4),(3,4,7,6),(4,5,8,7)],mt_,False,[('SOLIDIFY',dict(thickness=.09*s,offset=0)),('BEVEL',dict(width=.03*s,segments=2))])
    L=bpy.data.lights.new('boca','POINT'); L.energy=34*s*s; L.color=energy; L.shadow_soft_size=.2; lo=bpy.data.objects.new('boca',L); lo.location=M@Vector((1.9,0,-.45)); bpy.context.scene.collection.objects.link(lo)
    for o in set(bpy.data.objects)-antes: o['serp']=1
    return sp0,M
_t=None
def mat_t():
    global _t
    try: _t.name
    except Exception: _t=metal('marfil',(.92,.90,.82),.25,.08,.02,metallic=.2)
    return _t
def area(loc,to,size,e,col,shape=None):
    L=bpy.data.lights.new('area','AREA'); L.energy=e; L.color=col; L.size=size; o=bpy.data.objects.new('area',L); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; bpy.context.scene.collection.objects.link(o); return o
def nebula(a=(.0,.02,.08),b=(.0,.22,.42),c=(.35,.04,.55),d=(.9,.35,.08),strength=.9,scale=1.6,seed=0.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w
    try:w.use_nodes=True
    except Exception:pass
    n,l=w.node_tree.nodes,w.node_tree.links; bg=next(x for x in n if x.type=='BACKGROUND'); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed,seed*.7,seed*1.3); l.new(tc.outputs['Generated'],mp.inputs[0])
    def nz(sc,det,dist=0):
        x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=sc; x.inputs['Detail'].default_value=det; x.inputs['Distortion'].default_value=dist; l.new(mp.outputs[0],x.inputs['Vector']); return x.outputs[0]
    def ramp(src,p0,p1,c0,c1):
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=p0; r.color_ramp.elements[1].position=p1; r.color_ramp.elements[0].color=(*c0,1); r.color_ramp.elements[1].color=(*c1,1); l.new(src,r.inputs[0]); return r.outputs[0]
    def add(x,y):
        m=n.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='ADD'; m.inputs[0].default_value=1; l.new(x,m.inputs[6]); l.new(y,m.inputs[7]); return m.outputs[2]
    o=add(ramp(nz(scale,12,.6),.44,.76,a,b),ramp(nz(scale*1.3+.7,12,1.1),.52,.80,(0,0,0),c)); o=add(o,ramp(nz(scale*2.1+1.9,14,.9),.60,.86,(0,0,0),d))
    st=n.new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value=430; st.inputs['Detail'].default_value=1; l.new(mp.outputs[0],st.inputs['Vector']); o=add(o,ramp(st.outputs[0],.74,.80,(0,0,0),(2.6,2.9,3.4)))
    l.new(o,bg.inputs[0]); bg.inputs[1].default_value=strength
def rock(c,r,mat,seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=c); o=bpy.context.object; rnd=random.Random(seed); off=Vector((rnd.random()*50,rnd.random()*50,rnd.random()*50)); sc=Vector((rnd.uniform(.7,1.25),rnd.uniform(.7,1.2),rnd.uniform(.6,1.1)))
    for v in o.data.vertices:
        q=v.co/r; k=1+.42*noise.noise(q*1.1+off)+.22*abs(noise.noise(q*2.6+off))+.07*noise.noise(q*7+off); cr=noise.cell(q*1.7+off)*.10; v.co=Vector((q.x*sc.x,q.y*sc.y,q.z*sc.z))*r*(k-cr)
    o.rotation_euler=(rnd.random()*6,rnd.random()*6,rnd.random()*6); o.data.materials.append(mat); return o
def ringmesh(c,nrm,r0,r1,th,mat,K=128,gaps=None,name='aro'):
    c=Vector(c); z=Vector(nrm).normalized(); x=z.orthogonal().normalized(); y=z.cross(x); v=[];f=[]
    prof=[(r0,-th/2),(r1,-th/2),(r1,th/2),(r0,th/2)]
    for j in range(K):
        a=2*math.pi*j/K
        for r,h in prof: v.append(c+(x*math.cos(a)+y*math.sin(a))*r+z*h)
    for j in range(K):
        if gaps and gaps(j/K): continue
        for w in range(4): f.append((j*4+w,j*4+(w+1)%4,((j+1)%K)*4+(w+1)%4,((j+1)%K)*4+w))
    return obj(name,v,f,mat,False,[('BEVEL',dict(width=min(th,r1-r0)*.12,segments=2,limit_method='ANGLE'))])
def portal(c,nrm,R,col=(.05,.65,1.0),col2=(.55,.1,1.0),power=9):
    dark=metal('portal_metal',(.10,.12,.17),.33,.12,.06); c=Vector(c); z=Vector(nrm).normalized()
    ringmesh(c,z,R*1.02,R*1.20,R*.13,dark,144); ringmesh(c+z*.03*R,z,R*1.24,R*1.42,R*.09,dark,144,lambda u:(u*24)%1<.12)
    ringmesh(c+z*.075*R,z,R*1.085,R*1.12,R*.02,glow('p1',col,power*.7),144); ringmesh(c+z*.05*R,z,R*1.31,R*1.335,R*.06,glow('p2',col2,power*.7),144,lambda u:(u*12)%1<.35); ringmesh(c,z,R*.985,R*1.01,R*.1,glow('p3',(.75,.95,1),power*.6),144)
    x=z.orthogonal().normalized(); y=z.cross(x)
    for k in range(9):
        a=2*math.pi*k/9+.17; o=c+(x*math.cos(a)+y*math.sin(a))*R*1.33+z*.08*R; ellip(o,(R*.07,)*3,glow(f'pn{k}',ENER[k],8),Matrix.Identity(4),name='nodo'); 
        t=(-x*math.sin(a)+y*math.cos(a)); q=(x*math.cos(a)+y*math.sin(a)); v=[o+q*s1*R*.13+t*s2*R*.10+z*s3*R*.05-z*.05*R for s1 in(-1,1) for s2 in(-1,1) for s3 in(-1,1)]
        obj('soporte',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],dark,False,[('BEVEL',dict(width=.02*R,segments=2))])
    # disco: remolino de luz
    m,n,l=nodes('vortice'); 
    for q in list(n):
        if q.type!='OUTPUT_MATERIAL': n.remove(q)
    tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],sx.inputs[0])
    def mt(op,a,b=None):
        q=n.new('ShaderNodeMath'); q.operation=op
        for i,w in enumerate((a,b)):
            if w is None: continue
            if isinstance(w,(int,float)): q.inputs[i].default_value=w
            else: l.new(w,q.inputs[i])
        return q.outputs[0]
    X,Y=sx.outputs[0],sx.outputs[1]; rad=mt('SQRT',mt('ADD',mt('MULTIPLY',X,X),mt('MULTIPLY',Y,Y))); an=mt('ARCTAN2',Y,X); tw=mt('ADD',an,mt('MULTIPLY',mt('LOGARITHM',mt('ADD',rad,.03),2.718),2.6))
    cb=n.new('ShaderNodeCombineXYZ'); l.new(mt('MULTIPLY',mt('COSINE',tw),1.6),cb.inputs[0]); l.new(mt('MULTIPLY',mt('SINE',tw),1.6),cb.inputs[1]); l.new(mt('MULTIPLY',rad,1.4),cb.inputs[2])
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.5; nz.inputs['Detail'].default_value=5; nz.inputs['Roughness'].default_value=.5; l.new(cb.outputs[0],nz.inputs['Vector'])
    cr=n.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.40; e[0].color=(.002,.004,.02,1); e[1].position=.80; e[1].color=(1,1,1,1); q=e.new(.55); q.color=(*[x*.35 for x in col2],1); q=e.new(.66); q.color=(*col,1); l.new(nz.outputs[0],cr.inputs[0])
    edge=mt('ADD',mt('MULTIPLY',mt('POWER',rad,3.0),1.5),mt('DIVIDE',.05,mt('ADD',rad,.05))); em=n.new('ShaderNodeEmission'); l.new(cr.outputs[0],em.inputs[0]); l.new(mt('MULTIPLY',edge,power*.075),em.inputs[1]); l.new(em.outputs[0],next(q for q in n if q.type=='OUTPUT_MATERIAL').inputs[0])
    global VORT
    bpy.ops.mesh.primitive_circle_add(vertices=128,radius=1,fill_type='NGON'); o=bpy.context.object; o.scale=(R,)*3; o.location=c; o.rotation_euler=z.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m); o['vort']=1; o.name='vortice'
def camera(loc,to,lens,fstop=None,focus=None):
    c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; c.sensor_fit='AUTO'; bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=focus or (Vector(to)-Vector(loc)).length
    return o
def render(path,w,h,spp=64,film=False,scale=1.0):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=5; s.cycles.glossy_bounces=4; s.cycles.diffuse_bounces=2; s.cycles.sample_clamp_indirect=6; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03
    s.render.threads_mode='AUTO'; s.render.resolution_x=int(w*scale); s.render.resolution_y=int(h*scale); s.render.resolution_percentage=100; s.render.film_transparent=film; s.view_settings.view_transform='Standard'
    im=s.render.image_settings; im.file_format='OPEN_EXR'; im.color_mode='RGBA'; im.color_depth='16'; s.render.filepath=path; bpy.ops.render.render(write_still=True)

def holdout():
    m,n,l=nodes('hueco')
    for q in list(n):
        if q.type!='OUTPUT_MATERIAL': n.remove(q)
    h=n.new('ShaderNodeHoldout'); l.new(h.outputs[0],next(q for q in n if q.type=='OUTPUT_MATERIAL').inputs[0]); return m
def layer(kind):
    """fondo (con hueco en el vórtice), serpiente o todo. Lo oculto sigue reflejándose e iluminando."""
    for o in bpy.data.objects:
        if o.type!='MESH': continue
        se=bool(o.get('serp')); o.visible_camera={'todo':True,'fondo':not se,'serpiente':se}[kind]
    v=bpy.data.objects.get('vortice')
    if v and kind=='fondo' and not v.get('dup'):
        bpy.ops.object.select_all(action='DESELECT'); c=v.copy(); c.data=v.data.copy(); bpy.context.scene.collection.objects.link(c); c.data.materials.clear(); c.data.materials.append(holdout()); c.location=v.location+Vector((0,-.02,0)); c.visible_glossy=False; c.visible_diffuse=False; c.visible_shadow=False; v.visible_camera=False; v['dup']=1; c.name='hueco'
