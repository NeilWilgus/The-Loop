# Bake the tongue material swatches in Blender, in their own UV space.
import bpy, pathlib
root=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=3
for name in ['Purple','Black','Green']:
 green=name=='Green'
 grid=[(164,292,42),(165,270,46),(166,245,44),(171,192,42),(181,130,41),(188,97,39),(194,78,39),(198,57,34)] if green else [(112,49,35),(110,67,39),(106,100,51),(101,157,54),(98,207,55),(95,235,55),(94,251,55),(98,260,53)]
 # Plane extends from toe toward ankle. Correct the photographed perspective by row.
 verts=[];coords=[];tex=[]
 for center,py,half in grid:
  v=(py-grid[0][1])/(grid[-1][1]-grid[0][1])
  for u in (0,1):
   verts.append((u,v,0));coords.append((u,v))
   tex.append(((center+(2*u-1)*half)/(604 if green else 622),1-py/(453 if green else 392)))
 me=bpy.data.meshes.new(name)
 me.from_pydata(verts,[],[(j,j+1,j+3,j+2) for j in range(0,len(verts)-2,2)])
 for title,values in [('Tongue',coords),('Reference',tex)]:
  uv=me.uv_layers.new(name=title)
  for l in me.loops:uv.data[l.index].uv=values[l.vertex_index]
 me.uv_layers.active_index=0;me.uv_layers[0].active_render=True
 ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob)
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
 m=bpy.data.materials.new(name);me.materials.append(m);m.use_nodes=True
 nodes=m.node_tree.nodes;link=m.node_tree.links.new
 uv=nodes.new('ShaderNodeUVMap');uv.uv_map='Reference'
 ref=nodes.new('ShaderNodeTexImage');ref.image=bpy.data.images.load(str(root.parent/'images'/('SPEEDSKATE1.jpg' if green else 'Labeda lacing.png')),check_existing=True)
 link(uv.outputs[0],ref.inputs[0])
 shader=nodes.new('ShaderNodeEmission')
 if green:link(ref.outputs[0],shader.inputs[0])
 else:
  # Dark yarn, eyelet shadows, midtones and the pale blue tongue.
  ramp=nodes.new('ShaderNodeValToRGB')
  shades=[(0,(.076,.012,.153) if name=='Purple' else (.005,.004,.009)),(.018,(.165,.038,.297) if name=='Purple' else (.021,.018,.026)),(.063,(.23,.081,.39) if name=='Purple' else (.055,.048,.067)),(.14,(.22,.30,.34)),(.52,(.39,.63,.73)),(1,(.75,.9,.96))]
  r=ramp.color_ramp;r.elements.remove(r.elements[1])
  for j,(pos,col) in enumerate(shades):
   el=r.elements.new(pos) if j else r.elements[0];el.color=(*col,1)
  link(ref.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],shader.inputs[0])
 link(shader.outputs[0],nodes.get('Material Output').inputs[0])
 target=nodes.new('ShaderNodeTexImage');img=bpy.data.images.new(name+' lacing',width=256,height=768,alpha=False)
 target.image=img;nodes.active=target
 bpy.ops.object.bake(type='EMIT',margin=2,uv_layer='Tongue')
 img.filepath_raw=str(root/(name+' lacing.png'));img.file_format='PNG';img.save()
 print('Baked',name,flush=True)
