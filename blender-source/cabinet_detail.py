def cabinets():
 # Side profiles in depth and height relative to the coin door.
 for index,name in enumerate(['Excitebike',"Dragon's Lair",'Galaga','Sinistar','Gauntlet II','Star Wars']):
  multi=index==4;pod=index==5
  w=1.03 if multi else .74
  p=Prop();B=p.box;R=p.rod
  edge=['#67c6d7','#1c202b','#141217','#17141c','#19264b','#222b3b'][index]
  trim=['#eee3c8','#989aa5','#19181c','#272635','#458ac6','#6278aa'][index]
  contours=[
   [(-.335,0),(-.335,.79),(-.454,.938),(-.484,1.036),(-.337,1.155),(-.198,1.55),(-.433,1.674),(-.433,1.887)],
   [(-.334,0),(-.334,.81),(-.458,.941),(-.486,1.044),(-.437,1.14),(-.369,1.559),(-.464,1.665),(-.464,1.89)],
   [(-.334,0),(-.334,.84),(-.467,.948),(-.491,1.046),(-.398,1.163),(-.337,1.262),(-.311,1.374),(-.31,1.608),(-.448,1.678),(-.448,1.894)],
   [(-.334,0),(-.334,.896),(-.475,.942),(-.497,1.05),(-.359,1.112),(-.238,1.489),(-.266,1.569),(-.46,1.676),(-.46,1.888)],
   [(-.351,0),(-.351,.795),(-.486,.93),(-.486,1.033),(-.39,1.127),(.085,1.593),(.085,1.872)],
   [(-.389,0),(-.389,.69),(-.52,1.028),(-.522,1.24),(-.416,1.52),(-.533,1.68),(-.487,1.838),(-.211,1.893)]
  ]
  profile=contours[index]+[(.341,1.89),(.435,1.805),(.435,.034),(.389,0)]
  for s in [-1,1]:
   p.loft([[(x,y,z) for y,z in reversed(profile)] for x in (s*(w*.5-.016)-.013,s*(w*.5-.016)+.013)],edge,False)
   for (y,z),(yy,zz) in zip(profile,profile[1:]):
    R((s*(w*.5-.014),y,z),(s*(w*.5-.014),yy,zz),.013,trim,8)
  B(0,.018,.042,w-.012,.767,.084,ink)
  B(0,-.345,.084,w-.069,.02,.037,charcoal)
  if not multi:
   B(0,-.368,.708,.327,.047,.046,ink)
   for x in [-.147,.147]:
    for z in [.45,.739]:R((x,-.365,z),(x,-.389,z),.006,chrome,8)
   B(0,-.309,1.642,w-.066,.213,.04,ink)
   for i in range(22):B((i-10.5)*.016,-.417,1.645,.009,.008,.019,steel)
  else:
   B(0,.268,1.788,w-.042,.318,.187,ink)
   B(0,.083,1.74,w-.055,.02,.29,charcoal)
  ang=[-.2,-.29,-.21,-.178,-.795,-.125][index]
  center=Vector((0,-.241 if not multi else -.142,1.364))
  M=Matrix.Rotation(ang,3,'X')
  def screenpart(x,y,z,sx,sy,sz,c):
   B(*(center+M@Vector((x,y,z))),sx,sy,sz,c,(ang,0,0))
  sw=.426 if index in (2,3) else .588 if multi else .497
  sh=.485 if index in (2,3) else .399 if not multi else .438
  frame=.652 if not multi else .902
  screenpart(0,.054,0,frame,.102,.544,ink)
  for s in [-1,1]:
   screenpart(s*(sw+frame)*.25,-.008,0,(frame-sw)/2,.048,.544,charcoal)
   screenpart(0,-.011,s*(sh+.556)*.25,sw,.044,(.556-sh)/2,charcoal)
   screenpart(s*(sw*.5+.005),-.036,0,.012,.012,sh+.013,ink)
   screenpart(0,-.036,s*(sh*.5+.005),sw,.012,.012,ink)
  if pod:
   for s in [-1,1]:
    for j in range(4):B(s*.25,-1.26,.527,.045,.439,.042,ink)
    R((s*.352,-1.55,1.43),(s*.352,-1.24,1.724),.034,steel)
    R((s*.352,-.54,1.714),(s*.352,-.434,1.414),.034,steel)
    B(s*.305,-1.322,.648,.09,.432,.405,edge)
    for j in range(4):B(s*(.082+j*.045),-.43,1.076,.034,.044,.018,[amber,cherry,steel,green][j])
   for j in range(8):
    B(0,-1.38,.596+.08*j,.51,.118,.076,charcoal)
    B(0,-1.457+.053*j,.527,.514,.053,.086,charcoal)
   B(0,-1.455,1.368,.378,.148,.182,ink)
   B(0,-.908,.189,.742,1.405,.018,charcoal)
   for i in range(16):B(0,-.51-i*.032,.203,.614,.015,.011,steel)
  elif not multi:
   for x in [-.272,.272]:
    for y in [-.427,-.206]:R((x,y,1.037),(x,y,1.042),.006,chrome,8)
   for x in [-.19,.19]:
    R((x,-.235,1.035),(x,-.235,1.052),.023,ink,16)
    R((x,-.235,1.052),(x,-.235,1.062),.018,cream,16)
  o=p.mesh(name+' trim','Arcade',(0,0,0),0,.002)
  o.parent=bpy.data.objects[name]
  # Place user-supplied image panels at the curved CRT face.
  file=next((path for path in (root.parent/'images'/'screens').glob(name+'.*') if path.suffix.lower() in ['.png','.jpg','.jpeg']),None)
  if file:
   m=bpy.data.materials.new('Screen | '+name);m.use_nodes=True;tree=m.node_tree
   tx=tree.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(file))
   bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
   tree.links.new(tx.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=2.1
   bs.inputs['Base Color'].default_value=(0,0,0,1)
   me=bpy.data.meshes.new(name+' screen')
   me.from_pydata([center+M@Vector(((u-.5)*sw,-.024,(v-.5)*sh)) for u,v in [(0,0),(1,0),(1,1),(0,1)]],[],[(0,1,2,3)])
   me.materials.append(m);me.uv_layers.new().data.foreach_set('uv',[0,0,1,0,1,1,0,1])
   link(bpy.data.objects.new(name+' CRT',me),'Arcade').parent=o.parent
cabinets()
