import bpy, json, re, math
from pathlib import Path
from mathutils import Matrix
out=Path(__file__).resolve().parents[1]/'SourceArt'
out.mkdir(exist_ok=True)
sc=bpy.context.scene
sc.frame_set(39)
deps=bpy.context.evaluated_depsgraph_get()
parts={};mats={};images={};slots={};lights=[]
def slot(m):
 if m in slots:return slots[m]
 name=m.name if m else 'plain'
 bs=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if m and m.node_tree else None
 image=next((n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image),None) if bs else None
 tex=''
 if image:
  if image not in images:
   data=bytes(image.packed_file.data) if image.packed_file else Path(bpy.path.abspath(image.filepath)).read_bytes()
   file='T_Loop_%03d'%len(images)+('.png' if data[0]==137 else '.jpg')
   (out/file).write_bytes(data)
   images[image]=file
  tex=images[image]
 color=list(bs.inputs['Base Color'].default_value[:3]) if bs else [.5]*3
 if tex:color=[1.]*3
 rough=bs.inputs['Roughness'].default_value if bs else .55
 metal=bs.inputs['Metallic'].default_value if bs else 0
 glow=.065
 if 'glow' in name:glow=3.2
 if 'mirror' in name:glow=1.2
 if 'Cabinet photo' in name:glow=float(name.split()[-1])+.12
 if 'Illuminated menu' in name:glow=1.45
 if 'Carpet' in name:glow=.08
 if 'ice' in name:rough=.24
 if 'Emblem' in name:glow=.55
 glass='glass' in name.lower() or 'hockey dome' in name
 alpha=(.36 if 'smoke' in name else .095) if glass or 'smoke' in name else 1
 if alpha<1:color=[.11,.14,.18] if alpha<.2 else [.004]*3
 key='M_Loop_%03d'%len(mats)
 mat=bpy.data.materials.new(key)
 mats[key]=dict(name=name,color=color,tex=tex,rough=rough,metal=metal,glow=glow,alpha=alpha,mask=bool(tex and ('lacing' in name or 'Emblem' in name)))
 slots[m]=mat
 return mat
for o in list(sc.objects):
 if o.hide_render:continue
 if o.type=='LIGHT':
  l=o.data
  lights.append(dict(name=o.name,xyz=list(o.matrix_world.translation),rgb=list(l.color),watts=l.energy,kind=l.type,direction=list(o.matrix_world.to_3x3()@__import__('mathutils').Vector((0,0,-1))),cone=l.spot_size if l.type=='SPOT' else 0))
 if o.type not in ('MESH','FONT','CURVE'):continue
 key=o.users_collection[0].name
 if key=='Disco' and 'Faceted mirror' in o.name:key=o.name
 if key=='Arcade' and o.parent:key=o.parent.name
 if key=='Booth':key=o.name
 if key=='Floor':key='Floor_'+o.name
 key='SM_'+re.sub('[^A-Za-z0-9]+','_',key)
 ev=o.evaluated_get(deps)
 mesh=bpy.data.meshes.new_from_object(ev)
 if not len(mesh.polygons):continue
 mesh.transform(ev.matrix_world)
 if ev.matrix_world.to_3x3().determinant()<0:mesh.flip_normals()
 if mesh.uv_layers.active:mesh.uv_layers.active.name='UVMap'
 mapped=[slot(s.material) for s in o.material_slots] or [slot(None)]
 for i,m in enumerate(mapped):
  if i<len(mesh.materials):mesh.materials[i]=m
  else:mesh.materials.append(m)
 ob=bpy.data.objects.new('ExportPart',mesh);sc.collection.objects.link(ob)
 parts.setdefault(key,[]).append(ob)
print('GEOMETRY',len(parts),len(mats),len(images),flush=True)
bpy.ops.object.select_all(action='DESELECT')
for key,objects in parts.items():
 for ob in objects:ob.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 if len(objects)>1:bpy.ops.object.join()
 ob=objects[0];ob.name=key
 bpy.ops.object.material_slot_remove_unused()
 print(key,len(ob.data.polygons),len(ob.data.materials),flush=True)
 bpy.ops.export_scene.fbx(filepath=str(out/(key+'.fbx')),use_selection=True,axis_forward='-Y',axis_up='Z',bake_anim=False,use_mesh_modifiers=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
 ob.select_set(False)
(out/'scene.json').write_text(json.dumps(dict(meshes=list(parts),materials=mats,images=list(images.values()),lights=lights),indent=1))
print('LOOP_EXPORT_OK',flush=True)
