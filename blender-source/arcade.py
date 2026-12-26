# Cabinet fronts point toward local -Y. All dimensions in metres.
def build_arcade():
 from math import pi,cos,sin
 from mathutils import Matrix
 dark='#161526'; edge='#353348'; silver='#a7aab7'; red='#ff294c'; blue='#287bff'; gold='#ffbd32'; mint='#42ffe0'; white='#e8edff'
 font=bpy.data.fonts.load('C:/Windows/Fonts/arialbd.ttf')
 font.pack()
 def part(obj,pos,rot=(0,0,0)):
  obj.parent=parent;obj.location=pos;obj.rotation_euler=rot
  return obj
 def shape(pos,dims,c,lit=False,rot=0,roundness=False):

  if roundness:
   verts=bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=.5)['verts']
  else:verts=bmesh.ops.create_cube(bm,size=1)['verts']
  M=Matrix.Translation(pos)@Matrix.Rotation(rot,4,'Y')@Matrix.Diagonal((*dims,1))
  bmesh.ops.transform(bm,matrix=M,verts=verts)
  material=mat(c,'glow' if lit else 'lit')
  if material not in slots:slots.append(material)
  idx=slots.index(material)
  for v in verts:
   for f in v.link_faces:f.material_index=idx
 def title(txt,y,z,w,c,x=0,angle=0):
  data=bpy.data.curves.new(txt,'FONT');data.body=txt;data.font=font
  data.align_x='CENTER';data.align_y='CENTER';data.extrude=.001
  data.materials.append(mat(c,'glow'))
  obj=part(link(bpy.data.objects.new(txt,data),'Arcade'),(x,y,z),(pi/2,0,angle))
  bpy.context.view_layer.update()
  data.size=min(.139,w/max(obj.dimensions.x,.001))
 def line(a,b,c,y=-.27):
  x,z=a;u,v=b
  shape(((x+u)/2,y,(z+v)/2),(math.hypot(u-x,v-z),.004,.006),c,True,-math.atan2(v-z,u-x))
 def controls(x,c):
  shape((x-.044,-.344,1.075),(.014,.014,.089),silver)
  shape((x-.044,-.344,1.124),(.046,)*3,c,False,0,True)
  for i in range(2):shape((x+.026+.039*i,-.36+i*.023,1.044),(.034,.034,.018),c,True,0,True)
 def display():
  shape((0,-.247,1.396),(.54,.03,.416),'#020415')
  if name=='Galaga':
   for j in range(4):
    for i in range(8):
     x=(i-3.5)*.057;z=1.54-.043*j
     for s in (-1,1):shape((x+s*.01,-.272,z),(.02,.004,.012),[red,gold,blue,mint][j],True,s*.52)
   line((-.02,1.24),(0,1.28),white);line((.02,1.24),(0,1.28),white)
  elif name=='Star Wars':
   for s in (-1,1):
    for d in (.04,.11,.23):line((s*d,1.21),(s*.018,1.43),mint)
    for j in range(4):line((s*.24,1.26+j*.036),(s*.018,1.43),blue)
   for x,z in [(-.1,1.48),(.08,1.52),(0,1.4)]:
    line((x-.03,z),(x+.03,z),red)
    for s in (-1,1):line((x+s*.03,z-.024),(x+s*.03,z+.024),red)
  elif name=='Excitebike':
   for i in range(4):line((-.25,1.23+i*.042),(.25,1.23+i*.042),gold)
   for i in range(7):
    x=-.24+.08*i
    line((x,1.43),(x+.04,1.5),mint);line((x+.04,1.5),(x+.08,1.43),mint)
   title('LAP   01',-.274,1.55,.18,white)
  elif name=="Dragon's Lair":
   for x in [-.155,0,.155]:
    h=.15 if x else .24
    shape((x,-.27,1.23+h/2),(.108,.004,h),blue,True)
    for s in (-1,1):line((x+s*.065,1.23+h),(x,1.32+h),gold,-.28)
    shape((x,-.278,1.27),(.019,.004,.05),gold,True)
  elif name=='Gauntlet II':
   for j in range(6):
    for i in range(9):
     if i in (0,8) or j in (0,5) or (j%2==0 and i%3):
      shape(((i-4)*.054,-.27,1.24+j*.057),(.051,.004,.053),'#7640ba',True)
   for i,c in enumerate([red,blue,gold,mint]):shape(((i-2)*.05,-.28,1.3),(.025,.005,.034),c,True)
  else:
   for i in range(38):
    a=i*2.4;r=.05+.0038*i
    shape((cos(a)*r,-.27,1.4+sin(a)*r),(.009,.004,.009),[red,gold,white][i%3],True)
   title('WARNING',-.28,1.4,.29,red)
# Coordinates on a 270 x 307 reference grid, TL TR BR BL, sampled directly from packed photos.
 def patch(photo,quad,xyz,power=.26):
  key='Cabinet photo '+photo+' '+str(power)
  m=bpy.data.materials.get(key)
  if not m:
   m=bpy.data.materials.new(key);m.use_nodes=True
   tree=m.node_tree;bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
   tx=tree.nodes.new('ShaderNodeTexImage');tx.location=(-520,120)
   tx.image=bpy.data.images.load(str(root/'photos'/(photo+'.jpg')),check_existing=True)
   for pin in ['Base Color','Emission Color']:tree.links.new(tx.outputs[0],bs.inputs[pin])
   bs.inputs['Emission Strength'].default_value=power
   bs.inputs['Roughness'].default_value=.42
  me=bpy.data.meshes.new(photo);me.from_pydata(xyz,[],[(3,2,1,0)])
  uv=me.uv_layers.new()
  for l in me.loops:
   u,v=quad[l.vertex_index];uv.data[l.index].uv=(u/270,1-v/307)
  me.materials.append(m);part(link(bpy.data.objects.new(name+' | '+photo,me),'Arcade'),(0,0,0))
 def rect(a,b,c,d):return [(a,b),(c,b),(c,d),(a,d)]
 def front(photo,q,y,z,w,h,p=.35):
  patch(photo,q,[(-w/2,y,z+h/2),(w/2,y,z+h/2),(w/2,y,z-h/2),(-w/2,y,z-h/2)],p)
 def side(photo,q,y,z,d,h,p=.27):
  for sign in [-1,1]:
   x=sign*(w/2+.011)
   patch(photo,q,[(x,y+sign*u,z+v) for u,v in [(-d/2,h/2),(d/2,h/2),(d/2,-h/2),(-d/2,-h/2)]],p)
 def finish():
  marquee,deck={
   'Sinistar':(('si5',[(38,18),(225,9),(224,58),(35,60)]),('si5',[(60,191),(227,209),(215,274),(31,248)])),
   'Galaga':(('ga3',[(114,14),(219,22),(218,54),(114,49)]),('ga1',rect(68,147,201,178))),
   "Dragon's Lair":(('dl5',rect(89,16,185,43)),('dl5',rect(82,139,188,173))),
   'Excitebike':(('bike5',rect(27,49,73,62)),('ex2',[(136,154),(179,177),(162,198),(125,170)])),
   'Gauntlet II':(('gt1',[(41,13),(146,17),(145,32),(42,28)]),('gt1',[(69,126),(189,116),(254,138),(118,155)])),
   'Star Wars':(('sw4',[(51,158),(214,166),(215,226),(42,215)]),('cock4',[(145,129),(183,134),(191,185),(141,162)]))
  }[name]
  if not cockpit:front(*marquee,.067 if multi else -.459,1.78,w-.059,.174,1.12 if name!='Excitebike' else 3.1)
  patch(*deck,[(-w/2,-.138,1.038),(w/2,-.138,1.038),(w/2,-.477,1.038),(-w/2,-.477,1.038)],.49)
  if not multi and not cockpit:
   front('dl5',rect(105,187,166,227),-.381,.612,.282,.345,.21)
  if name=='Galaga':
   front('ga1',rect(70,231,195,281),-.346,.258,.642,.354)
   side('ga3',rect(22,29,95,176),.051,1.224,.574,1.114)
   front('ga1',rect(68,161,203,177),-.481,.99,w,.087)
  if name=='Sinistar':
   side('si1',[(202,67),(255,89),(251,281),(135,281)],.04,.883,.75,1.31)
   front('si5',[(36,218),(218,247),(214,276),(33,247)],-.481,.99,w,.087)
   for s in [-1,1]:
    q=rect(66,85,91,187) if s<0 else rect(197,89,228,192)
    patch('si5',q,[(s*.307+dx,-.276,z) for dx,z in [(-.035,1.645),(.035,1.645),(.035,1.14),(-.035,1.14)]])
  if name=="Dragon's Lair":
   side('dl0',[(64,84),(105,100),(110,213),(66,194)],.04,1.065,.686,.927)
   front('dl5',rect(94,55,179,99),-.284,1.598,.54,.127,.65)
  if name=='Excitebike':
   side('ex2',[(209,35),(259,39),(246,150),(204,175)],.054,1.21,.584,.869)
  if multi:
   side('gt2',[(103,142),(174,171),(155,285),(45,235)],.04,.498,.764,.891)
   front('gt1',[(132,160),(245,146),(241,168),(133,184)],-.481,.99,w,.087)
   for s in [-1,1]:
    shape((s*.22,-.366,.61),(.318,.05,.478),dark)
    for dx in [-.053,.053]:shape((s*.22+dx,-.399,.758),(.048,.02,.034),red,True)
  if cockpit:
   front(*marquee,.444,1.22,.68,.272,.55)
   # Roof trusses and side skins leave the central entry open.
   for s in (-1,1):
    x=.412*s
    def cheek(q,yz):
     patch('cock9',q,[(x,y,z) for y,z in yz],.4)
    cheek([(4,81),(150,28),(146,130),(3,209)],[(.413,1.73),(-.15,1.886),(-.435,1.18),(.413,.64)])
    cheek([(3,209),(146,130),(161,227),(3,291)],[(.413,.64),(-.435,1.18),(-.436,.167),(.413,.035)])
    cheek([(149,28),(185,61),(156,165),(132,146)],[(-.15,1.886),(-.50,1.69),(-.405,.93),(-.35,1.03)])
    shape((s*.385,-1.486,.88),(.038,.294,1.58),edge)
    patch('cock4',[(112,137),(127,121),(150,236),(108,213)],[(x,-1.624,1.415),(x,-1.318,1.464),(x,-1.222,.221),(x,-1.624,.022)],.39)
    patch('cock4',[(129,217),(169,234),(171,267),(131,298)],[(x,-1.624,.377),(x,-.96,.194),(x,-.96,.034),(x,-1.624,.024)],.4)
    patch('cock4',[(146,39),(164,19),(181,26),(151,49)],[(x,-1.633,1.86),(x,-.557,1.86),(x,-.47,1.69),(x,-1.633,1.69)],.47)
 def table_art():
  shape((0,0,.09),(.79,1.13,.14),'#132b5a')
  shape((0,0,.42),(.596,.78,.64),'#112759')
  for s in [-1,1]:
   x=s*.451
   patch('ho4',[(129,132),(247,99),(247,110),(129,145)],[(x,y*s,z) for y,z in [(-.66,.924),(.66,.924),(.66,.765),(-.66,.765)]],.45)
   patch('ho4',[(156,145),(191,133),(183,220),(159,225)],[(s*.302,y*s,z) for y,z in [(-.16,.699),(.16,.699),(.16,.194),(-.16,.194)]])
   patch('ho4',[(112,168),(132,180),(126,214),(98,194)],[(u*s,-s*.394,z) for u,z in [(-.144,.578),(.144,.578),(.144,.283),(-.144,.283)]])
  patch('ho0',[(79,18),(221,42),(155,122),(14,76)],[(-.401,.64,.949),(.401,.64,.949),(.401,-.64,.949),(-.401,-.64,.949)],.47)
 def upright():
  nonlocal w,cockpit,multi
  cockpit=name=='Star Wars'; multi=name=='Gauntlet II'
  w=1.03 if multi else .74
  shape((0,.045,.51),(w,.77,1.02),dark)
  shape((0,.258,1.406),(w-.058,.321,.81),dark)
  if not multi:
   shape((0,-.067,1.78),(w-.05,.75,.202),dark)
   shape((0,-.446,1.78),(w-.053,.012,.18),'#08091b')
  finish()
  shape((0,-.302,.991),(w+.03,.35,.09),edge)
  shape((0,-.354,.62),(.27,.044,.32),'#080812')
  for s in ([-1,1] if cockpit else []):
   shape((s*.063,-.38,.69),(.052,.02,.042),red,True)
   shape((s*.063,-.396,.69),(.009,.01,.034),dark)
   shape((s*.063,-.38,.54),(.054,.014,.061),edge)
  first=len(bm.verts)
  if not any((root.parent/'images'/'screens'/(name+ext)).exists() for ext in ('.png','.jpg','.jpeg')):
   display()
   angle={'Excitebike':-.2,"Dragon's Lair":-.29,'Galaga':-.21,'Sinistar':-.178,'Gauntlet II':-.795,'Star Wars':-.125}[name]
   pivot=Vector((0,-.247,1.396))
   center=Vector((0,-.241 if not multi else -.142,1.364))
   matrix=Matrix.Translation(center)@Matrix.Rotation(angle,4,'X')@Matrix.Diagonal((.773 if name in ('Galaga','Sinistar') else 1.09 if multi else .91,1,1.165 if name in ('Galaga','Sinistar') else 1,1))@Matrix.Translation(-pivot)
   bmesh.ops.transform(bm,matrix=matrix,verts=list(bm.verts)[first:])
   for child in parent.children:
    if child.type=='FONT':child.matrix_basis=matrix@child.matrix_basis
  if cockpit:
   shape((0,-.93,.093),(.8,1.42,.184),dark)
   shape((0,-1.33,.414),(.64,.51,.19),edge)
   shape((0,-1.56,.913),(.76,.16,1.45),dark)
   shape((0,-1.456,1),(.56,.09,.93),edge)
   shape((0,-.98,1.79),(.79,1.34,.174),dark)
   for s in (-1,1):
    shape((s*.366,-1.419,.961),(.048,.42,1.547),edge)
    shape((s*.376,-.998,1.76),(.05,1.31,.029),blue,True)
    shape((s*.116,-.486,1.14),(.04,.061,.16),dark)
    shape((s*.116,-.486,1.226),(.03,.049,.022),red,True)
   shape((0,-.48,1.14),(.237,.061,.055),silver)
   for s in (-1,1):
    shape((s*.405,-.998,1.723),(.015,1.29,.008),blue,True)
  elif multi:
   for i,c in enumerate([red,blue,gold,mint]):controls((i-1.5)*.245,c)
  else:controls(0,accent)
 w=cockpit=multi=None
 for name,x,y,a,accent in [('Excitebike',24.25,22.13,-pi/2,red),("Dragon's Lair",24.25,21.25,-pi/2,gold),('Galaga',1.5,15.5,0,mint),('Sinistar',.58,17.5,pi/2,red),('Gauntlet II',3.5,15.5,0,gold),('Star Wars',.75,19.5,pi/2,gold)]:
  parent=link(bpy.data.objects.new(name,None),'Arcade');parent.location=(x,-y,0);parent.rotation_euler.z=a
  parent.empty_display_size=.1
  bm=bmesh.new();slots=[]
  upright()
  mesh=bpy.data.meshes.new(name)
  for material in slots:mesh.materials.append(material)
  bm.to_mesh(mesh);bm.free();mesh.update()
  obj=part(link(bpy.data.objects.new(name+' body',mesh),'Arcade'),(0,0,0))
  mod=obj.modifiers.new('Edge softness',enum(bpy.types.Modifier,'type','bevel'));mod.width=.003;mod.segments=2
build_arcade()
