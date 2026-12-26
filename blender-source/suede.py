# Replace only rental stock, leaving the display cases untouched.
def suede_rentals():
 p=Prop()
 def hoop(z,x,rx,ry):
  return [(x+rx*cos(i*pi/16),ry*sin(i*pi/16)*(1+.12*cos(i*pi/16)),z) for i in range(32)]
 outline=[(.082,0,.142,.051),(.095,0,.145,.053),(.11,-.006,.139,.052),(.125,-.023,.121,.05),(.14,-.043,.099,.049),(.161,-.061,.08,.048),(.184,-.071,.067,.046),(.21,-.078,.06,.045),(.238,-.079,.061,.046),(.262,-.079,.063,.048)]
 rings=[hoop(*v) for v in outline]
 # Coordinates inside the suede, from heel to toe on the foreground skate.
 # Keep the photographic lace holes out of the suede UV islands.
 sample=[(100,557,423,646),(100,539,409,617),(100,501,355,565),(111,463,289,504),(135,427,272,462),(159,385,252,412),(146,335,242,348),(120,269,228,279),(101,209,214,209),(105,156,207,141)]
 patch={}
 for j in range(len(rings)):
  p.v.extend(rings[j])
  if not j:continue
  for i in range(32):
   k=(i+1)%32
   indices=[(j-1)*32+i,(j-1)*32+k,j*32+k,j*32+i]
   patch[len(p.f)]=[]
   for idx in indices:
    row,col=divmod(idx,32);a,b,c,d=sample[row];f=.5+.5*cos(col*pi/16)
    patch[len(p.f)].append(((a+(c-a)*f)/1041,1-(b+(d-b)*f)/1047))
   if j<=3 and (i<5 or i>=27):
    patch[len(p.f)]=[((596+86*(1-abs((idx%32+16)%32-16)/5))/1041,(1-(690-16*(idx//32))/1047)) for idx in indices]
   p.face(indices,'#c7a576',True)
 p.loft([hoop(.071,0,.144,.053),hoop(.077,0,.145,.0535),hoop(.083,0,.144,.053)],'#4c3227')
 p.loft([hoop(.08,0,.145,.0535),hoop(.082,0,.145,.0535)],'#af8661')
 p.loft([hoop(.053,-.097,.047,.044),hoop(.072,-.096,.049,.045)],'#412b23')
 for a,b,c in [(rings[-1],hoop(.264,-.079,.057,.042),'#af946b'),(hoop(.264,-.079,.057,.042),hoop(.213,-.079,.052,.038),'#39291d')]:
  base=len(p.v);p.v.extend(a+b)
  for i in range(32):
   j=(i+1)%32;p.face([base+i,base+j,base+j+32,base+i+32],c,True)
 p.loft([hoop(.211,-.079,.053,.04),hoop(.214,-.079,.053,.04)],'#201713')
 for side in [-1,1]:
  for i in range(9):
   a=rings[i][16+side];b=rings[i+1][16+side]
   p.rod(a,b,.0013,'#8b6d4c',6)
   for j in range(4):p.rod(Vector(a).lerp(Vector(b),j/4),Vector(a).lerp(Vector(b),(j+.55)/4),.00145,'#ead5aa',5)
 thread_boot(p,rings[2:],'#99958c',11,True)
 p.box(.012,0,.052,.229,.036,.009,'#87817b')
 p.box(.055,0,.064,.148,.033,.016,'#746e66')
 for x in (-.091,.089):
  p.rod((x,0,.029),(x,0,.053),.014,'#7b766c',10,1.4)
  p.rod((x,-.059,.029),(x,.059,.029),.0055,steel,10)
  for side in (-1,1):
   def wheel(y,r):
    return [(x+r*cos(i*pi/12),side*y,.029+r*sin(i*pi/12)) for i in range(24)]
   # Rounded, scuffed urethane shoulders, recessed bearing and lock nut.
   profile=[(.023,.026),(.026,.029),(.051,.029),(.055,.028),(.058,.025),(.058,.014),(.055,.011),(.049,.01)]
   for j,((y0,r0),(y1,r1)) in enumerate(zip(profile,profile[1:])):
    start=len(p.v)
    p.v.extend(wheel(y0,r0)+wheel(y1,r1))
    for k in range(24):
     ids=[k,k+24,(k+1)%24+24,(k+1)%24]
     if side<0:ids.reverse()
     # Use the orange perimeter of the wheel, avoiding the axle and carpet.
     patch[len(p.f)]=[]
     for idx in ids:
      angle=idx*pi/12
      if j<3:
       u=468+33*sin(angle)
       v=853+4*cos(angle)+(j+int(idx>=24))*4.2
      else:
       radius=65-5*(j-3+int(idx>=24))
       u=464+radius*cos(angle);v=921+radius*sin(angle)
      patch[len(p.f)].append((u/1041,1-v/1047))
     p.face([start+i for i in ids],'#d87839',True)
   p.rod((x,side*.046,.029),(x,side*.052,.029),.0105,'#463835',16)
   p.rod((x,side*.052,.029),(x,side*.054,.029),.0084,steel,14)
   p.rod((x,side*.054,.029),(x,side*.059,.029),.0064,chrome,6)
   p.rod((x,side*.059,.029),(x,side*.06,.029),.0037,'#726660',10)
 p.rod((.109,0,.052),(.129,0,.026),.012,'#806956',12,1.24)
 p.rod((.129,0,.026),(.137,0,.015),.019,'#c36c41',18,1.16)
 old=bpy.data.objects['Rental high top'].data
 old.name='Showcase quad mesh'
 group=bpy.data.collections['Rentals']
 stock=[o for o in group.objects if o.data==old]
 assert len(stock)==64
 tmp=p.mesh('Rental high top','Rentals',(0,0,0),0,0)
 me=tmp.data
 m=bpy.data.materials.new('Worn tan suede and orange urethane');m.use_nodes=True
 nodes=m.node_tree.nodes;links=m.node_tree.links
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/'Rental suede reference.png'))
 bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 links.new(tex.outputs[0],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.83
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=238
 relief=nodes.new('ShaderNodeBump');relief.inputs['Distance'].default_value=.00036;relief.inputs['Strength'].default_value=.4
 links.new(noise.outputs[0],relief.inputs['Height']);links.new(relief.outputs[0],bs.inputs['Normal'])
 slot=len(me.materials);me.materials.append(m);uv=me.uv_layers.new()
 for idx,coords in patch.items():
  face=me.polygons[idx];face.material_index=slot
  for li,co in zip(face.loop_indices,coords):uv.data[li].uv=co
 me.update()
 for obj in stock:obj.data=me
 bpy.data.objects.remove(tmp,do_unlink=True)
suede_rentals()
