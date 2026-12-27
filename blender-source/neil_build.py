import bpy as b, math, traceback, sys
from math import sin,cos,pi,radians,sqrt,atan2
from mathutils import Vector,Matrix
from pathlib import Path
base=Path(__file__).resolve().parent
root=base.parent
log=(base/'neil_build.log').open('w')
def status(*m):print(*m,file=log,flush=True)
def run():
 b.ops.wm.read_factory_settings(use_empty=True)
 sc=b.context.scene
 sc.render.fps=24
 sc.frame_end=36
 col=b.data.collections.new('Neil | 1988')
 sc.collection.children.link(col)
 def link(o):
  col.objects.link(o)
  return o
 def mat(name,c,r=.55,metal=0):
  m=b.data.materials.new(name);m.use_nodes=True
  m.diffuse_color=(*[int(c[i:i+2],16)/255 for i in (0,2,4)],1)
  m.diffuse_color=(*[v**2.2 for v in m.diffuse_color[:3]],1)
  bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Base Color'].default_value=m.diffuse_color
  bs.inputs['Roughness'].default_value=r;bs.inputs['Metallic'].default_value=metal
  return m
 skin=mat('Warm peach','f6a475');blush=mat('Apricot','ec8865');hair=mat('Espresso','412428');dark=mat('Brow','2a191c');eye=mat('Ivory','fff9f3');black=mat('Ink','211823',.27);mouth=mat('Smile','652f2a');white=mat('Cotton','fffefa');blue=mat('Stonewash','446191');cuff=mat('Reverse denim','859ac0');stitch=mat('Topstitch','cca37a')
 boot=mat('Powder leather','93cfef',.38);purple=mat('Grape','732795',.32);lace=mat('Violet','702b8d');sole=mat('Rubber','292331');metal=mat('Machined alloy','e0e3ee',.24,.78);hub=mat('Recess','636274',.27,.69);clear=mat('Crystal strap','d6f3ff',.14);gold=mat('Second hand','ffcb4f')
 bs=next(n for n in clear.node_tree.nodes if n.type=='BSDF_PRINCIPLED');bs.inputs['Transmission Weight'].default_value=.76;bs.inputs['IOR'].default_value=1.46
 for m,scale in [(blue,340),(white,520),(boot,230)]:
  t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale
  bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.00075
  t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED').inputs['Normal'])
 bones={'Root':((0,0,0),(0,0,.16),None),'Pelvis':((0,0,.794),(0,0,.88),'Root'),'Spine':((0,0,.83),(0,0,1.194),'Pelvis'),'Head':((0,0,1.195),(0,0,1.48),'Spine')}
 for s,k in [(-1,'.L'),(1,'.R')]:
  for name,x,z,a,parent in [('Thigh',.099,.794,.464,'Pelvis'),('Shin',.099,.464,.134,'Thigh'),('Skate',.099,.134,.065,'Shin'),('Arm',.156,1.12,.918,'Spine'),('Forearm',.226,.918,.736,'Arm'),('Hand',.272,.736,.63,'Forearm')]:
   x2={'Arm':.226,'Forearm':.272,'Hand':.277}.get(name,x)
   bones[name+k]=((x*s,0,z),(x2*s,0,a),parent if parent in ('Pelvis','Spine') else parent+k)
  for j,y in enumerate([-.134,.044]):
   bones['Axle'+str(j)+k]=((.099*s,y,.036),(.099*s+.045,y,.036),'Skate'+k)
 ad=b.data.armatures.new('Neil skeleton');rig=link(b.data.objects.new('Neil | Skate rig',ad))
 b.context.view_layer.objects.active=rig;rig.select_set(True);b.ops.object.mode_set(mode='EDIT')
 for key,(a,d,p) in bones.items():
  e=ad.edit_bones.new(key);e.head=a;e.tail=d
  if p:e.parent=ad.edit_bones[p]
 b.ops.object.mode_set(mode='OBJECT');ad.display_type='OCTAHEDRAL'
 parts=[]
 def geo(name,v,f,m,sub=0,w=None):
  me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
  o=link(b.data.objects.new(name,me));me.materials.append(m)
  for p in me.polygons:p.use_smooth=True
  if sub:
   mod=o.modifiers.new('Tailoring','SUBSURF');mod.levels=sub;mod.render_levels=sub
  groups={}
  for i,pt in enumerate(v):
   for key,wt in (w(pt) if w else {bone:1}).items():
    if key not in groups:groups[key]=o.vertex_groups.new(name=key)
    groups[key].add([i],wt,'REPLACE')
  o.parent=rig
  o.modifiers.new('Skater','ARMATURE').object=rig
  parts.append(o);return o
 def loft(name,rows,m,sub=2,w=None,n=24,trans=lambda p:p):
  v=[trans((x+a*cos(i*2*pi/n),y+d*sin(i*2*pi/n),z)) for z,a,d,x,y in rows for i in range(n)]
  l=len(v)-n
  f=[(j+i,j+(i+1)%n,j+(i+1)%n+n,j+i+n) for j in range(0,l,n) for i in range(n)]
  return geo(name,v,f+[tuple(reversed(range(n))),tuple(range(l,l+n))],m,sub,w)
 def ball(name,c,r,m,tilt=0,ax='Y',n=20):
  M=Matrix.Rotation(tilt,3,ax)
  return loft(name,[(sin(i*pi/14)*r[2],cos(i*pi/14)*r[0],cos(i*pi/14)*r[1],0,0) for i in range(-7,8)],m,0,None,n,lambda p:Vector(c)+M@Vector(p))
 def tube(name,pts,r,m,sub=1,n=10):
  pts=list(map(Vector,pts));v=[];a=None
  for i,p in enumerate(pts):
   d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
   if a is None:a=d.orthogonal()
   h=d.cross(a).normalized();a=h.cross(d).normalized()
   for j in range(n):v.append(p+(a*cos(j*2*pi/n)+h*sin(j*2*pi/n))*(r[i] if isinstance(r,list) else r))
  l=len(v)-n
  return geo(name,v,[(j+i,j+(i+1)%n,j+(i+1)%n+n,j+i+n) for j in range(0,l,n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(l,l+n))],m,sub)
 def rod(a,d,r,m,name='Detail',n=20):
  return tube(name,[a,Vector(a).lerp(Vector(d),.04),Vector(a).lerp(Vector(d),.96),d],r,m,1,n)
 bone='Head'
 face=loft('Face',[(z,a,d,0,y) for z,a,d,y in [(1.207,.043,.055,-.035),(1.223,.087,.10,-.031),(1.29,.128,.133,-.015),(1.40,.143,.146,0),(1.51,.145,.137,.008),(1.575,.093,.105,.015),(1.59,.03,.045,0)]],skin)
 for s in (-1,1):
  ball('Ear',(s*.139,0,1.337),(.033,.026,.045),skin)
  ball('Ear fold',(s*.15,-.021,1.338),(.014,.006,.025),blush)
  x=s*.047
  ball('Eye',(x,-.132,1.375),(.05,.024,.051),eye)
  ball('Pupil',(x+.009,-.155,1.37),(.012,.005,.017),black)
  ball('Catchlight',(x+.006,-.161,1.378),(.003,.0015,.004),eye,n=12)
  loft('Lid',[(1.387,.051,.027,x,-.132),(1.388,.051,.027,x,-.132),(1.412,.042,.023,x,-.132),(1.427,.023,.016,x,-.132),(1.43,.005,.004,x,-.132)],skin,1)
  tube('Lid edge',[(x+.051*cos(a),-.132-.027*sin(a),1.387) for a in [j*pi/12 for j in range(13)]],.0019,dark)
  tube('Brow',[(s*u,y,z) for u,y,z in [(.012,-.142,1.435),(.03,-.145,1.451),(.065,-.133,1.457),(.096,-.105,1.437)]],[.009,.017,.016,.005],dark,2)
 ball('Nose',(0,-.151,1.333),(.028,.029,.026),skin)
 def surface(o):
  b.context.view_layer.update()
  return o.evaluated_get(b.context.evaluated_depsgraph_get())
 facehit=surface(face)
 def smile(m,width,offset,depth):
  vs=[]
  for i in range(25):
   t=i/12-1;x=t*width;z=1.275+.002*t*t+.0008*t+offset
   for j in [0,1]:
    h=z-j*depth*(1-t*t);hit=facehit.ray_cast((x,-.3,h),(0,1,0))[1];vs.append((x,hit.y-(.002 if m==eye else .001),h))
  geo('Grin',vs,[(i,i+1,i+3,i+2) for i in range(0,48,2)],m)
 smile(mouth,.038,0,.005)
 ball('Hair cap',(0,.029,1.482),(.17,.154,.142),hair)
 ball('Nape',(0,.089,1.392),(.14,.093,.116),hair)
 for s in (-1,1):
  ball('Side sweep',(s*.128,-.024,1.47),(.046,.108,.095),hair,-s*.39)
  ball('Temple',(s*.135,-.055,1.417),(.023,.042,.064),hair)
  for i in range(3):ball('Layer',(s*(.057+.038*i),.113-i*.027,1.49-i*.026),(.058,.073,.108),hair,s*.29,'X')
 for x,z,r,angle in [(-.109,1.504,.036,.55),(-.055,1.538,.044,.42),(.009,1.535,.04,-.21),(.07,1.529,.042,-.52),(.116,1.493,.03,-.59)]:
  ball('Fringe',(x,-.104+.037*(abs(x)/.11)**2,z),(r,.059,.084),hair,angle)
 bone='Spine'
 rod((0,0,1.11),(0,0,1.253),.047,skin,'Neck')
 rows=[(.757,.199,.139),(.763,.204,.143),(.776,.202,.14),(.835,.182,.122),(.94,.15,.101),(1.05,.142,.102),(1.133,.17,.088),(1.157,.125,.072),(1.17,.053,.05)]
 shirt=loft('Loop tee',[(z,a,d,0,0) for z,a,d in rows],white,2,w=lambda p:{'Pelvis':min(1,max(0,(.95-p[2])/.135)),'Spine':min(1,max(0,(p[2]-.815)/.135))},n=48)
 # Map the original sweater photograph directly onto the rigged knit.
 for v in shirt.data.vertices:
  if v.co.z<.78:v.co.y*=1.04
 knit=mat('Neil | 1988 trefoil knit','10237a',.82)
 t=knit.node_tree
 tex=t.nodes.new('ShaderNodeTexImage')
 tex.image=b.data.images.load(str(root/'images'/'Neil sweater.png'));tex.image.pack()
 bs=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
 t.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
 noise=t.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=380
 bump=t.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00045;bump.inputs['Strength'].default_value=.24
 t.links.new(noise.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],bs.inputs['Normal'])
 def dress(o,coords,n):
  uv=o.data.uv_layers.new()
  for p in o.data.polygons:
   for i in p.loop_indices:
    j,q=divmod(o.data.loops[i].vertex_index,n)
    u,v=coords(j,cos(2*pi*q/n),p.center.y<0)
    uv.data[i].uv=(u/3000,1-v/3000)
  for m in o.modifiers:
   if m.type=='SUBSURF':m.uv_smooth='NONE'
 shirt.name='Adidas pullover';shirt.data.materials[0]=knit
 dress(shirt,lambda j,c,front:(1515+465*(1.38*c-.38*c**3) if front else 1100+40*c,[2710,2675,2590,2250,1670,1240,920,863,849][j]),48)
 navy=mat('Ribbed navy','10206c')
 for dz,r,m in [(0,.012,white),(.006,.009,navy)]:
  tube('Crew neck',[(.061*cos(i*pi/20),.056*sin(i*pi/20),1.168+dz+.011*sin(i*pi/20)) for i in range(42)],r,m)
 bone='Pelvis';ball('Denim seat',(0,0,.786),(.173,.096,.105),blue)
 status('Head and shirt complete')
 for s,k in [(-1,'.L'),(1,'.R')]:
  bone='Arm'+k
  def elbow(p):
   a=min(1,max(0,(p[2]-.875)/.09))
   return {'Arm'+k:a,'Forearm'+k:1-a}
  cuts=[(.802,.047,.257,2802),(.81,.048,.254,2740),(.838,.052,.248,2610),(.843,.065,.247,2570),(.863,.073,.243,2430),(.92,.074,.226,2100),(.995,.076,.203,1690),(1.049,.08,.19,1390),(1.11,.091,.16,1080),(1.15,.08,.13,903),(1.166,.04,.12,800)]
  sleeve=loft('Striped sleeve',[(z,r,r,s*x,0) for z,r,x,v in cuts],knit,2,elbow)
  dress(sleeve,lambda j,c,front:((825 if j<4 else 744 if j<7 else 886)+(105 if j<7 else 27)*c,cuts[j][3]),24)
  rod((.176*s,0,1.068),(.226*s,0,.917),.043,skin,'Upper arm')
  ball('Elbow',(.226*s,0,.918),(.042,.042,.044),skin)
  bone='Forearm'+k
  tube('Forearm',[(x*s,0,z) for x,z in [(.225,.928),(.234,.894),(.25,.835),(.27,.745),(.274,.719)]],[.041,.044,.04,.031,.033],skin,2,18)
  if s==-1:
   rod((-.259,0,.79),(-.267,0,.757),.039,clear,'Clear Swatch band')
   for m,y,r in [(clear,-.044,.028),(hub,-.047,.022),(black,-.048,.019)]:
    rod((-.263,y+.009,.773),(-.263,y,.773),r,m,'Swatch',32)
   for a in range(12):
    ball('Hour',(-.263+.016*sin(a*pi/6),-.049,.773+.016*cos(a*pi/6)),(.001,.001,.0015),white,n=8)
   for x,z in [(-.272,.781),(-.254,.786)]:rod((-.263,-.05,.773),(x,-.05,z),.0014,gold)
  bone='Hand'+k
  ball('Palm',(.277*s,0,.69),(.047,.038,.067),skin)
  for j in range(4):
   x=.25+j*.018
   tube('Finger',[(x*s,0,.68),(x*s,-.005,.645),(x*s,-.016,.614+abs(j-1)*.006),((x-.005)*s,-.032,.611+abs(j-1)*.006)],[.016,.016,.014,.008],skin,2)
  ball('Thumb',(.239*s,-.027,.683),(.019,.022,.043),skin,.32*s)
  bone='Thigh'+k
  def weights(p):
   u=min(1,max(0,(p[2]-.39)/.15));v=min(1,max(0,(p[2]-.735)/.09))
   return {'Thigh'+k:u-v,'Shin'+k:1-u,'Pelvis':v}
  x=.099*s
  loft('Jeans',[(z,a,d,x*fac,y) for z,a,d,fac,y in [(.2,.067,.067,1,0),(.241,.078,.079,1,0),(.269,.091,.086,1,-.004),(.295,.076,.076,1,0),(.365,.078,.079,1,0),(.43,.08,.081,1,0),(.465,.082,.09,1,-.004),(.50,.078,.082,1,0),(.565,.084,.084,.97,0),(.684,.088,.093,.92,0),(.753,.094,.096,.85,0),(.82,.083,.086,.82,0)]],blue,2,weights)
  bone='Shin'+k
  loft('Turnup',[(z,a,a,x,0) for z,a in [(.198,.078),(.20,.089),(.206,.09),(.256,.09),(.262,.087),(.263,.078)]],cuff)
  bone='Skate'+k
  shoe=loft('Labeda speed boot',[(z,a,d,x,y) for z,a,d,y in [(.081,.069,.144,-.045),(.09,.075,.148,-.046),(.118,.075,.149,-.046),(.142,.069,.14,-.043),(.148,.063,.105,-.013),(.175,.062,.082,.005),(.217,.065,.073,.008),(.231,.065,.074,.008)]],boot)
  loft('Outsole',[(z,a,d,x,-.045) for z,a,d in [(.069,.068,.142),(.073,.075,.153),(.087,.077,.154),(.093,.072,.15)]],sole)
  shell=surface(shoe)
  def sample(u,y,z):
   ok,pt,norm,_=shell.ray_cast((u,y-.18,z+.18),(0,1,-1))
   assert ok
   return pt+norm*.0038
  for j in range(7):
   y,z=[(-.153,.14),(-.136,.146),(-.119,.151),(-.103,.157),(-.088,.165),(-.079,.177),(-.071,.19)][j]
   for sign in (-1,1):
    tube('Cross lace',[sample(x+sign*t*.038,y+.007*t,z+.005*t) for t in [-1,-.75,-.5,-.25,0,.25,.5,.75,1]],.0047,lace)
  rod((x,-.155,.078),(x,-.194,.042),.024,sole,'Toe stop')
  for j,y in enumerate([-.134,.044]):
   rod((x,y,.078),(x,y,.035),.021,metal,'Truck')
   bone='Axle'+str(j)+k
   rod((x-.074,y,.036),(x+.074,y,.036),.009,metal,'Axle')
   for side in (-1,1):
    def disc(a,d,r,m,name):
     rod((x+side*a,y,.036),(x+side*d,y,.036),r,m,name,32)
    disc(.034,.079,.036,purple,'Purple urethane')
    disc(.078,.081,.023,metal,'Aluminum lip')
    disc(.080,.082,.018,hub,'Bearing well')
    disc(.081,.084,.009,metal,'Nut')
   bone='Skate'+k
 status('Geometry',len(parts))
 pb=rig.pose.bones
 def pose(name,rx=0,ry=0,rz=0,move=(0,0,0)):
  p=pb[name];M=p.bone.matrix_local.to_3x3()
  q=(M.inverted()@Matrix.Rotation(rz,3,'Z')@Matrix.Rotation(ry,3,'Y')@Matrix.Rotation(rx,3,'X')@M).to_quaternion()
  if q.dot(p.rotation_quaternion)<0:q.negate()
  p.rotation_quaternion=q;p.location=M.inverted()@Vector(move)
  p.keyframe_insert('rotation_quaternion',frame=f)
  if name=='Pelvis':p.keyframe_insert('location',frame=f)
 for f in range(1,38):
  phase=2*pi*(f-1)/36
  legs=[]
  for s,k in [(-1,'.L'),(1,'.R')]:
   t=phase+(pi if s<0 else 0)
   push=(1-cos(t))*.5
   a=-.52+.49*push
   c=.27+.32*push+.38*max(0,-sin(t))**2
   spread=.035+.54*push**2
   depth=.33*(cos(a)+cos(c))*cos(spread)
   legs.append((s,k,t,a,c,spread,depth))
  pose('Pelvis',move=(.083*cos(phase),0,max(v[-1] for v in legs)-.66))
  pose('Spine',.32,.085*cos(phase),.15*sin(phase))
  pose('Head',-.25,-.05*cos(phase),-.14*sin(phase)-.13)
  for s,k,t,a,c,spread,depth in legs:
   pose('Thigh'+k,a,-s*spread)
   pose('Shin'+k,c-a)
   p=pb['Skate'+k];M=p.bone.matrix_local.to_3x3()
   p.rotation_quaternion=(M.inverted()@Matrix.Rotation(-c,3,'X')@Matrix.Rotation(s*spread,3,'Y')@Matrix.Rotation(.22*s*max(0,sin(t)),3,'Z')@M).to_quaternion()
   p.keyframe_insert('rotation_quaternion',frame=f)
   pose('Arm'+k,-.02+.57*cos(t),-s*.32)
   pose('Forearm'+k,-.47+.23*cos(t))
   for j in range(2):pose('Axle'+str(j)+k,-2*pi*16*(f-1)/36)
 rig.animation_data.action.name='Neil | Push and glide | 36 frames'
 for layer in rig.animation_data.action.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:
    for fc in bag.fcurves:
     fc.modifiers.new('CYCLES')
     for pt in fc.keyframe_points:pt.interpolation='LINEAR'
 sc.frame_set(1)
 status('Rig complete')
 def point(o,d):o.rotation_euler=(Vector(d)-o.location).to_track_quat('-Z','Y').to_euler()
 def stage(name,data,pt,target):
  o=b.data.objects.new(name,data);sc.collection.objects.link(o);o.location=pt;point(o,target);return o
 sc.world=b.data.worlds.new('Studio');sc.world.color=(.25,.29,.44)
 cam=stage('Portrait',b.data.cameras.new('Portrait'),(1.6,-5.7,1.38),(0,-.106,.76));sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1.87
 for xyz,pow,colr in [((-2,-3,4),300,(1,.83,.73)),((3,-2,2.7),165,(.68,.78,1)),((1,2,3),380,(.79,.57,1))]:
  l=b.data.lights.new('Softbox','AREA');l.energy=pow;l.shape='DISK';l.size=2.6;l.color=colr;stage('Softbox',l,xyz,(0,0,.9))
 b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.0005));ground=b.context.object;ground.data.materials.append(mat('Slate','596281'))
 sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=True;sc.render.resolution_x=640;sc.render.resolution_y=760;sc.render.resolution_percentage=100
 sc.view_settings.view_transform='AgX'
 sc.render.filepath=str(root/'images'/'Neil glide.png')
 for area in b.context.screen.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active;space.overlay.show_overlays=False;space.shading.color_type='MATERIAL';space.shading.type='SOLID';space.region_3d.view_perspective='CAMERA'
 sc.frame_set(3)
 b.ops.wm.save_as_mainfile(filepath=str(root/'Blender'/'The Loop - Neil.blend'))
 status('saved')
 b.ops.render.render(write_still=True)
 status('rendered')
 sc.frame_set(14);cam.location=(-4,-4,1.28);point(cam,(0,-.09,.76));sc.render.filepath=str(root/'images'/'Neil stride.png');b.ops.render.render(write_still=True)
 status('stride')
try:run()
except Exception:
 traceback.print_exc(file=log);log.flush();raise
