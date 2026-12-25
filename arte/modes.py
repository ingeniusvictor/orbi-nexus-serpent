import sys; sys.path.insert(0,'.')
from serp import *
import post
def dark_pal(tag,tint): return (metal('n_osc'+tag,(.045+tint[0]*.03,.045+tint[1]*.03,.06+tint[2]*.03),.30,.1,.05,.4),metal('n_cla'+tag,(.17+tint[0]*.1,.16+tint[1]*.1,.20+tint[2]*.1),.24,.08,.03,.4),metal('n_ti'+tag,(.02,.02,.03),.4,.1,.06))
def red_vital():
    nebula(a=(0,.03,.05),b=(0,.30,.26),c=(.02,.10,.40),d=(.9,.5,.08),seed=7.7,strength=.40)
    pts=[]; 
    for k in range(23):
        a=k*.62+2.2; z=-7.2+k*.50; r=3.1-.055*k; pts.append((r*math.cos(a),r*math.sin(a)+1.5,z))
    pts+= [(1.9,-1.9,4.75),(.35,-3.9,4.0)]
    serpent(pts,.86,up=(.1,-.55,.8),jaw=16,look=(-.9,-14,1.6),cam=(0,-17,1))
    w=glow('hilo',(.15,1,.75),3.2); I=Matrix.Identity(4)
    def link(p,q,r=.028):
        m=(Vector(p)+Vector(q))/2+Vector((0,.5,0)); horn(p,m,q,r,w,k=6,n=14,ridge=0,name='hilo',sink=0)
    # cristal central
    cri=metal('cristal',(.10,.85,.62),.10,.05,.02,1.0,scale=1.2,metallic=.55); b=next(x for x in cri.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=(.05,.9,.55,1); b.inputs['Emission Strength'].default_value=.45
    for i,(rr,h,z) in enumerate(((1.0,6.6,0),(.62,3.2,-3.2),(.55,3.0,3.4))):
        v=[];n=6
        for zz,rk in ((z-h/2,.02),(z-h*.28,rr),(z+h*.22,rr*.9),(z+h/2,.02)):
            for j in range(n): v.append((rk*math.cos(j*math.tau/n+.3),1.5+rk*math.sin(j*math.tau/n+.3),zz))
        f=[(a*n+j,a*n+(j+1)%n,(a+1)*n+(j+1)%n,(a+1)*n+j) for a in range(3) for j in range(n)]
        obj('cristal',v,f,cri,False,[('BEVEL',dict(width=.03,segments=2))])
    N=[]
    for k in range(9):
        a=k*math.tau/9+.35; p=Vector((math.cos(a)*6.0,5.5+math.sin(k*2.3)*1.6,1.0+math.sin(a)*7.6)); N.append(p); ellip(p,(.42,)*3,glow(f'v{k}',ENER[k],3.4),I); ringmesh(p,(p.x*.02,-1,.1),.62,.76,.14,metal('aro_v',(.5,.36,.12),.3),48); link(p,(0,1.5,math.sin(a)*2.4))
    for k in range(9): link(N[k],N[(k+1)%9],.02)
    area((-8,-10,8),(0,0,0),7,1900,(1,.9,.72)); area((-1,-14,7),(0,-3,4.2),4,650,(1,.95,.85)); area((8,-4,2),(0,0,0),6,900,(.2,1,.75)); area((-7,3,-6),(0,0,0),6,700,(.2,.6,1))
    return (0,-19,.2),(0,0,-.2),40
def arena():
    d=metal('piso',(.07,.08,.11),.30,.12,.08,scale=1.4)
    for i in range(-7,8):
        for j in range(-3,13):
            x,y=i*2.0+(j%2),j*2.0; v=[(x+a,y+b,-5.2+c) for a in(-.96,.96) for b in(-.96,.96) for c in(-.4,random.Random(i*31+j).uniform(-.06,.1))]
            obj('losa',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],d,False,[('BEVEL',dict(width=.09,segments=2))])
    obj('luz_piso',[(-20,-10,-5.42),(20,-10,-5.42),(20,30,-5.42),(-20,30,-5.42)],[(0,1,2,3)],glow('luz_piso',(1,.32,.05),1.6),False)
def assault():
    nebula(a=(.03,.0,.03),b=(.30,.03,.10),c=(.25,.03,.45),d=(1,.32,.05),seed=2.2,strength=.45); arena()
    serpent([(-6,16,-4.4),(-8,9,-4.0),(-5.2,4.5,-4.2),(-1.2,3.2,-4.3),(-1.0,1.0,-4.0),(-4.2,-.6,-3.6),(-4.9,-1.4,-.8),(-3.7,-2.0,1.2)],.82,up=(-.4,-.4,.8),jaw=30,look=(4.5,-4.6,1.9),cam=(0,-17,1))
    serpent([(7,24,-4),(10,15,-3.0),(6.5,9,-3.2),(2.2,8,-3.4),(3.0,5.6,.6),(6.4,4.0,4.2),(5.6,1.8,6.4),(3.6,.2,6.2)],1.25,up=(.3,-.5,.8),pal=dark_pal('a',(1,.1,.3)),energy=(1,.04,.10),eye=(1,.06,.06),jaw=34,look=(-3.0,-5.6,3.2),cam=(0,-17,2),corecols=[(1,.03,.12)]*9,spikes=1.5)
    sp=glow('chispa',(1,.55,.1),7); rnd=random.Random(3)
    for i in range(70):
        p=Vector((rnd.uniform(-6,6),rnd.uniform(-5,6),rnd.uniform(-5,8))); ellip(p,(.03,.03,rnd.uniform(.03,.16)),sp,Matrix.Identity(4),seg=6)
    area((-8,-10,8),(-2,0,0),7,1500,(1,.88,.7)); area((9,-6,9),(4,1,4),6,1700,(1,.18,.25)); area((9,8,2),(3,3,3),6,1700,(.55,.2,1)); area((-9,4,3),(-3,0,-2),5,700,(.3,.7,1))
    return (-.3,-19,.6),(-.3,0,.9),35.5
def survival():
    nebula(a=(.02,0,.06),b=(.10,.02,.40),c=(.40,.02,.50),d=(.1,.4,1),seed=11.4,strength=.45)
    portal((0,16,.6),(0,-1,0),6.4,(.75,.15,1),(.2,.5,1),10)
    serpent([(2,14,1),(3.4,9,-1.8),(.8,6,-3.6),(-2.4,4,-2.0),(-1.9,2.0,1.4),(.9,.4,2.0),(1.5,-1.5,.3),(.3,-3.8,-.5)],.74,up=(.1,-.5,.8),jaw=24,look=(-.9,-14,-.6),cam=(0,-17,1))
    A=[([(9,10,12),(7.5,6,9.5),(5.8,3,6.6),(4.4,.6,4.7)],(.8,-3.4,1.0),(.6,.1,1)),([(-10,10,11),(-8,6,9.4),(-5.8,3,7.2),(-4.4,.8,5.4)],(-.6,-3.4,1),(1,.1,.3)),([(-10,8,-9),(-8,5,-8.2),(-5.8,2.6,-7),(-4.2,.6,-5.5)],(-.5,-3.5,-1.2),(.2,.4,1)),([(10,8,-10),(8,5,-9),(5.8,2.6,-7.4),(4.3,.6,-5.9)],(.7,-3.5,-1.6),(1,.1,.75))]
    for i,(p,l,c) in enumerate(A): serpent(p,.80,up=(0,-.7,.6),pal=dark_pal(f's{i}',c),energy=c,eye=c,jaw=34,look=l,cam=(0,-17,0),corecols=[c]*9,tail=.6,spikes=1.4)
    area((-8,-11,7),(0,0,0),7,1500,(1,.9,.75)); area((8,-5,-6),(0,0,0),6,1100,(.7,.25,1)); area((0,-8,-11),(0,0,-4),6,700,(.3,.55,1)); area((0,-6,12),(0,0,5),6,900,(.75,.45,1))
    return (0,-19,.2),(0,0,.1),40
def vital_flow():
    nebula(a=(.0,.02,.01),b=(.02,.16,.05),c=(.05,.2,.03),d=(.5,.6,.1),seed=5.5,strength=.35)
    lcd=metal('lcd',(.42,.52,.16),.45,.05,.0,metallic=0,scale=1); px=metal('px',(.035,.05,.022),.30,.05,.01,.5,metallic=.1); go=metal('oro_px',(1.0,.60,.14),.2,.05,.01,.4)
    def cube(x,y,z,h,m,s=.44): 
        v=[(x+a*s,y+b*s,z+c*h) for a in(-1,1) for b in(-1,1) for c in(0,1)]; return obj('cubo',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False,[('BEVEL',dict(width=.07,segments=3))])
    body=[(3,13)]+[(x,13) for x in range(2,-4,-1)]+[(-3,y) for y in range(12,8,-1)]+[(x,9) for x in range(-2,4)]+[(3,y) for y in range(8,4,-1)]+[(x,5) for x in range(2,-3,-1)]+[(-2,y) for y in range(4,0,-1)]+[(x,1) for x in range(-1,1)]
    S=set(body)
    for x in range(-7,8):
        for y in range(-4,20):
            if (x,y) not in S or True: cube(x,y,-.5,.42,lcd,.47)
    for x in range(-7,8): cube(x,19,0,.8,px); 
    for y in range(-4,20): cube(-7,y,0,.8,px); cube(7,y,0,.8,px)
    n=len(body)
    for i,(x,y) in enumerate(body):
        if i>=n-10: cube(x,y,0,.95,go,.46); e=ENER[(n-1-i)%9]; ellip((x,y,.96),(.2,.2,.13),glow(f'g{i}',e,3.4),Matrix.Identity(4)) if i<n-1 else None
        else: cube(x,y,0,.8,px,.45)
    hx,hy=body[-1]; 
    for s_ in(-1,1): ellip((hx+.30,hy+s_*.24,1.0),(.10,.10,.08),glow('ojo_px',(.05,.75,1),6),Matrix.Identity(4))
    for a,b in((0,1),(0,-1),(1,0),(-1,0)): cube(3+a*.36,1+b*.36,.05,.36,glow('presa',(1,.12,.05),2.6) if 0 else px,.17)
    ellip((3,1,.45),(.24,)*3,glow('presa',(1,.15,.04),5),Matrix.Identity(4))
    area((-7,-6,9),(0,4,0),6,1000,(1,.95,.8)); area((9,8,7),(0,6,0),5,900,(.6,1,.5)); area((0,22,6),(0,8,0),6,700,(1,.8,.4))
    return (0.6,-9.6,11.5),(.15,4.0,0),37
if __name__=='__main__':
    scale,spp=float(sys.argv[1]),int(sys.argv[2])
    for m in sys.argv[3].split(','):
        reset(); a,b,c=globals()[m](); camera(a,b,c); render(f'./m_{m}.exr',800,1274,spp,scale=scale); post.finish(f'./m_{m}.exr',f'./m_{m}.jpg')
