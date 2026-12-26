# Wall station centered below the enamel plate, in wall-local coordinates.
def slush_station():
 a=-math.atan2(4.75,5.75)
 def loc(x,y,z):return (12.78+(2.16+x)*cos(a)-(y-.47)*sin(a),-(5+3.53*4.75/5.75)+(2.16+x)*sin(a)+(y-.47)*cos(a),z)
 p=Prop();B=p.box;R=p.rod
 milk='#f9f3d9';pump='#fffdf2';black='#191819'
 # Stainless worktop, recessed toe kick, two doors.
 B(0,0,.058,.793,.59,.116,black)
 B(0,0,.479,.856,.68,.77,steel)
 for s in (-1,1):
  B(s*.211,-.346,.483,.414,.018,.734,'#a8afb6')
  B(s*.065,-.369,.72,.021,.034,.154,chrome)
 B(0,0,.878,.886,.738,.043,chrome)
 B(0,0,.912,.476,.504,.027,black)
 # Rounded ivory body and drain ledge
 def shell(w,d,z):
  return [(u*(w-.027)+.027*cos(t),v*(d-.027)+.027*sin(t),z) for i,(u,v) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for t in [(i+j/5)*pi/2 for j in range(6)]]
 p.loft([shell(w,d,z) for w,d,z in [(.227,.224,.925),(.242,.237,.94),(.242,.237,1.276),(.231,.23,1.30),(.221,.208,1.317)]],milk)
 B(0,-.292,.956,.476,.136,.067,milk)
 B(0,-.294,.991,.411,.116,.007,steel)
 for i in range(18):B((i-8.5)*.021,-.295,.996,.01,.102,.005,ink)
 for side in (-1,1):
  for i in range(10):B(side*.243,.044,1.03+i*.017,.003,.256,.006,charcoal)
 # Valve and black pull handle
 R((.014,-.229,1.245),(.014,-.308,1.245),.026,chrome,24)
 R((.014,-.292,1.248),(.014,-.292,1.188),.017,black,16)
 R((.014,-.306,1.245),(.087,-.31,1.25),.012,steel)
 R((.084,-.293,1.25),(.084,-.333,1.25),.033,black,24)
 B(0,.069,1.46,.446,.27,.35,milk)
 B(0,-.163,1.351,.493,.185,.109,chrome)
 B(0,-.259,1.351,.418,.008,.099,black)
 # Project details from the supplied photograph onto the flat and curved surfaces.
 atlas={}
 def decal(point,quad,n=12):
  tl,tr,br,bl=[Vector(q) for q in quad]
  start=len(p.v);uv=[]
  for j in range(5):
   v=j/4
   for i in range(n+1):
    u=i/n;k=len(p.v)
    p.v.append(point(u,v))
    uv.append(tl.lerp(tr,u).lerp(bl.lerp(br,u),v))
    if i and j:
     ids=[k-n-2,k-1,k,k-n-1]
     atlas[len(p.f)]=[uv[q-start] for q in ids];p.face(ids,milk)
 def flat(w,y,top,h,q):decal(lambda u,v:((u-.5)*w,y,top-h*v),q)
 def wrap(x,y,rt,rb,top,h,span,q):
  def pt(u,v):
   t=(u-.5)*span+(.46 if top==1.985 else 0);r=(1-v)*rt+v*rb+.0009
   return x+r*sin(t),y-r*cos(t),top-h*v
  decal(pt,q,24)
 flat(.427,-.238,1.197,.2,[(91,395),(271,395),(271,498),(91,500)])
 flat(.407,-.264,1.396,.09,[(121,311),(287,321),(286,355),(120,348)])
 # Cup dispensers with rolled rims and visible stacks.
 for s in (-1,1):
  x=s*.307
  R((s*.19,.056,1.398),(x,.056,1.398),.025,steel)
  R((x,.056,1.233),(x,.056,2.057),.061,chrome,40)
  for z in (1.233,2.05):R((x,.056,z),(x,.056,z+.012),.065,steel,40)
  wrap(x,.056,.061,.061,2.05,.8,2.84,[(42,31),(87,31),(82,350),(40,350)] if s<0 else [(295,79),(342,85),(337,360),(292,360)])
  R((x,.056,1.115),(x,.056,1.233),.043,pump,32,1.25)
  wrap(x,.056,.054,.043,1.233,.117,2.6,[(294,388),(333,391),(330,434),(298,431)])
  for j in range(3):R((x,.056,1.212+j*.007),(x,.056,1.216+j*.007),.055,pump,28)
 # Five syrup bottles, pump collars, plungers and downturned outlets
 for i,c in enumerate(['#2c1128','#351331','#260f1d','#861828','#141625']):
  x=(i-2)*.095;y=-.15
  R((x,y,1.398),(x,y,1.494),.043,c,24)
  R((x,y,1.494),(x,y,1.515),.043,c,24,.59)
  R((x,y,1.514),(x,y,1.532),.032,pump,24)
  R((x,y,1.532),(x,y,1.596),.009,pump)
  R((x,y,1.589),(x,y,1.601),.023,pump,16)
  end=(x+.013*(i-2),y-.065,1.591)
  R((x,y,1.596),end,.008,pump)
  R(end,(end[0],end[1],1.572),.006,pump)
  if i in (0,3):wrap(x,y,.043,.043,1.487,.08,1.85,[(115,270),(139,275),(136,304),(113,301)] if i==0 else [(232,282),(255,282),(255,312),(233,310)])
 # Oversize advertising cup
 R((0,.049,1.635),(0,.049,1.68),.06,black,28)
 R((0,.049,1.678),(0,.049,1.985),.084,milk,48,1.25)
 R((0,.049,1.982),(0,.049,1.994),.109,milk,48)
 wrap(0,.049,.105,.084,1.985,.307,2.16,[(119,60),(194,65),(174,182),(116,179)])
 o=p.mesh('Slush Puppie dispenser','Snack bar',loc(0,0,0),a,0)
 me=o.data;uv=me.uv_layers.new()
 mat=bpy.data.materials.new('Slush Puppie machine details');mat.use_nodes=True
 nodes=mat.node_tree.nodes
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/'Slush Puppie machine.jpg'))
 bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 mat.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.29
 me.materials.append(mat)
 for idx,coords in atlas.items():
  f=me.polygons[idx];f.material_index=len(me.materials)-1
  for li,(u,v) in zip(f.loop_indices,coords):uv.data[li].uv=(u/378,1-v/529)
 lamp('Slush counter fill','area',loc(.27,-1.36,2.58),'#fff0da',16,.8,loc(0,0,1.44))
 ca=bpy.data.cameras.new('Slush Puppie');ca.lens=34
 cam=link(bpy.data.objects.new('Slush Puppie',ca),'Cameras');cam.location=loc(.24,-2.76,1.69)
 aim(cam,loc(0,0,1.546))
slush_station()
