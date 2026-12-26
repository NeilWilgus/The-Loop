import bpy
from pathlib import Path
with Path(__file__).with_suffix('.txt').open('w') as f:
 for ob in bpy.data.collections['Arcade'].objects:
  if not ob.parent: print(ob.name,list(ob.location),list(ob.rotation_euler),list(ob.scale),len(ob.children),file=f)
