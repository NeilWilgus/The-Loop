import bpy
from pathlib import Path
base=Path(__file__).resolve().parent
with (base/'neil_check.txt').open('w') as f:
 print(bpy.app.binary_path,file=f,flush=True)
 bpy.ops.wm.open_mainfile(filepath=str(base.parent/'Blender'/'The Loop - Textured GTE.blend'))
 s=bpy.context.scene
 print(s.render.fps,s.frame_end,file=f)
 for o in s.objects:
  if 'Epoxy' in o.name or 'Faceted mirror' in o.name:print(o.name,o.location,o.dimensions,[(round(v,2)) for v in o.bound_box[0]],file=f)
