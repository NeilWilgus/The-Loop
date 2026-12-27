"""Build Dick from the shared skating rig before running export_skaters.py."""
from pathlib import Path

import bpy

folder=Path(__file__).resolve().parents[1]/'Blender'
bpy.ops.wm.open_mainfile(filepath=str(folder/'The Loop - Scott.blend'),load_ui=False,use_scripts=False)
rig=bpy.data.objects['Scott | Skate rig']
rig.name='Dick | Skate rig'
rig.scale=(1.13,)*3
rig['age']=20
rig['role']='Skate guard'

def paint(mat,color):
 rgb=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 mat.diffuse_color=rgb
 next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=rgb
 return mat

for name,color in [('Light blue cotton','79442c'),('Crew neck rib','79442c'),('Stonewash','17171c'),
                   ('Reverse denim','222228'),('Espresso','69412b'),('Brow','513320'),
                   ('Powder leather','232125'),('Violet','ded6bd'),('Grape','d78837')]:
 paint(bpy.data.materials[name],color)
shirt=bpy.data.objects['The Loop | staff blue tee']
shirt.data.materials.clear()
shirt.data.materials.append(bpy.data.materials['Light blue cotton'])
shirt.active_material.name='Staff brown polo'
shirt.name='The Loop | Skate guard polo'
for obj in rig.children:
 if obj.name.startswith('Short fringe'):
  for v in obj.data.vertices:
   v.co.x+=.028*(v.co.z-1.45)/.13
   v.co.z+=.018+.12*v.co.x
 elif obj.name=='Face':
  for v in obj.data.vertices:
   if v.co.z<1.33:v.co.x*=1.09
 elif obj.name.startswith(('The Loop | Skate guard','Sleeve','Upper arm')):
  for v in obj.data.vertices:v.co.x*=1.06

def panel(name,points,mat):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(points,[],[list(range(len(points)))])
 obj=bpy.data.objects.new(name,mesh)
 rig.users_collection[0].objects.link(obj)
 obj.parent=rig
 mesh.materials.append(mat)
 obj.vertex_groups.new(name='Spine').add(list(range(len(points))),1,'REPLACE')
 obj.modifiers.new('Fold','SOLIDIFY').thickness=.003
 obj.modifiers.new('Skater','ARMATURE').object=rig

collar=paint(shirt.active_material.copy(),'985b3b')
collar.name='Staff collar'
ivory=paint(collar.copy(),'e5c9a6')
ivory.name='Polo buttons'
for side in (-1,1):
 panel('Point collar',[(side*x,y,z) for x,y,z in [
  (.005,-.082,1.156),(.061,-.039,1.183),(.105,-.086,1.137),(.058,-.119,1.078)]],collar)
panel('Button placket',[(-.012,-.109,1.153),(.012,-.109,1.153),(.012,-.113,1.015),(-.012,-.113,1.015)],collar)
for z in (1.13,1.085,1.04):
 panel('Button',[(x,-.116,z+h) for x,h in [(-.005,-.005),(.005,-.005),(.005,.005),(-.005,.005)]],ivory)

bpy.ops.wm.save_as_mainfile(filepath=str(folder/'The Loop - Dick.blend'),compress=True)
