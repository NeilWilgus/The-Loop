import bpy as b, traceback
from mathutils import Vector
from math import pi,sin,cos,atan2
from pathlib import Path
base=Path(__file__).resolve().parent
root=base.parent
log=(base/'neil_movie.log').open('w')
def status(*args):print(*args,file=log,flush=True)
def main():
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/'The Loop - Neil on the Rink.blend'))
 sc=b.context.scene
 sc.render.use_persistent_data=True
 sc.render.resolution_x=640;sc.render.resolution_y=480;sc.render.resolution_percentage=100
 sc.cycles.samples=5;sc.cycles.max_bounces=3;sc.render.image_settings.file_format='PNG'
 sc.render.filepath=str(base/'neil-frames'/'frame_')
 sc.frame_start=1;sc.frame_end=72
 b.app.handlers.render_write.append(lambda scene,*args:status(scene.frame_current))
 prefs=b.context.preferences.addons['cycles'].preferences
 try:
  prefs.compute_device_type='OPTIX';prefs.get_devices()
  for d in prefs.devices:d.use=d.type=='OPTIX'
  if any(d.use for d in prefs.devices):sc.cycles.device='GPU'
 except Exception:pass
 status('render',sc.cycles.device)
 b.ops.render.render(animation=True)
 status('done')
try:main()
except Exception:
 traceback.print_exc(file=log);log.flush();raise
