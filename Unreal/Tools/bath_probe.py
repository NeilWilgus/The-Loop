import bpy
from pathlib import Path
from mathutils import Vector
with Path(__file__).with_suffix('.txt').open('w') as f:
 for o in bpy.context.scene.objects:
  if o.type!='MESH':continue
  coords=[o.matrix_world@Vector(p) for p in o.bound_box]
  if min(p.x for p in coords)<4.9 and min(p.y for p in coords)<-5.1 and max(p.y for p in coords)>-14.65:
   print(o.users_collection[0].name,o.name,len(o.data.polygons),[round(v,3) for a in zip(*coords) for v in (min(a),max(a))],file=f)
