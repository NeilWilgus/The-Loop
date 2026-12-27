"""Build the Picture4 regulars and environmental skaters on the push-and-glide armature."""
import json,sys
from math import pi,cos,sin,atan2
from pathlib import Path

import bpy
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
projects=root/'Blender'
roster=json.loads((root/'Unreal'/'Content'/'Skaters'/'roster.json').read_text())
guests=json.loads(Path(__file__).with_name('environment_skaters.json').read_text())

# Height, hair, highlights, shirt, trim, denim, boot and wheel colors.
looks={
 'Jeff Barker':(1.19,'633d27','986641','167e83','e7c965','364466','231f29','f5632b'),
 'Brad Schwinkendorf':(1.15,'45291d','895136','2545a2','e6ecff','313a57','93cfef','8341ac'),
 'Steve Klemm':(1.075,'bc853e','f5cc7a','e88131','213b65','415575','fffefd','ed2431'),
 'Aaron Hunter':(1.,'321e19','69422a','24784c','fff4cc','456291','fffefd','ed2431'),
 'Jeff Riley':(.89,'7a3925','c66c3e','b9263c','1e1933','302e42','17171d','ed2431'),
 'Crissy Riley':(.90,'853d25','d37a46','df4695','75ece5','4c587f','fffefd','ed2431'),
 'Styan':(1.075,'291c19','48312a','201e30','80da69','465475','202130','a2ed51'),
 'Michelle':(.914,'916039','dcab6f','fff8df','bc293b','446494','93cfef','ff71ba'),
 'Rhonda':(.945,'cd9859','ffe099','7246da','372965','34354a','fffefd','f13659'),
 'Stephanie':(.928,'623a26','975837','211a39','48cede','395986','fffefd','f97c39')
}
prints={'Styan':'Oakley','Michelle':'Beastie Boys','Stephanie':'Debbie Gibson','Rhonda':'Guess Jeans'}

def print_tee(obj,name):
 mat=obj.data.materials[0].copy()
 obj.data.materials[0]=mat
 mat.name=name+' | '+prints[name]
 tree=mat.node_tree
 base=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color']
 tex=tree.nodes.new('ShaderNodeTexImage')
 image=bpy.data.images.load(str(root/'images'/f'{name} - {prints[name]}.png'))
 image.pack()
 image.filepath='//../images/'+image.name
 tex.image=image
 tex.extension='EXTEND'
 mix=tree.nodes.new('ShaderNodeMixRGB')
 mix.inputs[1].default_value=mat.diffuse_color
 tree.links.new(tex.outputs['Alpha'],mix.inputs[0])
 tree.links.new(tex.outputs['Color'],mix.inputs[2])
 tree.links.new(mix.outputs[0],base)
 mat['print']=image.name
 # Each half of the texture wraps one side of the tee with seams under the arms.
 uv=obj.data.uv_layers.active.data
 for face in obj.data.polygons:
  side=1 if face.center.y<0 else -1
  for i in face.loop_indices:
   x,y,z=obj.data.vertices[obj.data.loops[i].vertex_index].co
   uv[i].uv=((.25 if side==1 else .75)+atan2(side*x*.72,-side*y)/(2*pi),(z-.832)/.32)
 for mod in obj.modifiers:
  if mod.type=='SUBSURF':mod.uv_smooth='NONE'

def paint(mat,color):
 rgb=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 mat.diffuse_color=rgb
 next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=rgb
 return mat

def build(profile):
 name=profile['name']
 jeff=name=='Jeff Barker'
 girl=name in ('Michelle','Rhonda','Stephanie','Crissy Riley')
 guest=profile in guests
 scale,hair,highlight,shirt,trim,denim,boot,wheels=looks[name]
 bpy.ops.wm.open_mainfile(filepath=str(projects/'The Loop - Scott.blend'),load_ui=False,use_scripts=False)
 rig=bpy.data.objects['Scott | Skate rig']
 col=rig.users_collection[0]
 col.name=name+' | 1988'
 rig.name=name+' | Skate rig'
 rig.data.name=name+' skeleton'
 rig.animation_data.action.name=name+' | Push and glide | 36 frames'
 rig.scale=(scale,)*3
 if guest:
  rig['age']=profile['age']
  rig['role']='Environmental skater'
  if name=='Brad Schwinkendorf':rig['boots']='Blue Labeda'
 else:rig['photo']='Picture4.jpg'
 rig['skates']=profile['skates']
 rig['name']=name
 mats=bpy.data.materials
 for key,color in [('Brow','5b3626'),('Warm peach','f3ae82' if name!='Styan' else 'eaa277'),
                   ('Light blue cotton',shirt),('Crew neck rib',trim),('Stonewash',denim),
                   ('Powder leather',boot),('Violet','702b8d' if name=='Michelle' else wheels),('Grape',wheels)]:
  paint(mats[key],color)
 def material(label,color):
  m=mats['Brow'].copy();m.name=label
  return paint(m,color)
 base=material('Hair',hair);shine=material('Highlights',highlight)
 accent=mats['Crew neck rib']
 if name=='Rhonda':mats['Light blue cotton']['heat_color']=(.98,.14,.38)
 for o in list(rig.children):
  key=o.name.split('.')[0]
  if o.data.materials[0].name=='Espresso':
   bpy.data.objects.remove(o,do_unlink=True)
  elif key=='The Loop | staff blue tee':
   o.name=o.data.name=name+' | Rink tee'
   o.data.materials.pop(index=1)
   for face in o.data.polygons:face.material_index=0
   if name in prints:print_tee(o,name)
  elif key in ('Pupil','Catchlight') and not guest:
   for v in o.data.vertices:
    v.co.x+={'Styan':.013,'Michelle':.005,'Rhonda':.012,'Stephanie':.008}[name]
    if key=='Pupil':v.co.z=1.37+(v.co.z-1.37)*(1.04 if name=='Styan' else 1.18)
  elif key in ('Lid','Lid edge') and girl and not guest:
   for v in o.data.vertices:
    v.co.z+=({'Michelle':.011,'Rhonda':.007,'Stephanie':.009}[name])*max(0,(1.43-v.co.z)/.043)
  elif key=='Brow' and girl:
   for v in o.data.vertices:v.co.z=1.447+(v.co.z-1.447)*.64
  elif key=='Face':
   face_obj=o
   for v in o.data.vertices:
    if v.co.z<1.32:v.co.x*={'Styan':1.06,'Michelle':.98,'Rhonda':.94,'Stephanie':1.02,'Jeff Barker':.96}.get(name,1)
  elif key=='Grin':
   for v in o.data.vertices:
    v.co.z=1.285+(v.co.z-1.285)*{'Styan':.76,'Stephanie':1.25,'Michelle':.98,'Rhonda':1.14,'Jeff Barker':.63}.get(name,1)

 def mesh(label,points,faces,mat,bone='Head'):
  data=bpy.data.meshes.new(label);data.from_pydata(points,[],faces);data.update()
  obj=bpy.data.objects.new(label,data);col.objects.link(obj);obj.parent=rig
  data.materials.append(mat)
  for face in data.polygons:face.use_smooth=True
  obj.vertex_groups.new(name=bone).add(list(range(len(points))),1,'REPLACE')
  if label in ('Layers','Back layers','Brushed fringe','Swept bangs','Feathered side','Hair sweep'):
   smooth=obj.modifiers.new('Soft locks','SUBSURF')
   smooth.levels=1;smooth.render_levels=2
  obj.modifiers.new('Skater','ARMATURE').object=rig

 if name=='Rhonda':
  plate=material('White nylon','ffffff')
  outline=[(-.028,-.177),(.028,-.177),(.043,-.14),(.033,.055),(.022,.077),(-.022,.077),(-.033,.055),(-.043,-.14)]
  for bone in rig.data.bones:
   if bone.name.startswith('Skate'):
    points=[(bone.head_local.x+x,y,z) for z in (.056,.072) for x,y in outline]
    faces=[tuple(reversed(range(8))),tuple(range(8,16))]
    faces.extend((i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8))
    mesh('White skate plate',points,faces,plate,bone.name)

 def strand(label,path,radii,mat,bone='Head',n=10):
  pts=list(map(Vector,path));points=[];faces=[]
  for j,p in enumerate(pts):
   tangent=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
   if not j:axis=tangent.orthogonal()
   normal=tangent.cross(axis).normalized();axis=normal.cross(tangent).normalized()
   radius=radii[j] if isinstance(radii,list) else radii
   for i in range(n):
    a=2*pi*i/n
    points.append(p+radius*(axis*cos(a)+normal*sin(a)))
    if j:
     k=(j-1)*n+i;l=(j-1)*n+(i+1)%n
     faces.append((k,l,l+n,k+n))
  faces.extend([tuple(reversed(range(n))),tuple(range(len(points)-n,len(points)))])
  mesh(label,points,faces,mat,bone)

 def oval(label,center,size,mat):
  x,y,z=center;a,b,c=size
  pts=[];faces=[]
  for j in range(13):
   t=pi*(j/12-.5)
   for i in range(24):
    u=2*pi*i/24
    pts.append((x+a*cos(t)*cos(u),y+b*cos(t)*sin(u),z+c*sin(t)))
    if j:
     k=(j-1)*24+i;l=(j-1)*24+(i+1)%24
     faces.append((k,l,l+24,k+24))
  mesh(label,pts,faces,mat)

 oval('Crown',(0,.029,1.507),(.169,.169,.129),base)
 oval('Back',(0,.091,1.407),(.152,.112,.168),base)
 for s in (-1,1):
  oval('Temple',(s*.137,.006,1.459),(.035,.106,.084),base)
  if girl:
   oval('Stud',(s*.158,-.027,1.314),(.009,.009,.009),accent)
   strand('Lash',[(s*.078,-.155,1.388),(s*.095,-.145,1.39),(s*.106,-.14,1.398)],[.003,.004,.001],mats['Ink'])
 if jeff:
  for i in range(8):
   x=.034*(i-3.5)
   strand('Side part',[(x-.023,-.127+.04*(x/.12)**2,1.467+.016*cos(i)),
          (x,-.12,1.53),(x+.025,-.068,1.573),(x+.02,.034,1.603)],
          [.007,.031,.039,.012],shine if i in (1,5) else base)
 elif guest and not girl:
  sweep={'Brad Schwinkendorf':.045,'Steve Klemm':-.038,'Aaron Hunter':.01,'Jeff Riley':-.012}[name]
  for i in range(-4,5):
   x=i*.032
   fringe=1.48+.015*cos(i*2)+sweep*i/7
   strand('Brushed fringe',[(x-sweep,-.114+.035*(x/.128)**2,fringe),
          (x,-.139,1.536),(x+sweep*.5,-.058,1.607),(x,.054,1.59)],
          [.008,.035,.04,.009],shine if i in (-2,3) else base)
  if name=='Steve Klemm':
   for i in range(-3,4):
    strand('Back layers',[(i*.032,.115,1.46),(i*.039,.148,1.32),(i*.043,.158,1.19+.01*cos(i))],
           [.043,.038,.009],base)
 elif name=='Styan':
  for i in range(9):
   x=.033*(i-4);y=-.117+.05*(x/.132)**2
   strand('Brushed fringe',[(x-.026,y,1.476+.009*cos(i)),(x-.01,y-.012,1.54),(x+.018,y+.035,1.596),(x+.014,y+.092,1.636-.056*(x/.132)**2)],
          [.009,.041,.038,.006],shine if i in (2,6) else base)
  for s in (-1,1):
   strand('Feathered side',[(s*.144,.016,1.48),(s*.14,.105,1.4),(s*.106,.155,1.28)],[.032,.044,.009],base)
  for i in range(-5,6):
   a=i*.28
   x,y=sin(a),cos(a)
   tip=1.188+.042*x*x+.009*sin(i*4)
   strand('Back layers',[(.12*x,.065+.07*y,1.48),(.141*x,.068+.103*y,1.37),
          (.129*x,.064+.095*y,1.303),(.126*x,.072+.092*y,tip+.04),(.143*x,.092+.104*y,tip)],
          [.044,.049,.041,.032,.005],shine if i in (-4,1,4) else base)
 elif name=='Stephanie':
  for i in range(17):
   a=-.36+i*(pi+.72)/16
   x,y=cos(a),sin(a)
   strand('Layers',[(x*.08,.02+y*.09,1.58),(x*.15,.022+y*.143,1.49),
      (x*.164,.024+y*.154,1.355),(x*.17,.026+y*.16,1.235),(x*.146,.03+y*.14,1.19+.022*cos(a))],
      [.043,.047,.041,.046,.018],shine if i in (1,5,14) else base)
  for i in (-1,0,1):
   strand('Hair sweep',[(-.129,-.073,1.448),(-.064,-.144,1.506+.024*i),(.024,-.125,1.55+.018*i),(.06,.065,1.61)],
          [.005,.027,.042,.017],shine if not i else base)
 if name=='Stephanie' or jeff:
  frame=material('Dark frames','24232a') if jeff else material('Plum glasses','371b37')
  for s in (-1,1):
   path=[]
   for i in range(33):
    a=pi*i/16
    path.append((s*.059+.054*cos(a),-.172,1.374+.041*sin(a)*(.9+.32*abs(cos(a)))))
   strand('Glasses',path,.0057,frame)
   strand('Temple arm',[(s*.11,-.17,1.39),(s*.146,-.073,1.396),(s*.15,.013,1.376)],.004,frame)
  strand('Bridge',[(-.01,-.172,1.384),(0,-.176,1.389),(.01,-.172,1.384)],.004,frame)
 elif girl:
  michelle=name in ('Michelle','Crissy Riley')
  for s in (-1,1):
   for i in range(6):
    y=-.068+i*.047
    tip=1.118+.025*sin(i*3) if michelle else 1.025+.026*cos(i*2)
    strand('Layers',[(s*.065,y*.55,1.582),(s*.135,y,1.529),(s*.155,y,1.404),
      (s*.165,y+.027,1.277),(s*(.163 if michelle else .183),y+.036,tip+.059),(s*(.238 if michelle else .156),y+.048,tip)],
      [.043,.058,.05,.047,.042,.006],shine if i in (0,3) else base)
   for i in range(4):
    x=s*(.02+i*.035)
    strand('Back layers',[(x,.126,1.52),(x,.157,1.345),(x,.155,1.176),(x,.177,tip)],
           [.041,.054,.038,.009],base)
   for i in range(3):
    part=.082 if michelle else -.012
    strand('Swept bangs',[(part,-.063,1.595+i*.009),(s*.052,-.156,1.494+i*.027),
      (s*.128,-.13,1.466+i*.028),(s*.158,-.061,1.416+i*.031)],
      [.026,.039,.035,.006],shine if i==1 else base)

 if name in ('Styan','Michelle') or jeff:
  # Project onto the smoothed cheeks before the head bone moves them.
  rig.data.pose_position='REST'
  bpy.context.view_layer.update()
  skin=face_obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
  def on_face(x,z):
   hit,p,normal,_=skin.ray_cast((x,-.3,z),(0,1,0))
   if not hit:raise ValueError(f'{name}: missed face at {x}, {z}')
   return p+normal*.0008
  if name=='Styan':
   fuzz=material('Light mustache','bb8058')
   for s in (-1,1):
    strand('Mustache',[on_face(s*x,z) for x,z in [(.002,1.298),(.012,1.299),(.023,1.297),(.034,1.293),(.041,1.289)]],
           [.0008,.0031,.0033,.0024,.0004],fuzz)
  elif jeff:
   spots=material('Cheek spots','bc6652')
   for x,z in [(-.072,1.314),(-.082,1.304),(-.053,1.282),(.061,1.309),(.092,1.318),(.073,1.298),(.024,1.247)]:
    oval('Blemish',on_face(x,z),(.004,.0025,.004),spots)
  else:
   freckles=material('Freckles','ad623e')
   for s in (-1,1):
    for i,(x,z) in enumerate([(.033,1.321),(.044,1.312),(.055,1.322),(.061,1.304),(.073,1.315),(.086,1.324),(.083,1.306),(.097,1.316)]):
     radius=.0024+.0011*cos(i*3+s)
     center=on_face(s*x,z+.003*sin(i*4+s))
     strand('Freckle',[center,center+Vector((0,-.001,0))],radius,freckles,n=8)
  rig.data.pose_position='POSE'
 if name=='Michelle':
  stripe=material('Pink ribbon','f26198')
  for s in (-1,1):oval('Ribbon',(.143+s*.021,-.136,1.514+s*.006),(.026,.011,.022),stripe)
  oval('Knot',(.143,-.15,1.514),(.012,.011,.014),accent)
 if jeff or name=='Steve Klemm':rig.scale=(scale*.84,scale*.90,scale)
 if name=='Jeff Riley':rig.scale=(scale*1.27,scale*1.24,scale)
 scene=bpy.context.scene
 scene.render.filepath='//../images/'+name+' glide.png'
 scene.frame_set(3)
 dest=projects/('The Loop - '+name+'.blend')
 if dest.exists() and '--update' not in sys.argv:raise FileExistsError(dest)
 bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)

for entry in [*roster,*guests]:
 if '--' in sys.argv and entry['name'] not in sys.argv[sys.argv.index('--')+1:]:continue
 if entry['name'] in looks:build(entry)
