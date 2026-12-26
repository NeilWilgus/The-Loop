import bpy,math
from pathlib import Path
v=[];f=[];slots=[];uv=[]
def face(name,x,y,z,w,h,angle,u0=0,v0=0,du=1,dv=1):
 k=len(v)
 for i,j in [(0,0),(1,0),(1,1),(0,1)]:
  v.append((x+w*(i-.5)*math.cos(angle),-y+w*(i-.5)*math.sin(angle),z+(j-.5)*h))
  uv.append((u0+i*du,v0+j*dv))
 f.append([k,k+1,k+2,k+3]);slots.append(name)
for i in range(30):
 face('Sleeves',.59+i%6*.74,22.46,2.116-(i//6)*.355,.314,.314,0,i%6/6,(4-i//6)/5,1/6,1/5)
face('Controls',2.61,25.176,1.376,.84,.105,math.pi+.38)
face('Idle',2.61,25.176,1.268,.84,.105,math.pi+.38)
for s in (-1,1):
 for i in range(13):
  x=1.217*s+(i-6)*.028
  for j in range(5):
   face('Level_%d_%d'%(i,j),2.48+x*math.cos(.38)-.26*math.sin(.38),24.86-x*math.sin(.38)-.26*math.cos(.38),1.15+j*.012,.019,.009,math.pi+.38)
m=bpy.data.meshes.new('DJ');m.from_pydata(v,[],f)
labels=list(dict.fromkeys(slots))
for name in labels:m.materials.append(bpy.data.materials.new(name))
for poly,n in zip(m.polygons,slots):poly.material_index=labels.index(n)
layer=m.uv_layers.new()
for loop in m.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
o=bpy.data.objects.new('DJ',m);bpy.context.scene.collection.objects.link(o)
bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
bpy.ops.export_scene.fbx(filepath=str(Path(__file__).resolve().parents[1]/'SourceArt/SM_DJPlayer.fbx'),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True)
