import sys; sys.path.insert(0,'.')
from serp import *
import post
def build(orient='v'):
    reset(); nebula(seed=3.1,strength=.40)
    pts=[(1.5,24,8),(-1.5,18,7),(-4.4,11,3.6),(-3.7,6.0,-1.6),(-.6,3.6,-4.3),(2.7,2.2,-3.0),(3.5,1.0,.6),(2.3,.4,3.6),(.4,-1.0,3.7),(-.55,-3.4,2.0)]
    serpent(pts,1.0,up=(-.2,-.6,.8),jaw=25,head_scale=1.0,look=(-1.6,-10,-.6),cam=(0,-17,1))
    portal((0,17,3.4),(0,-1,.02),6.6)
    rk=metal('roca',(.10,.095,.11),.75,.15,.5,metallic=.15); rnd=random.Random(4)
    for i in range(26):
        x=rnd.uniform(-9,9); y=rnd.uniform(-2,13); z=rnd.uniform(-9,12)
        if abs(x)<4.4 and -5<z<6 and y<8: x=math.copysign(5.6+rnd.random()*3,x)
        rock((x,y,z),rnd.uniform(.12,.75)*(1+max(0,y)*.05),rk,i)
    area((-9,-9,9),(0,0,1),7,1700,(1,.88,.7)); area((9,-3,5),(0,1,0),6,900,(.25,.62,1)); area((-8,5,-3),(0,2,0),6,420,(.6,.3,1)); area((0,-12,-7),(0,0,0),8,380,(.5,.7,1)); area((3,-11,8),(-1,-3,1),5,480,(1,.95,.9))
    pm=metal('planeta',(.05,.10,.22),.8,.1,.35,metallic=0,scale=2.2); ellip((9.5,40,21),(9,9,9),pm,Matrix.Identity(4),seg=96,name='planeta'); area((-20,20,40),(9.5,40,21),12,26000,(.55,.8,1))
def cam(o):
    if o=='v': camera((-.2,-17,.8),(-.1,0,.95),31); return 960,2080
    if o=='i': camera((-.55,-17,1.6),(.05,0,1.75),60); return 1024,1024
    c=camera((0,-17,.5),(0,0,.45),26.5); c.data.shift_x=-.19; return 2080,960
if __name__=='__main__':
    o,scale,spp,kinds=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(','); build(); w,h=cam(o)
    for k in kinds:
        layer(k); render(f'./cover_{o}_{k}.exr',w,h,spp,film=(k=='serpiente'),scale=scale); post.finish(f'./cover_{o}_{k}.exr',f'./cover_{o}_{k}.'+('jpg' if k=='todo' else 'png'),vig=.35 if k=='todo' else 0)
