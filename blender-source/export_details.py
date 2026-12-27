import bpy,os,json,base64,struct,math
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
import sys
root=Path(__file__).resolve().parents[1]
phone='--phone' in sys.argv
bpy.ops.wm.open_mainfile(filepath=str(root/'Blender'/('The Loop - Textured GTE.blend' if phone else 'The Loop - East Arcade Build.blend')))
s=bpy.context.scene
data={'geometry':{},'images':{},'objects':[]}
def enc(b):return base64.b64encode(b).decode()
def triples(mesh):
 sets=defaultdict(bytearray)
 mesh.calc_loop_triangles()
 colors=[]
 for m in mesh.materials:
  name=m.name
  photo=next((n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE'),None)
  if photo:
   k=photo.name
   if k not in data['images']:
    raw=bytes(photo.packed_file.data)
    mime='png' if raw[0]==137 else 'jpeg'
    data['images'][k]='data:image/'+mime+';base64,'+enc(raw)
   colors.append((k,(1,1,1),0))
  else:
   c=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value
   mode='glass' if name in ['Clear hockey dome','Case glass'] else 'light' if name.endswith(' glow') else 'flat'
   finish=230 if name.startswith(('#d5d9dc','#a8afb6','#727980','#bcbec1','#727782','#b9bbc2','#b69154')) else 22 if name.startswith(('#ce955a','#ab6f3e','#8b4e28','#b17742')) else 90
   colors.append((mode,c[:3],finish))
 for t in mesh.loop_triangles:
  mode,col,finish=colors[t.material_index]
  # Small directional fill preserves curvature in the lightweight walkthrough.
  for vi,li in zip(t.vertices,t.loops):
   v=mesh.vertices[vi];n=v.normal if t.use_smooth else t.normal
   power=1
   uv=mesh.uv_layers.active.data[li].uv if mesh.uv_layers.active else (0,0)
   sets[mode].extend(struct.pack('<3f2H8B',*v.co,*(max(0,min(65535,round(x*65535))) for x in uv),*(round(255*min(1,power*c)) for c in col),255,*(round(127*x)+128 for x in n),finish))
 return {k:enc(v) for k,v in sets.items()}
for group in ['Arcade','Studio','Rentals','Snack bar','Lobby','Skate shop','Fountains','Door frame','Exit doors']:
 for o in bpy.data.collections[group].objects:
  if phone and not (o.parent and o.parent.name=='GTE coin telephone'):continue
  if o.type not in ['MESH','FONT']:continue
  key=o.data.name
  if key not in data['geometry']:
   if o.type=='FONT':o.data.resolution_u=3;bpy.context.view_layer.update()
   evaluated=o.evaluated_get(bpy.context.evaluated_depsgraph_get()) if group in ('Lobby','Fountains','Door frame','Exit doors') and o.type=='MESH' else None
   me=evaluated.data if evaluated else o.data if o.type=='MESH' else o.to_mesh()
   data['geometry'][key]=triples(me)
   if o.type=='FONT':o.to_mesh_clear()
  M=o.matrix_world
  if 'channel' in o or 'band' in o:
   from mathutils import Matrix
   M=Matrix.Translation(o.location)@Matrix.Rotation(.38,4,'Z')
  if group=='Skate shop' and key=='Showcase quad mesh':
   # Keep the shelf transforms separate from the rental pairs.
   key='Store shoe '+str(int(o.location.z>1.6))
   if key not in data['geometry']:
    me=o.data.copy()
    for i,slot in enumerate(o.material_slots):me.materials[i]=slot.material
    data['geometry'][key]=triples(me)
  data['objects'].append([group,key,[x for row in M for x in row],o.get('band'),o.get('channel'),o.parent.name if o.parent else None])
print('Export',len(data['objects']),len(data['geometry']),flush=True)
assert data['objects']
(root/'walkthrough-source'/('gte.json' if phone else 'east-arcade.json')).write_text(json.dumps(data,separators=(',',':')))
