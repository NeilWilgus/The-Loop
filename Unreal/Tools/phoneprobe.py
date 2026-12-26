import bpy
from pathlib import Path
with Path(__file__).with_suffix('.txt').open('w',encoding='utf8') as f:
 for o in bpy.data.collections['Lobby'].objects:
  print(o.name,o.type,list(o.location),getattr(o.data,'body',''),[s.name for s in o.material_slots][:8],file=f)
