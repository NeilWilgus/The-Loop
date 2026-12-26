# One shared mesh for all booths. Reuse each floor-plan object's position.
import bpy,bmesh,json,math
from pathlib import Path
from mathutils import Vector
def replace_booths(folder):
 layout=json.loads((folder.parent/'JSON'/'The Loop - Cafeteria.json').read_text(encoding='utf8'))
 parts=json.loads((folder/'booth-mesh.json').read_text())
 booths=[b for b in layout['shapes'] if b['kind']=='Booth']
 objects=bpy.data.collections['Booth'].objects
 assert len(booths)==len(objects) and all(b['name'] in objects for b in booths)
 verts=[];faces=[];finishes=[];indices=[]
 for part in parts:
  base=len(verts)
  verts.extend((x,-z,y) for x,y,z in part['v'])
  for color,*ids in part['faces']:
   if color not in finishes:finishes.append(color)
   indices.append(finishes.index(color))
   faces.append([base+i for i in ids])
 mesh=bpy.data.meshes.new('Bent orange laminate and pine table')
 mesh.from_pydata(verts,[],faces)
 for key in finishes:
  if key=='Pine':
   mat=bpy.data.materials['Pine lit'].copy()
   mat.name='Booth | maple-toned pine'
   bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   link=bs.inputs['Base Color'].links[0]
   mix=mat.node_tree.nodes.new('ShaderNodeMixRGB');mix.inputs[0].default_value=.33
   mix.inputs[2].default_value=(.84,.55,.265,1)
   mat.node_tree.links.new(link.from_socket,mix.inputs[1])
   mat.node_tree.links.new(mix.outputs[0],bs.inputs['Base Color'])
   bs.inputs['Roughness'].default_value=.32
  else:
   mat=bpy.data.materials.new('Booth | '+key);mat.use_nodes=True
   bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   col=tuple((v/255)**2.2 for v in bytes.fromhex(key[1:]))+(1,)
   bs.inputs['Base Color'].default_value=col;mat.diffuse_color=col
   bs.inputs['Roughness'].default_value=.32 if key=='#ff641d' else .41
   if key in ('#262120','#514941'):bs.inputs['Metallic'].default_value=.48
  mesh.materials.append(mat)
 mesh.polygons.foreach_set('material_index',indices)
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(mesh);bm.free()
 uv=mesh.uv_layers.new()
 for l in mesh.loops:
  x,y,z=mesh.vertices[l.vertex_index].co
  uv.data[l.index].uv=(.5-y/1.374,.5+x/.774)
 for f in mesh.polygons:
  f.use_smooth=finishes[f.material_index] in ('#ff641d','#713c29')
 mesh.update()
 for b in booths:
  ob=objects[b['name']]
  ob.data=mesh
  for mod in list(ob.modifiers):
   if mod.name=='Edge softness':ob.modifiers.remove(mod)
  ob.location=((b['x']+b['u'])/2,-(b['y']+b['v'])/2,0)
  ob.rotation_euler.z=-math.radians(b['angle'])
 cam=bpy.data.objects['Booths'];cam.location=(11.08,-19.19,1.50);cam.data.lens=26
 cam.rotation_euler=(Vector((13.32,-18.00,.54))-cam.location).to_track_quat('-Z','Y').to_euler()
 bpy.context.view_layer.update()
 print('Booth sets',len(booths),len(mesh.polygons))
replace_booths(Path(__file__).resolve().parent)
