import sys; sys.path.insert(0,'.')
from serp import *
import post
reset(); nebula(strength=0); portal((0,0,0),(0,-1,0),1.0)
for o in list(bpy.data.objects):
    if not o.get('vort'): bpy.data.objects.remove(o)
c=camera((0,-5,0),(0,0,0),50); c.data.type='ORTHO'; c.data.ortho_scale=2.0
render('./vort.exr',640,640,24,film=True); post.finish('./vort.exr','./vort.png',vig=0)
