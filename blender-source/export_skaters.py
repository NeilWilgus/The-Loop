"""Run with Blender in background mode before publishing changes to the skater rigs."""
import base64
import json
import struct
import tempfile
from pathlib import Path

import bpy
from math import pi,sin,cos,acos
from mathutils import Matrix,Vector,Quaternion

root=Path(__file__).resolve().parents[1]
roster=json.loads((root/'Unreal'/'Content'/'Skaters'/'roster.json').read_text())

def encode(data):
 return base64.b64encode(data).decode('ascii')

def export(name):
 bpy.ops.wm.open_mainfile(filepath=str(root/'Blender'/f'The Loop - {name}.blend'),load_ui=False,use_scripts=False)
 scene=bpy.context.scene
 rig=bpy.data.objects[name+' | Skate rig']
 bones=list(rig.pose.bones)
 ids={bone.name:i for i,bone in enumerate(bones)}
 vertices=bytearray()
 indices=bytearray()
 tee={}
 # Retain the subdivision that fits the facial features and the knit to the body.
 for obj in rig.children:
  for mod in obj.modifiers:
   if mod.type=='ARMATURE':mod.show_viewport=False
   if mod.type=='SUBSURF' and obj.name!='Face':
    mod.levels=1 if mod.name=='Soft locks' or obj.name.endswith(' | Rink tee') or obj.name.startswith(('Jeans','Adidas','Striped','The Loop','Pinstripe','Open acid','Long sleeve','Peach','Brow')) else 0
 deps=bpy.context.evaluated_depsgraph_get()
 face=bpy.data.objects['Face'].evaluated_get(deps)
 vertex_count=0
 for obj in rig.children:
  mesh=obj.evaluated_get(deps).data
  mesh.calc_loop_triangles()
  seen={}
  for mat in mesh.materials:
   if 'print' in mat:
    image=bpy.data.images[mat['print']]
    tee['art']='data:image/png;base64,'+encode(image.packed_file.data)
   if 'heat_color' in mat:tee['warm']=list(mat['heat_color'])
  for triangle in mesh.loop_triangles:
   mat=mesh.materials[triangle.material_index]
   color=[round(c*255) for c in mat.diffuse_color[:3]]
   pattern=0
   if 'trefoil knit' in mat.name:pattern=1
   elif 'blue screen print' in mat.name:pattern=2
   elif mat.name=='Oxford':pattern=3
   elif 'print' in mat or obj.name=='The Loop | Skate guard polo':pattern=4
   elif 'heat_color' in mat:pattern=5
   elif obj.name.startswith('Grin'):pattern=6 if mat.name=='Smile' else 7
   elif obj.name.startswith('Brow'):pattern=8
   for vi,li in zip(triangle.vertices,triangle.loops):
    if name=='Dick' and pattern==4:
     x,y,z=mesh.vertices[vi].co
     uv=(.5+x/.32,(z-.94)/.16) if y<0 else (0,0)
    else:
     uv=mesh.uv_layers.active.data[li].uv[:] if pattern in (1,2,4) else (0,0)
    key=(vi,triangle.material_index,uv)
    if key not in seen:
     v=mesh.vertices[vi]
     if pattern==6:
      # Grin is a strip of alternating upper/lower lip vertices. Store the
      # closed lip's depth and height in its otherwise unused UVs.
      t=(vi//2-12)/12
      z=1.276-.004*t*t-.005*(vi%2)*(1-t*t)
      hit,point,_,_=face.ray_cast((v.co.x,-.3,z),(0,1,0))
      if not hit:raise ValueError((name,'lip',vi))
      uv=(point.y-.0018,z)
     weights=[(ids[obj.vertex_groups[g.group].name],g.weight) for g in v.groups if g.weight>0]
     if not 1<=len(weights)<=3:raise ValueError((obj.name,vi,weights))
     weights.extend([(0,0)]*(3-len(weights)))
     joints,w=zip(*weights)
     # 36 bytes: position, normal, color, bone indices, weights, print type and UV.
     vertices.extend(struct.pack('<3f3b3B3B3BB3xff',*v.co,*(round(c*127) for c in v.normal),
      *color,*joints,*(round(c*255) for c in w),pattern,*uv))
     seen[key]=vertex_count
     vertex_count+=1
    indices.extend(struct.pack('<H',seen[key]))

 def pose():
  result=[]
  for bone in bones:
   rotation=(bone.matrix@bone.bone.matrix_local.inverted()).to_quaternion()
   result.append([round(v,6) for v in (*bone.head,rotation.x,rotation.y,rotation.z,rotation.w)])
  return result

 frames=[]
 strides=[]
 for frame in range(1,scene.frame_end+1):
  scene.frame_set(frame)
  frames.append(pose())
  strides.append([bone.matrix_basis.copy() for bone in bones])
 # Sample alternate poses in memory without editing the saved action.
 rig.animation_data_clear()
 def grounded():
  bpy.context.view_layer.update()
  sample=pose()
  # Keep the supporting skate on the floor as the legs bend.
  lift=min(sample[ids[key]][2]-rig.data.bones[key].head_local.z for key in ('Skate.L','Skate.R'))
  for joint in sample:joint[2]=round(joint[2]-lift,6)
  return sample

 racing=[]
 bends={'Thigh':-.24,'Shin':.48,'Skate':-.24,'Spine':.37,'Head':-.31,'Forearm':-.4}
 for stride in strides:
  for bone,local in zip(bones,stride):
   bone.matrix_basis=local
   joint=bone.name.split('.')[0]
   angle=bends.get(joint)
   if angle:
    basis=bone.bone.matrix_local.to_3x3()
    bend=(basis.inverted()@Matrix.Rotation(angle,3,'X')@basis).to_quaternion()
    rotation=bone.rotation_quaternion
    bone.rotation_quaternion=bend@rotation if joint=='Skate' else rotation@bend
  racing.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 bpy.context.view_layer.update()
 rest=pose()
 def orient(key,matrix):
  bone=rig.pose.bones[key]
  basis=bone.bone.matrix_local.to_3x3()
  bone.rotation_quaternion=(basis.inverted()@matrix@basis).to_quaternion()
 def rotate(key,angle):
  orient(key,Matrix.Rotation(angle,3,'X'))
 def jam_stride(direction):
  samples=[]
  for i in range(len(frames)):
   beat=sin(2*pi*i/len(frames))
   cross=max(0,-beat)**2
   for side,sign in [('.L',-1),('.R',1)]:
    spread=.08+.56*max(0,beat)*max(0,sign)-.48*cross
    # Stagger the boots before they overlap sideways, then uncross before closing the gap.
    pitch=-direction*sign*.45*sin(min(1,cross*2.8)*pi/2)
    swing=Matrix.Rotation(pitch,3,'X')@Matrix.Rotation(-sign*spread,3,'Y')
    bend=acos(.76/(cos(spread)*cos(pitch)))
    orient('Thigh'+side,swing@Matrix.Rotation(-bend,3,'X'))
    rotate('Shin'+side,2*bend)
    orient('Skate'+side,Matrix.Rotation(-bend,3,'X')@swing.inverted())
    rotate('Arm'+side,.72*beat*sign)
    rotate('Forearm'+side,-.78)
   orient('Spine',Matrix.Rotation(.18*beat,3,'Y')@Matrix.Rotation(.34,3,'X'))
   rotate('Head',-.24)
   samples.append(grounded())
  return samples
 jam=jam_stride(1)
 jam_back=jam_stride(-1)
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 lacing=[]
 # First sit on the bench with the shins vertical, then lean down to the laces.
 for i in range(25):
  sit=min(i/12,1)
  lean=max(0,i/12-1)
  for side in ('.L','.R'):
   rotate('Thigh'+side,-pi/2*sit)
   rotate('Shin'+side,pi/2*sit)
   rotate('Arm'+side,-.35*sit-1.02*lean)
   rotate('Forearm'+side,-.36*sit+.3*lean)
  rotate('Spine',.09*sit+1.31*lean)
  rotate('Head',-.24*lean)
  lacing.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 # Slip forward onto the seat, keeping the wheels on the floor.
 fall=[]
 for i in range(17):
  t=i/16
  for side,sign in [('.L',-1),('.R',1)]:
   knee=.75*sin(pi*t)+.08*t
   rotate('Thigh'+side,-1.52*t-knee)
   rotate('Shin'+side,2*knee)
   rotate('Skate'+side,1.52*t-knee)
   orient('Arm'+side,Matrix.Rotation(-sign*1.12*sin(pi*t),3,'Y')@Matrix.Rotation(.36*t,3,'X'))
  rotate('Spine',-.35*sin(pi*t)+.16*t)
  rotate('Head',.2*sin(pi*t))
  fall.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 # The rigs face -Y, so +X (labelled .R in these rigs) is the skater's
 # anatomical left. Lock that leg and extend the outside leg on the bend.
 corner=[]
 rotate('Thigh.R',-.75)
 rotate('Shin.R',1.35)
 rotate('Skate.R',-.60)
 orient('Spine',Matrix.Rotation(.24,3,'Y')@Matrix.Rotation(.69,3,'X'))
 rotate('Head',-.56)
 rotate('Forearm.L',-.93)
 rotate('Forearm.R',-.93)
 for i in range(13):
  push=sin(pi*i/12)**2
  spread=.08+.42*push
  trail=.12*push
  bend=acos((cos(.75)+cos(.60))/(2*cos(spread)*cos(trail)))
  roll=Matrix.Rotation(spread,3,'Y')
  orient('Thigh.L',roll@Matrix.Rotation(trail-bend,3,'X'))
  rotate('Shin.L',2*bend)
  orient('Skate.L',Matrix.Rotation(-trail-bend,3,'X')@roll.inverted())
  rotate('Arm.R',-.42+.68*push)
  rotate('Arm.L',.26-.68*push)
  corner.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 walking=[]
 for frame in range(len(frames)):
  for side,sign in [('.R',1),('.L',-1)]:
   phase=2*pi*frame/len(frames)
   swing=.34*sign*cos(phase)
   bend=.45*max(0,sign*sin(phase))
   rotate('Thigh'+side,swing-bend*.6)
   rotate('Shin'+side,bend)
   rotate('Skate'+side,-swing-bend*.4)
   rotate('Arm'+side,-swing)
   rotate('Forearm'+side,-.22)
  walking.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 bpy.context.view_layer.update()
 # Bend the arm toward the mouth, keeping the elbow below the wrist.
 for key,tip,target in [('Arm.R','Forearm.R',(.18,-.19,1.02)),('Forearm.R','Hand.R',(.065,-.225,1.17)),('Hand.R',None,(.005,-.17,1.265))]:
  bone=rig.pose.bones[key]
  direction=(rig.pose.bones[tip].head if tip else bone.tail)-bone.head
  rotation=direction.rotation_difference(Vector(target)-bone.head)
  matrix=rotation.to_matrix().to_4x4()@bone.matrix
  matrix.translation=bone.head
  bone.matrix=matrix
  bpy.context.view_layer.update()
 eating=pose()
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 limbo=[]
 for i in range(11):
  depth=i/10
  for side in ('.L','.R'):
   rotate('Thigh'+side,-1.12*depth)
   rotate('Shin'+side,2*depth)
   rotate('Skate'+side,-.88*depth)
   rotate('Arm'+side,-.58*depth)
   rotate('Forearm'+side,-.24*depth)
  rotate('Spine',-1.37*depth)
  rotate('Head',.31*depth)
  limbo.append(grounded())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 holds=[]
 for i in range(13):
  rotate('Arm.R',-pi*i/12)
  bpy.context.view_layer.update()
  holds.append(pose())
 for bone in bones:bone.matrix_basis=Matrix.Identity(4)
 for key,angle in [('Arm.R',-1.08),('Forearm.R',-.57),('Arm.L',-.48),('Forearm.L',-.75),('Head',.2),('Spine',.12)]:
  rotate(key,angle)
 bpy.context.view_layer.update()
 result=dict(scale=rig.scale.z,vertices=encode(vertices),indices=encode(indices),frames=frames,racing=racing,rest=rest,reach=pose())
 if rig.scale.x!=rig.scale.z or rig.scale.y!=rig.scale.z:result['proportions']=list(rig.scale)
 result.update(walking=walking,eating=eating,hand=ids['Hand.R'],limbo=limbo,holds=holds)
 result.update(corner=corner,head=ids['Head'],jam=jam,jamBack=jam_back,fall=fall)
 if name=='Jeff Barker':
  # Swing the entire arm about its posed shoulder, with one arm trailing the beat.
  for samples in (frames,racing,jam,jam_back,corner):
   for i,sample in enumerate(samples):
    phase=2*pi*i/(len(samples)-1 if samples is corner else len(samples))
    for side,sign in [('.L',-1),('.R',1)]:
     beat=-cos(phase) if samples is corner else sin(phase+.19*sign)
     swing=sign*beat*(1.06 if samples is corner else .86)
     flare=-sign*(.14+.13*sin(2*phase+.6*sign))
     delta=Quaternion((1,0,0),swing)@Quaternion((0,1,0),flare)
     shoulder=Vector(sample[ids['Arm'+side]][:3])
     for part in ('Arm','Forearm','Hand'):
      joint=sample[ids[part+side]]
      pos=shoulder+delta@(Vector(joint[:3])-shoulder)
      rot=delta@Quaternion((joint[6],*joint[3:6]))
      joint[:]=[round(v,6) for v in (*pos,rot.x,rot.y,rot.z,rot.w)]
 result['lacing']=lacing
 result['feet']=[[ids[part+side] for part in ('Skate','Axle0','Axle1')] for side in ('.L','.R')]
 if tee:result['tee']=tee
 if name=='Neil':
  image=bpy.data.images['Neil sweater.png']
  image.scale(1024,1024)
  with tempfile.TemporaryDirectory() as folder:
   path=Path(folder)/'knit.jpg'
   image.file_format='JPEG'
   image.save(filepath=str(path))
   result['knit']='data:image/jpeg;base64,'+encode(path.read_bytes())
 print(name,vertex_count,'vertices',len(frames),'frames')
 return result

models={r['name']:export(r['name']) for r in roster}
models['Dick']=export('Dick')
for guest in json.loads(Path(__file__).with_name('environment_skaters.json').read_text()):
 model=export(guest['name'])
 model['guest']=guest
 models[guest['name']]=model
(root/'walkthrough-source'/'skaters.json').write_text(json.dumps(models,separators=(',',':')),encoding='utf8')
