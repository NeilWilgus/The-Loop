# The printed faces use the original local files. Each fold has its own UV corners.
def memorabilia():
 stock='#fff2d8'
 materials={}
 def printface(name,file,verts,origin,angle,uv=((0,0),(1,0),(1,1),(0,1))):
  if file not in materials:
   m=bpy.data.materials.new('Print '+file);m.use_nodes=True
   tex=m.node_tree.nodes.new('ShaderNodeTexImage')
   tex.image=bpy.data.images.load(str(root.parent/'images'/file),check_existing=True)
   bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   bs.inputs['Roughness'].default_value=.74
   m.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
   materials[file]=m
  me=bpy.data.meshes.new(name);me.from_pydata(verts,[],[(0,1,2,3)])
  me.materials.append(materials[file])
  layer=me.uv_layers.new()
  for i,coord in enumerate(uv):layer.data[i].uv=coord
  me.update()
  o=link(bpy.data.objects.new(name,me),'Lobby');o.location=origin;o.rotation_euler.z=angle
 board=(24.91,-11.79,0)
 p=Prop()
 for j,(file,u,h,w,ratio,roll) in enumerate([
  ('Flyer1.jpg',.761,1.701,.32,604/466,-.048),
  ('Flyer2.jpg',1.156,1.704,.34,604/466,.026),
  ('Flyer3.jpg',1.554,1.698,.32,604/466,-.032),
  ('PICTURE2.jpg',.762,1.223,.346,1240/1655,.043),
  ('Picture3.jpg',1.148,1.212,.345,1240/1655,-.037),
  ('Picture4.jpg',1.933,1.69,.286,1240/929,.063),
  ('Picture5.png',1.534,1.212,.344,395/605,.052),
  ('Picture6.png',1.922,1.232,.346,386/591,-.054)]):
  ht=w*ratio
  def pt(x,z,d):return (u+x*cos(roll)+z*sin(roll),-d,h-x*sin(roll)+z*cos(roll))
  p.box(u,-.065,h,w+.014, .003,ht+.014,stock,(0,roll,0))
  printface('Pinned '+file,file,[pt(i*w/2,k*ht/2,.067) for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]],board,-pi/2)
  for px in ([-w*.4,w*.4] if j in (1,3) else [0]):
   cap=[cherry,'#14365f',cream][j%3]
   def pin(d):return pt(px,ht/2-.009,d)
   p.rod(pin(.067),pin(.072),.009,cap,14)
   p.rod(pin(.072),pin(.082),.0045,cap,14,1.6)
   p.rod(pin(.082),pin(.085),.008,cap,14)
 p.mesh('Pushpins and paper borders','Lobby',board,-pi/2,.0004)
 # Counter local +X is the customer's right, +Y points toward the skate rack.
 base=(22.12,-10,.9816)
 p=Prop()
 def uvpanel(i):
  bottoms=[(0,613),(259,613),(517,613),(804,613)]
  tops=[(35,1),(287,42),(516,62),(755,1)]
  return [(u/820,1-v/615) for u,v in [bottoms[i],bottoms[i+1],tops[i+1],tops[i]]]
 # Folded brochures in a clear acrylic pocket with polished edges.
 u=.252
 p.box(u,.118,.007,.143,.105,.014,wood)
 p.box(u,.155,.113,.127,.004,.206,'glass')
 for side in (-1,1):
  p.box(u+side*.062,.119,.062,.004,.074,.10,'glass')
  p.box(u+side*.062,.082,.064,.002,.003,.105,'#b7cecf')
 p.box(u,.081,.057,.127,.004,.092,'glass')
 p.box(u,.081,.104,.13,.004,.0025,'#bed4dc')
 for j in range(13):
  x=u+.0012*sin(j*3);y=.091+j*.0047;z=.015+j*.0019
  p.box(x,y,z+.11,.107,.004,.22,stock)
  if j==0:
   printface('Private party brochures','BrochureInside.jpg',[(x+i*.051,y-.0023,z+.003+k*.214) for i,k in [(-1,0),(1,0),(1,1),(-1,1)]],base,pi/2,uvpanel(2))
 # Slightly raised creases in the open copy.
 def fold(i,t):
  return (-.181+i*.106+.009*t,-.134+.223*t-.004*i,[.002,.012,.003,.009][i])
 for j in range(3):
  vertices=[fold(j,0),fold(j+1,0),fold(j+1,1),fold(j,1)]
  printface('Open schedule '+str(j+1),'BrochureInside.jpg',vertices,base,pi/2,uvpanel(j))
  for t in (0,1):p.rod(fold(j,t),fold(j+1,t),.0007,stock,6)
 for i in (0,3):p.rod(fold(i,0),fold(i,1),.0007,stock,6)
 # A squared stack of yellow passes with a few loose edges.
 for j in range(26):
  x=.256+.0016*sin(j*4);y=-.071+.001*cos(j);a=.033*sin(j*5)-.05
  if j==25:a=-.115
  p.box(x,y,.00068+.00132*j,.158,.08065,.00132,['#ffe993','#d9b958','#ffed9b'][j%3],(0,0,a))
 def ticket(i,k):return (x+i*.079*cos(a)-k*.04032*sin(a),y+i*.079*sin(a)+k*.04032*cos(a),.0346)
 printface('Free pass stack','FreePass.png',[ticket(i,k) for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]],base,pi/2)
 p.mesh('Acrylic dispenser and free passes','Lobby',base,pi/2,.00018)
 for name,pos,target in [('Notice board',(23.64,-13.132,1.56),(24.84,-13.132,1.46)),('Free passes',(22.79,-9.93,1.53),(22.12,-9.93,1.039))]:
  ca=bpy.data.cameras.new(name);ca.lens=24 if name=='Notice board' else 37
  o=link(bpy.data.objects.new(name,ca),'Cameras');o.location=pos;aim(o,target)
memorabilia()

