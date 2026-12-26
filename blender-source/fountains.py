# The common aisle side of the two tiled rooms. -Y local points east.
def water_fountain(z):
 p=Prop();B=p.box;R=p.rod
 B(0,.22,.685,.49,.036,.74,steel)
 B(0,.037,.562,.439,.357,.516,'#8b9091')
 B(0,-.147,.559,.414,.015,.463,steel)
 for k in range(15):
  h=.388+k*.019
  B(0,-.157,h,.337,.009,.009,ink)
  B(0,-.163,h-.005,.342,.01,.005,chrome,(-.28,0,0))
 for s in [-1,1]:
  B(.216*s,.012,.56,.012,.32,.48,chrome)
  for t in [-1,1]:
   R((.187*s,-.156,.56+t*.206),(.187*s,-.162,.56+t*.206),.005,chrome,8)
  B(.171*s,.007,.786,.042,.409,.074,steel)
 B(0,0,.847,.49,.465,.129,steel)
 B(0,-.237,.846,.423,.016,.091,ink)
 B(0,-.249,.846,.325,.024,.053,chrome)
 for i in range(5):B(0,-.262,.835+i*.005,.167,.002,.002,steel)
 B(0,.208,.977,.48,.027,.149,chrome)
 B(0,.19,1.026,.113,.009,.026,'#203b54')
 # Rolled rim and stamped bowl slope down to the strainer.
 def ring(w,d,r,h,shift=0):
  pts=[]
  for cx,cy,first in [(w-r,d-r,0),(-w+r,d-r,1),(-w+r,-d+r,2),(w-r,-d+r,3)]:
   for j in range(8):
    a=(first+j/7)*pi/2
    pts.append((cx+r*cos(a),cy+r*sin(a)+shift,h))
  return pts
 p.loft([ring(.248,.238,.045,.904),ring(.253,.243,.047,.939),ring(.249,.239,.043,.948),ring(.207,.185,.062,.949,-.006),ring(.192,.169,.067,.938,-.006),ring(.156,.134,.075,.922,.002),ring(.041,.041,.041,.914,.021)],chrome)
 R((0,.021,.914),(0,.021,.916),.037,ink,28)
 R((0,.021,.916),(0,.021,.918),.031,steel,28)
 for i in range(9):
  x0=.022*cos(i*2*pi/9);y0=.021+.022*sin(i*2*pi/9)
  R((x0,y0,.918),(x0,y0,.919),.0038,ink,8)
 # Bubbler and rounded protective hood near the front right.
 R((.192,-.181,.948),(.192,-.181,.956),.035,ink,24)
 R((.192,-.181,.956),(.192,-.181,1.004),.031,chrome,24,.78)
 R((.192,-.181,1.001),(.172,-.158,1.017),.016,steel,16,.69)
 R((.172,-.158,1.017),(.17,-.156,1.019),.007,ink,12)
 for i in range(12):
  def hood(t):return (.193+.024*cos(t),-.185,1.002+.035*sin(t))
  R(hood(pi*i/12),hood(pi*(i+1)/12),.009,chrome,10)
 p.mesh('Drinking fountain','Fountains',(5.319,-z,0),pi/2,.0025)
for center in (9.715,10.535):water_fountain(center)
lamp('Fountain light','area',(6.09,-10.23,2.72),'#ffe9c4',22,1.12,(5.33,-10.125,.86))
ca=bpy.data.cameras.new('Drinking fountains');ca.lens=31
o=link(bpy.data.objects.new('Drinking fountains',ca),'Cameras')
o.location=(7.41,-10.56,1.574);aim(o,(5.34,-10.125,.71))

