cd .; while ! grep -q ALLDONE all.log; do sleep 5; done
python3 - <<'P'
import sys; sys.argv=['x']; sys.path.insert(0,'.')
from cover import *
build(); camera((-.55,-17,1.6),(.05,0,1.75),39)
for k in ('fondo','serpiente'):
    layer(k)
    if k=='fondo':
        o=bpy.data.objects.get('hueco'); v=bpy.data.objects.get('vortice'); o.hide_render=True; v.visible_camera=True
    render(f'./ic_{k}.exr',864,864,56,film=(k=='serpiente')); post.finish(f'./ic_{k}.exr',f'./ic_{k}.png',vig=0,expo=.82,sat=1.3)
P
echo ICDONE >> all.log
