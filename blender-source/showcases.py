# Local +X runs along the wall, local -Y faces the customer.
def showcase(tall):
 group='Skate shop'
 title='Wall showcase' if tall else 'Counter showcase'
 cx,cz,width,depth,height=(7.2,5.344,3.47,.475,2.23) if tall else (7.38,6.94,2.68,.65,1.035)
 origin=(cx,-cz,0)
 hw=width/2;hd=depth/2
 walnut='#683820';felt='#28202c';trim='#aed3cc';warm='!ffedbf'
 shades=['#eb4921','#f3bb29','#318bbc','#df3a75','#66bb76','#efe5ce','#94469a','#241f22']
 levels=[.34,.684,1.028,1.372,1.716] if tall else [.259,.511,.762]
 p=Prop();B=p.box
 B(0,0,.051,width-.09,depth-.068,.102,ink)
 B(0,0,(levels[0]+.09)/2,width-.015,depth-.009,levels[0]-.09,walnut)
 for i in range(3):
  B((i-1)*width/3,-hd-.001,(levels[0]+.09)/2,width/3-.038,.012,levels[0]-.136,wood)
 for z0 in [.1,levels[0]-.02]:
  B(0,0,z0,width+.006,depth+.006,.033,chrome)
 if tall:
  B(0,hd-.012,1.22,width,.025,1.83,walnut)
  B(0,0,height-.089,width+.002,depth+.004,.138,wood)
  B(0,-hd-.002,height-.092,width-.025,.017,.077,walnut)
  B(0,-hd+.056,height-.17,width-.062,.051,.019,warm)
 else:
  # Open glass worktop bounded by the front and back rails.
  B(0,-hd+.043,height-.072,width-.062,.024,.009,warm)
 for side in [-1,1]:
  for yy in [-hd,hd]:
   B(side*(hw-.012),yy,.5*(height+.094),.03,.027,height-.094,chrome)
   B(side*(hw-.012),yy,.5*(height+.094),.009,.028,height-.094,steel)
  B(side*(hw-.01),0,height-.018,.025,depth,.029,chrome)
  B(0,side*hd,height-.018,width,.026,.029,chrome)
 for i,z0 in enumerate(levels):
  # Translucent shelf edges and felt-lined display trays.
  B(0,-hd+.015,z0-.009,width-.045,.018,.015,trim)
  B(0,0,z0-.012,width-.056,depth-.068,.012,felt)
  if i:
   B(0,-hd+.036,z0-.021,width-.055,.026,.011,chrome)
   if tall:B(0,-hd+.057,z0-.032,width-.085,.014,.006,warm)
  for side in [-1,1]:B(side*(hw-.023),0,z0-.008,.022,depth-.02,.021,steel)
 for xx in ([-width/6,width/6] if tall else [0]):
  B(xx,-hd,(height+levels[0])/2,.019,.016,height-levels[0],chrome)
  B(xx+.031,-hd-.014,height*.63,.013,.021,.136,chrome)
  B(xx-.032,-hd-.014,height*.63,.013,.021,.136,chrome)
  B(xx,-hd-.01,levels[0]+.055,.028,.019,.025,ink)
 p.mesh(title+' frame',group,origin,0,.002)
 # Each pane has a single surface to avoid double opacity.
 pane=Prop()
 def quad(points):
  start=len(pane.v);pane.v.extend(points);pane.face(tuple(range(start,start+4)),'glass')
 base=levels[0]
 for side in [-1,1]:
  quad([(side*hw,y,z) for y,z in [(-hd,base),(hd,base),(hd,height),(-hd,height)]])
 for yy in ([-hd] if tall else [-hd,hd]):
  quad([(-hw,yy,base),(hw,yy,base),(hw,yy,height),(-hw,yy,height)])
 if not tall:quad([(-hw,-hd,height),(hw,-hd,height),(hw,hd,height),(-hw,hd,height)])
 for z0 in levels[1:]:
  quad([(-hw,-hd+.016,z0),(hw,-hd+.016,z0),(hw,hd-.016,z0),(-hw,hd-.016,z0)])
 pane.mesh(title+' glazing',group,origin,0,0)
 tray=Prop();B=tray.box;R=tray.rod
 def wheel(x,y,z,c):
  R((x,y+.018,z),(x,y-.018,z),.032,c,16)
  R((x,y-.018,z),(x,y-.019,z),.018,cream,14)
  R((x,y-.019,z),(x,y-.021,z),.012,steel,12)
  R((x,y-.021,z),(x,y-.022,z),.005,ink,8)
 def boxset(x,y,z,w,h,c):
  B(x,y,z+h*.5,w,.195,h,c)
  B(x,y,z+h-.014,w+.006,.201,.028,cream)
  B(x,y-.099,z+h*.41,w*.64,.004,h*.285,cream)
  B(x,y-.102,z+h*.41,w*.47,.003,h*.071,ink)
 def wheels(x,y,z,c):
  B(x,y,z+.009,.317,.137,.022,steel)
  B(x,y+.022,z+.042,.313,.028,.063,c)
  for j in range(4):
   wheel(x+(j-1.5)*.074,y-.036,z+.052,c)
   wheel(x+(j-1.5)*.074,y+.017,z+.106,c)
 def plate(x,y,z):
  B(x,y,z+.009,.312,.139,.018,wood)
  B(x,y,z+.03,.249,.068,.025,chrome)
  for side in [-1,1]:
   dx=x+.083*side
   R((dx,y,z+.042),(dx,y,z+.09),.019,cherry,10)
   R((dx-.024*side,y,z+.037),(dx,y,z+.091),.012,chrome,8)
   R((dx,y-.065,z+.087),(dx,y+.065,z+.087),.007,chrome,8)
   R((dx,y-.042,z+.087),(dx,y+.042,z+.087),.016,steel,10)
  R((x+.115,y,z+.033),(x+.139,y,z+.069),.013,orange,10,1.85)
 if tall:
  for i in range(9):
   for j in [0,1]:
    boxset((i-4)*.365,0,levels[j],.325,.162,shades[(i+2*j)%8])
    if (i+j)%3:boxset((i-4)*.365,0,levels[j]+.162,.325,.116,shades[(i+2*j+1)%8])
  for i in range(9):
   x=(i-4)*.365
   wheels(x,-.085,levels[2],shades[i%8])
   boxset(x,.074,levels[2],.324,.214,shades[i%8])
  # Display complete high-top skates in two rows above the boxed stock.
  for j in [3,4]:
   for i in range(9):
    shoe=link(bpy.data.objects['Rental high top'].copy(),group)
    shoe.name='Shop quad'
    shoe.location=(cx+(i-4)*.365,-cz+.008,levels[j]-.004)
    shoe.scale=(.955,)*3;shoe.rotation_euler.z=(-.29 if i<5 else pi+.29)
    for slot in shoe.material_slots:
     baseMat=slot.material;slot.link='OBJECT';slot.material=baseMat
    for slot in shoe.material_slots:
     if slot.material.name.startswith('#ce955a'):slot.material=finishmaterial(cream if j==4 else '#292838')
     elif slot.material.name.startswith('#ab6f3e'):slot.material=finishmaterial('#cdbb96' if j==4 else ink)
     elif slot.material.name.startswith(orange):slot.material=finishmaterial(shades[(i+j)%8])
 else:
  for i in range(7):
   x=(i-3)*.361
   boxset(x,.079,levels[0],.298,.154,shades[(i+3)%8])
   wheels(x,-.136,levels[0],shades[(i+3)%8])
   if i%2==0:plate(x,-.125,levels[1])
   else:
    for k in range(4):
     dx=x+(k-1.5)*.068
     R((dx,-.145,levels[1]),(dx,-.145,levels[1]+.052),.029,shades[i],12,.61)
     R((dx,-.145,levels[1]+.05),(dx,-.145,levels[1]+.084),.007,steel,8)
   boxset(x,.097,levels[1],.271,.128,shades[i])
   # Two stepped rows keep wheel faces visible through the glass top.
   wheels(x,-.145,levels[2],shades[i])
   B(x,.098,levels[2]+.041,.333,.191,.082,wood)
   if i in [0,3,6]:plate(x,.098,levels[2]+.083)
   else:wheels(x,.098,levels[2]+.083,shades[(i+3)%8])
   B(x,-.254,levels[2]+.026,.121,.01,.057,cream,(-.26,0,0))
   for n in [-1,1]:B(x,-.261,levels[2]+.026+.008*n,.075,.005,.005,ink)
 tray.mesh(title+' wheels, trucks and stops',group,origin,0,0)
 for j,h in enumerate(levels):
  lamp(title+' strip','area',(cx,-cz-hd+.082,h+(.293 if tall else .216)),'#ffedcd',7 if tall else 4.5,width-.18,(cx,-cz+.085,h))
showcase(False)
showcase(True)
ca=bpy.data.cameras.new('Skate parts');ca.lens=19.5
o=link(bpy.data.objects.new('Skate parts',ca),'Cameras')
o.location=(6.15,-9.43,1.53);aim(o,(7.22,-6.12,.84))

