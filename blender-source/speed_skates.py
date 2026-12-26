# Three low-cut racing boots. Coordinates in metres, toes along local X.
def racing_pair(model):
 blue=['#17457d','#a7d6e0','#a7d6e0'][model]
 thread=['#6996bb','#658f94','#658f94'][model]
 tongue=['#efead8','#96c5d2','#96c5d2'][model]
 cord=['#12824c','#5d2589','#161521'][model]
 sole=['#7d3c24','#271c1a','#362924'][model]
 tire=['#ff501c','#8236b2','#3e3644'][model]
 plate=['#eee7c2','#bbbcaf','#7d8288'][model]
 rim=['#cbd3da','#bcbec1','#929499'][model]
 label=['Tricolor 395','Ice blue strap','Steel blue racing'][model]
 rad=[.031,.032,.032][model]
 top=[.185,.193,.191][model]
 for hand in (-1,1):
  p=Prop();B=p.box;R=p.rod
  def line(seq,r,c,n=5):
   for a,b in zip(seq,seq[1:]):R(a,b,r,c,n)
  def strip(rows,c,smooth=True):
   start=len(p.v);w=len(rows[0])
   for j,row in enumerate(rows):
    p.v.extend(row)
    if j:
     for i in range(w-1):
      a=start+(j-1)*w+i
      p.face((a,a+w,a+w+1,a+1),c,smooth)
  # Curved heel, arched midsole, broad ball and almond toe.
  def ring(z,rear,front,wide,extra=0):
   pts=[]
   for i in range(40):
    a=i*pi/20;t=cos(a);s=sin(a)
    x=(front+rear)/2+(front-rear)/2*t
    y=wide*s*(1+.13*t+.22*t*t)*(1+.11*sin((x+.01)*24))
    y+=hand*.005*max(0,x/.14)**2
    pts.append((x,y,z+extra*max(0,t)**4))
   return pts
  p.loft([ring(.067,-.136,.143,.046,.006),ring(.071,-.14,.146,.049,.006),ring(.078,-.14,.146,.049,.006)],sole)
  p.loft([ring(.077,-.14,.146,.0495,.006),ring(.079,-.14,.146,.0495,.006)],'#c5804b' if not model else '#544137')
  p.loft([ring(.061,-.136,-.05,.039),ring(.067,-.138,-.048,.04)],sole)
  # Each shoe has a hollow lined ankle opening with a rolled edge.
  profile=[(.078,-.139,.145,.048,.006),(.089,-.142,.144,.05,.004),(.101,-.142,.139,.051,.002),
    (.111,-.141,.124,.051,0),(.119,-.14,.093,.05,0),(.128,-.138,.045+.003*model,.049,0),
    (.143,-.136,.012,.047,0),(.157,-.134,-.013,.046,0),(top-.013,-.132,-.027,.045,0),(top,-.133,-.032,.046,0)]
  rings=[ring(*v) for v in profile]
  leatherStart=len(p.f)
  for side in (-1,1):
   rows=[[row[(side*i)%40] for i in range(21)] for row in rings]
   if side==1:rows=[r[::-1] for r in rows]
   strip(rows,'#a62d30' if not model and side!=hand else blue)
  leatherEnd=len(p.f)
  outer=rings[-1]
  inner=ring(top-.001,-.124,-.04,.037)
  for a,b,c in [(outer,inner,blue),(inner,ring(.127,-.115,-.051,.03),'#231d24')]:
   strip([a+[a[0]],b+[b[0]]],c)
  p.loft([ring(.124,-.12,-.05,.033),ring(.128,-.12,-.05,.033)],'#15131b')
  line(outer[3:38],.0016,thread)
  thread_boot(p,rings[2:],cord,11)
  for side in (-1,1):
   # Double-stitched heel panels.
   for j in (6,8):
    line([rings[j][(side*i)%40] for i in range(6,21)],.00085,thread)
   line([rings[j][(side*i)%40] for j,i in [(0,11),(1,11),(2,12),(3,12),(4,13),(5,14),(6,15),(7,16)]],.001,thread)
  if model:
   # Broad stitched instep strap and a steel D-ring on the outside.
   sx=-.047 if model==1 else -.055
   def strap(t,k):
    return (sx+.041*cos(t)+k*.014,.052*sin(t),.112+(top-.121)*cos(t)+.002)
   rows=[[strap(t*pi/24,k) for k in (-1,0,1)] for t in range(-12,13)]
   strip(rows,blue)
   for k in (-1,1):line([strap(t*pi/24,k) for t in range(-12,13)],.00135,thread)
   line([(sx+.016*cos(j*pi/12),hand*.049,.112-.009*sin(j*pi/12)) for j in range(13)],.002,steel)
   for side in (-1,1):
    for k in (-.78,.78):
     for j in range(10):
      t=side*j*pi/20
      line([strap(t,k),strap(t+side*.086,k)],.00056,'#d1e4e5')
  # Open web plate, pivot cups, kingpins and truck hangers.
  B(0,0,.063,.258,.044,.009,plate)
  B(0,0,.046,.189,.019,.005,plate)
  for x0 in ([-.085,.085] if not model else [-.084,-.027,.027,.084]):
   B(x0,0,.054,.012,.019,.016,plate)
  for x0 in (-.099,.094):
   R((x0,-.052,rad),(x0,.052,rad),.005,steel,12)
   R((x0,0,.031),(x0,0,.063),.013,plate,12,1.34)
   q=x0*.73
   R((q,0,.038),(q,0,.058),.011,'#c64125' if model else '#dfcc9e',12)
   R((q,0,.039),(x0,0,.032),.008,chrome,10)
   for side in (-1,1):
    def disk(y,d,r,c,n=24,taper=1):
     R((x0,side*y,rad),(x0,side*(y+d),rad),r,c,n,taper)
    # 49 mm tread, machined lip and a 15 mm deep bowl around the axle.
    silver,metal,cut='#d5d9dc','#a8afb6','#727980'
    def lathe(profile,c):
     rows=[[(x0+r*.001*cos(j*pi/20),side*d*.001,rad+r*.001*sin(j*pi/20)) for j in range(41)] for d,r in profile]
     strip(rows if side==1 else rows[::-1],c)
    r=rad*1000
    edge=[21,22,24][model]
    lathe([(19,16),(19,r-3),(19.6,r-1.4),(21,r-.35),(23,r),(64.8,r),(66.7,r-.5),(67.7,r-1.6),(68,r-3),(68,edge+.5),(67.5,edge),(19,16)],tire)
    lathe([(67.5,edge),(68,edge-.6),(68,edge-1.6),(67.4,edge-2.2)],silver)
    lathe([(67.4,edge-2.2),(65,edge-2.6),(57,edge-3.7),(54,edge-5),(53,edge-6)],metal)
    lathe([(53,edge-6),(53,10.6),(54,10.2)],silver)
    lathe([(54,10.2),(54,9),(53.5,8.6)],cut)
    lathe([(53.5,8.6),(54.1,8.2),(54.1,7.5),(53.8,7.1)],silver)
    disk(.019,.0348,.0072,'#242525')
    disk(.0538,.001,.0065,metal,20)
    disk(.0548,.0037,.0059,silver,6)
    disk(.0585,.0006,.0038,cut,18)
    disk(.0591,.0003,.0029,metal,16)
    if model==2:
     for j in range(6):
      t=j*pi/3
      line([(x0+.0144*cos(t+f),side*.0531,rad+.0144*sin(t+f)) for f in (-.15,0,.15)],.0019,ink,8)
    elif model==1:
     for j in range(6):
      t=j*pi/3
      R((x0+.0136*cos(t),side*.053,rad+.0136*sin(t)),(x0+.0136*cos(t),side*.0534,rad+.0136*sin(t)),.00135,cut,8)
  if model==1:R((.117,0,.062),(.13,0,.047),.009,'#dcc78e',14,1.25)
  angle=(1.23 if hand==-1 else .39)+[0,.09,-.05][model]
  center=8.48+(.62*(1-model))
  o=p.mesh(label+(' R' if hand==-1 else ' L'),'Rentals',(22.01-hand*.119,-center+hand*.085,.9817),angle,0)
  o['Reference']=['SPEEDSKATE1.jpg','SpeedSkate2.jpg','SpeedSkate3.JPG'][model]
  o['Lacing']='Open weave over original leather'
  o['Wheel width mm']=49
  o['Hub recess mm']=15
  photo_finish(o,min(model,1),hand,profile,leatherStart,leatherEnd)
  for m in o.data.materials:
   if m.name.startswith((silver,metal,cut)):
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Metallic'].default_value=.84
    bs.inputs['Roughness'].default_value=.24 if m.name.startswith(silver) else .33
   if m.name.startswith((blue,tire)):
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Roughness'].default_value=.32
def photo_finish(o,model,hand,profile,first,end):
 # Digitised pairs of points along welt and collar/vamp on each reference.
 # All samples stay in original image coordinates, including the sideways skate.
 curves=[
 [(-142,262,179,280,85),(-110,291,178,299,77),(-70,331,181,333,68),(-34,370,186,368,67),(-12,395,190,383,102),(12,423,191,417,123),(47,462,193,455,142),(93,508,191,504,157),(125,541,189,534,165),(145,559,184,555,175)],
 [(-142,515,164,641,79),(-101,561,213,710,83),(-65,607,262,739,146),(-32,652,311,754,205),(-12,677,337,768,251),(12,708,374,783,303),(48,752,421,813,363),(93,802,476,847,443),(124,838,516,863,491),(145,854,534,865,520)],
 ][model]
 # Both Labeda variants share the same leather and reference exposure.
 filename='SpeedSkate2.jpg' if model else 'SPEEDSKATE1.jpg'
 m=bpy.data.materials.get(filename)
 if not m:
  m=bpy.data.materials.new(filename);m.use_nodes=True
  nodes=m.node_tree.nodes;links=m.node_tree.links
  photo=nodes.new('ShaderNodeTexImage');photo.image=bpy.data.images.load(str(root.parent/'images'/filename),check_existing=True)
  bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
  links.new(photo.outputs['Color'],bs.inputs['Base Color'])
  bs.inputs['Roughness'].default_value=.39
  noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=183;noise.inputs['Detail'].default_value=2
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.21;bump.inputs['Distance'].default_value=.00015
  links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
 im=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE')
 w,h=im.size
 me=o.data;slot=len(me.materials);me.materials.append(m)
 uv=me.uv_layers.new()
 def boot(x,z):
  high=profile[-1][0]
  for lo,hi in zip(profile,profile[1:]):
   if hi[2]<=x<=lo[2]:
    high=lo[0]+(hi[0]-lo[0])*(lo[2]-x)/(lo[2]-hi[2]);break
  t=max(0,min(1,(z-.078)/max(.012,high-.078)))
  for l,r in zip(curves,curves[1:]):
   if x*1000<=r[0]:break
  f=max(0,min(1,(x*1000-l[0])/(r[0]-l[0])))
  x0,y0,x1,y1=[a+f*(b-a) for a,b in zip(l[1:],r[1:])]
  return x0+t*(x1-x0),y0+t*(y1-y0)
 for idx in range(first,end):
  face=me.polygons[idx]
  # Use the panel topology rather than a vertex sign at the toe seam.
  back=idx>=first+(end-first)//2
  if not model and back!=(hand>0):continue
  face.material_index=slot
  for li in face.loop_indices:
   x,y,z=me.vertices[me.loops[li].vertex_index].co
   if model and back and face.center.x<.101:
    # The other side is unlettered. Keep it clear of the strap and eyelets.
    px=130+(x+.142)*301
    py=462-(z-.078)*1440
   else:px,py=boot(x,z)
   uv.data[li].uv=(px/w,1-py/h)
 me.update()
for model in range(3):racing_pair(model)
for i,title in enumerate(['Tricolor pair','Ice blue pair','Steel blue pair']):
 z=9.1-.62*i
 ca=bpy.data.cameras.new(title);ca.lens=39
 o=link(bpy.data.objects.new(title,ca),'Cameras');o.location=(22.74,-z-.095,1.282);aim(o,(22.02,-z,1.066))

# Soft counter light and low fill for the polished wheel wells.
for name,pos,watts,width,height in [('Racing counter light',(22.66,-8.44,1.91),46,2.05,.55),('Wheel fill',(22.91,-8.82,1.17),17,1.82,.36)]:
 fixture=lamp(name,'area',pos,'#e3efff',watts,width,(22.04,-8.48,1.07))
 fixture.data.shape='RECTANGLE';fixture.data.size_y=height
