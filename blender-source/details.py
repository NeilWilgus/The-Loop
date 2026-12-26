import random
from math import sin,cos,pi
from mathutils import Matrix, Euler
rng=random.Random(142)
ink='#171620'; charcoal='#34323a'; chrome='#bcbec1'; steel='#727782'; cream='#f7e7c7'; cherry='#bc1224'; wood='#603727'; orange='#ff6613'; amber='!ffb84b'; green='!7cffaa'
def finishmaterial(c):
 if c=='glass':
  m=bpy.data.materials.get('Case glass')
  if m:return m
  m=bpy.data.materials.new('Case glass');m.use_nodes=True
  bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Alpha'].default_value=.09;bs.inputs['Roughness'].default_value=.13
  return m
 m=mat('#'+c[1:],'glow') if c.startswith('!') else mat(c,'lit')
 bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 if c in (steel,chrome):
  bs.inputs['Metallic'].default_value=.78;bs.inputs['Roughness'].default_value=.32
 if c in ('#ce955a','#c48951'):
  bs.inputs['Roughness'].default_value=.86
  if not bs.inputs['Normal'].is_linked:
   ns=m.node_tree.nodes;noise=ns.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=180
   bump=ns.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00045
   m.node_tree.links.new(noise.outputs[0],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
 return m
class Prop:
 def __init__(self):
  self.v=[];self.f=[];self.indices=[];self.mats=[];self.smooth=[]
 def face(self,verts,c,smooth=False):
  if c not in self.mats:self.mats.append(c)
  self.f.append(verts);self.indices.append(self.mats.index(c));self.smooth.append(smooth)
 def loft(self,rings,c,smooth=True):
  start=len(self.v);n=len(rings[0])
  for i,ring in enumerate(rings):
   self.v.extend(ring);k=i*n+start
   if i:
    for j in range(n):
     a=k+j;b=k+(j+1)%n;self.face((a-n,b-n,b,a),c,smooth)
  self.face(tuple(reversed(range(start,start+n))),c);self.face(tuple(range(k,k+n)),c)
 def box(self,x,y,z,w,d,h,c,r=(0,0,0)):
  M=Euler(r).to_matrix()
  self.loft([[Vector((x,y,z))+M@Vector((i*w/2,j*d/2,t*h/2)) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))] for t in (-1,1)],c,False)
 def rod(self,a,b,r,c,n=10,taper=1):
  a,b=Vector(a),Vector(b);M=(b-a).to_track_quat('Z','Y').to_matrix()
  self.loft([[p+M@Vector((s*r*cos(i*2*pi/n),s*r*sin(i*2*pi/n),0)) for i in range(n)] for p,s in [(a,1),(b,taper)]],c)
 def mesh(self,name,group,loc,ang=0,bevel=.002):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f)
  for c in self.mats:me.materials.append(finishmaterial(c))
  me.polygons.foreach_set('material_index',self.indices);me.polygons.foreach_set('use_smooth',self.smooth);me.update()
  o=link(bpy.data.objects.new(name,me),group);o.location=loc;o.rotation_euler.z=ang
  if bevel:
   m=o.modifiers.new('Rolled edges',enum(bpy.types.Modifier,'type','bevel'));m.width=bevel;m.segments=2
  return o
def letter(txt,p,size,col,group,a=0):
 data=bpy.data.curves.new(txt,'FONT');data.body=txt;data.size=size;data.extrude=.00065
 data.font=next(f for f in bpy.data.fonts if f.filepath and f.packed_file)
 data.align_x='CENTER';data.align_y='CENTER';data.materials.append(finishmaterial(col))
 o=link(bpy.data.objects.new(txt,data),group);o.location=p;o.rotation_euler=(pi/2,0,a);return o
def rental():
 p=Prop();B=p.box;R=p.rod
 def ring(z,x,rx,ry):
  return [(x+rx*cos(t*pi/10),ry*sin(t*pi/10)*(1+.13*cos(t*pi/10)),z) for t in range(20)]
 p.loft([ring(z,0,.151,.056) for z in (.074,.085)],'#422517')
 p.loft([ring(.085,0,.15,.055),ring(.11,.001,.148,.055),ring(.131,-.014,.123,.054),ring(.145,-.042,.092,.052),ring(.177,-.071,.069,.048),ring(.207,-.085,.058,.045),ring(.259,-.082,.064,.047),ring(.266,-.082,.063,.046)],'#ce955a')
 p.loft([ring(.267,-.082,.06,.044),ring(.269,-.082,.053,.038)],'#4c2e20')
 p.loft([ring(.252,-.082,.064,.048),ring(.26,-.082,.065,.048)],'#955833')
 B(-.091,0,.067,.09,.077,.015,'#512d1b');B(.005,0,.057,.242,.047,.009,steel)
 for x0 in (-.088,.092):
  R((x0,-.064,.029),(x0,.064,.029),.006,chrome)
  R((x0,0,.03),(x0,0,.058),.012,steel,8,1.3)
  for s in [-1,1]:
   R((x0,s*.029,.029),(x0,s*.061,.029),.0285,orange,20)
   R((x0,s*.061,.029),(x0,s*.063,.029),.012,'#a43e0e',14)
   R((x0,s*.063,.029),(x0,s*.066,.029),.007,chrome,6)
 R((.11,0,.059),(.138,0,.022),.012,orange,12,1.75)
 path=[(.087,.131),(.066,.138),(.046,.144),(.028,.158),(.011,.176),(-.003,.197),(-.016,.216),(-.015,.236),(-.014,.252)]
 for i,(x0,h) in enumerate(path):
  for s in [-1,1]:
   R((x0-.004,s*.021,h-.003),(x0,s*.021,h+.001),.0045,'#805123',8)
   if i:
    xx,hh=path[i-1];R((xx,-s*.021,hh+.002),(x0,s*.021,h+.002),.0021,'#50291e',6)
 for s in [-1,1]:
  for i in range(6):
   R((-.125+i*.024,.044*s,.094),(-.112+i*.024,.045*s,.094),.0009,'#e9bc85',5)
 # Curved leather backstay, rolled collar, stitched heel reinforcement.
 for side in (-1,1):
  prev=None
  for t in range(14):
   h=.089+t*.0124
   xx=-.151+.012*math.sin((h-.082)*18)-.003
   yy=side*.018
   if prev:
    R(prev,(xx,yy,h),.0022,'#8b4e28',7)
    R((xx-.002,yy,h-.007),(xx-.002,yy,h-.002),.00085,'#fee0a1',5)
   prev=(xx,yy,h)
 p.loft([ring(.087,0,.152,.056),ring(.115,-.009,.144,.056),ring(.129,-.031,.118,.054)],'#ab6f3e')
 p.loft([ring(.257,-.082,.066,.049),ring(.263,-.082,.067,.05),ring(.267,-.082,.065,.049)],'#8b4e28')
 boot=p.mesh('Rental high top','Rentals',(0,0,0),0,0)
 for i in range(16):
  for j in range(4):
   o=boot if not (i or j) else link(boot.copy(),'Rentals')
   scale=.86+.043*j+.014*(i//4)
   o.scale=(scale,)*3;o.location=(20.389+rng.uniform(-.005,.005),-4.777-.774*(i//2)+(.084 if i%2 else -.084),.4475+j*.35)
   o.rotation_euler.z=pi+rng.uniform(-.016,.016)
 p=Prop()
 for i in range(9):
  y=-4.39-.774*i;p.box(20.324,y,1.122,.465,.026,1.37,wood)
  if i<8:letter(str(i+4),(20.578,y-.38,1.812),.054,cream,'Rentals',pi/2)
 p.mesh('Rental dividers','Rentals',(0,0,0))
rental()
def food():
 a=-math.atan2(4,5.5)
 def loc(x,y,z):return (12+x*cos(a)-y*sin(a),-9.5+x*sin(a)+y*cos(a),z)
 def label(text,x,y,z,size,col):letter(text,loc(x,y,z),size,col,'Snack bar',a)
 for x in [-1.42,1.43]:
  p=Prop();B=p.box
  B(0,0,.08,.467,.446,.157,'#d1bfa1');B(0,-.225,.074,.393,.012,.095,steel)
  B(0,-.237,.076,.12,.016,.014,ink)
  B(0,-.104,.244,.438,.195,.21,'#ddceb4');B(0,.075,.195,.428,.23,.066,charcoal)
  for j in range(5):
   for i in range(10):B((i-4.5)*.038,.004+j*.038,.242,.031,.032,.03,[cream,cream,cream,orange,ink][(i//3+j//3)%5])
  B(.098,-.11,.386,.205,.086,.105,ink);B(.098,-.156,.386,.175,.01,.069,'#09221d')
  label('  2.75',x+.098,-.164,1.382,.05,green)
  p.mesh('Cash register','Snack bar',loc(x,0,.995),a)
 p=Prop();B=p.box;R=p.rod
 B(0,0,.078,.587,.44,.155,cherry);B(0,0,.716,.616,.484,.161,cherry)
 B(0,0,.392,.554,.41,.48,'glass')
 for x in [-.28,.28]:
  for y in [-.216,.216]:B(x,y,.397,.023,.023,.482,chrome)
 R((0,0,.48),(0,0,.59),.095,steel,24,1.32);R((0,0,.59),(0,0,.655),.022,chrome)
 B(0,0,.202,.545,.406,.098,'#eda538')
 for i in range(324):
  x=rng.uniform(-.255,.255);y=rng.uniform(-.184,.184);z=.256+(.21-abs(x)*.54)*rng.random()**.7
  B(x,y,z,.032,.028,.032,rng.choice(['#ffd165','#ffe699','#fff0b2',cream]),(i,i/7,0))
 for x in [-.224,.224]:B(x,-.244,.718,.012,.006,.125,amber)
 label('POPCORN',-2.62,-.246,1.713,.084,'!ffdc77')
 p.mesh('Popcorn kettle','Snack bar',loc(-2.62,0,.995),a)
 p=Prop();B=p.box;R=p.rod
 B(0,0,1.442,.91,.55,.928,cherry);B(0,-.28,1.272,.78,.055,.52,ink)
 B(0,-.286,1.765,.874,.035,.244,chrome)
 B(0,-.303,1.765,.854,.018,.226,'#b21113');B(0,-.218,1.048,.835,.204,.054,chrome)
 for i,c in enumerate([cherry,'#c8ced8',orange,'#1e9748','#632654',cherry]):
  x=(i-2.5)*.122;B(x,-.313,1.52,.111,.06,.109,c)
  R((x,-.326,1.479),(x,-.326,1.416),.017,charcoal)
  B(x,-.319,1.36,.026,.02,.13,chrome)
  label(['Coke','Diet Coke','Orange','Lime','Grape','Coke'][i],x,-.318,1.518,.019 if i==1 else .026,ink if i==1 else cream)
 for i in range(24):B((i-11.5)*.031,-.29,1.078,.009,.062,.005,ink)
 p.mesh('Coke fountain','Snack bar',loc(0,.033,0),a)
 p=Prop();B=p.box;R=p.rod
 B(0,0,.43,3.12,.79,.86,steel);B(0,0,.878,3.2,.83,.043,chrome)
 for x in [-.92,.12]:
  B(x,0,1.15,.98,.729,.501,chrome);B(x,-.378,1.15,.932,.038,.418,steel)
  B(x-.078,-.402,1.147,.706,.016,.214,ink);B(x-.078,-.415,1.147,.627,.012,.138,'#713116')
  R((x-.421,-.46,1.294),(x+.267,-.46,1.294),.018,ink)
  for dx in [-.39,.245]:B(x+dx,-.426,1.294,.027,.087,.027,steel)
  for h in [1.1,1.215]:R((x+.369,-.4,h),(x+.369,-.438,h),.04,ink,16)
  B(x+.368,-.408,1.301,.04,.01,.015,amber)
  for i in range(12):B(x-.362+i*.062,-.402,.985,.044,.015,.009,ink)
 B(1.067,0,1.103,.744,.534,.406,cream);B(1,-.275,1.1,.545,.023,.346,ink);B(1,-.29,1.1,.451,.015,.226,charcoal)
 B(1.358,-.276,1.1,.126,.036,.33,steel);B(1.358,-.297,1.217,.1,.01,.058,ink)
 for i in range(3):
  for j in range(5):B(1.32+i*.037,-.301,1.01+j*.035,.028,.017,.025,cream)
 p.mesh('Pizza ovens and microwave','Snack bar',loc(-.25,1.733,0),a)
 for x in [-.82,.85]:
  p=Prop()
  for i in range(12):
   p.rod((0,0,.007*i),(0,0,.121+.007*i),.039,cream,16,1.25)
   p.rod((0,0,.112+.007*i),(0,0,.12+.007*i),.05,cherry,16)
  p.mesh('Paper cups','Snack bar',loc(x,0,.995),a,0)
food()
def deejay():
 a=.38
 def loc(x,y,z):return (2.48+x*cos(a)-y*sin(a),-24.86+x*sin(a)+y*cos(a),z)
 def done(p,name,x=0,y=0,z=1):return p.mesh(name,'Studio',loc(x,y,z),a,.001)
 for s in [-1,1]:
  p=Prop();B=p.box;R=p.rod
  B(0,0,.049,.525,.435,.098,steel);B(0,0,.099,.505,.421,.012,charcoal)
  for h,r,c in [(.105,.17,chrome),(.121,.166,ink),(.13,.153,'#0c0a11'),(.137,.049,cherry if s<0 else '#e2a234'),(.141,.004,chrome)]:
   R((-.037,0,h),(-.037,0,h+(.017 if r==.004 else .009)),r,c,48)
  for i in range(42):
   t=i*pi/21;B(-.037+.168*cos(t),.168*sin(t),.119,.007,.007,.007,cream)
  R((.177,-.122,.104),(.177,-.122,.193),.034,chrome,18)
  R((.177,-.122,.191),(.116,.072,.187),.006,chrome);R((.116,.072,.187),(.065,.104,.158),.006,chrome)
  B(.067,.105,.155,.034,.016,.019,ink,(0,0,-.38))
  B(.208,.065,.106,.009,.192,.008,ink);B(.208,.072,.117,.038,.015,.017,chrome)
  R((-.21,.154,.104),(-.21,.154,.118),.024,cream);B(-.202,.113,.113,.016,.01,.009,'!fd301c')
  done(p,'Direct drive turntable',.572*s)
 p=Prop();B=p.box;R=p.rod
 B(0,0,.069,.55,.482,.138,ink)
 for i in range(8):
  x=(i-3.5)*.062
  for j in range(4):
   y=-.186+j*.046;R((x,y,.136),(x,y,.162),.014,[cherry,chrome,steel,chrome][j],12)
   B(x,y+.007,.163,.002,.009,.002,ink)
  B(x,.076,.14,.007,.157,.005,steel);B(x,.062+rng.uniform(-.045,.053),.153,.038,.021,.019,cream)
  B(x,-.009,.142,.013,.013,.009,green if i%3 else amber)
 B(0,.194,.141,.306,.009,.006,steel);B(.038,.194,.152,.028,.038,.022,cream)
 done(p,'Eight channel mixer')
 for s in [-1,1]:
  x=1.217*s
  p=Prop();B=p.box;R=p.rod
  B(0,-.015,.202,.576,.469,.403,wood)
  for h in [.102,.293]:
   B(0,.225,h,.521,.026,.167,ink);B(0,.238,h+.074,.504,.01,.006,chrome)
   for dx in [-.239,.239]:
    for dz in [-.053,.053]:R((dx,.236,h+dz),(dx,.249,h+dz),.006,chrome,8)
  for i in range(13):
   dx=(i-6)*.028
   B(dx,.242,.293,.006,.01,.096,steel);B(dx,.253,.29+.024*cos(i*.72+s),.021,.022,.011,cream)
   B(dx,.267,.29+.024*cos(i*.72+s),.01,.004,.004,'!ff4513')
  for dx in [-.179,.179]:
   R((dx,.237,.092),(dx,.267,.092),.032,chrome,20)
   B(dx,.27,.107,.004,.004,.02,ink)
  for dx in [-.068,.068]:
   B(dx,.243,.09,.122,.016,.086,amber)
   for i in range(11):B(dx+(i-5)*.009,.253,.107,.002,.005,.013,cherry if i>7 else ink)
  done(p,'Power amplifier and graphic EQ',x)
  for k in range(2):
   p=Prop();p.box(0,0,.032,.003,.004,.067,ink)
   needle=done(p,'VU needle',x+(k-.5)*.136,.259,1.051)
   needle['channel']=int(s>0)*2+k
   needle.driver_add('rotation_euler',1).driver.expression=f'-.17+.51*sin(frame*.25+{k+s})+.19*sin(frame*.49)'
  for i in range(13):
   p=Prop();p.box(0,0,.009,.017,.004,.018,green if i<9 else amber if i<11 else '!ff2e10')
   o=done(p,'EQ level',x+(i-6)*.028,.246,1.141)
   o['band']=i;o.driver_add('scale',2).driver.expression=f'.18+.81*abs(sin(frame*{.105+i*.008}+{i*.52+s}))'
 p=Prop();B=p.box
 for j in range(6):B(0,0,j*.355,4.47,.341,.024,wood)
 for i in range(7):B((i-3)*.74,0,.89,.028,.346,1.8,wood)
 colors=['#c29b63','#404761','#272739','#572839','#b14427','#d7c8a9','#3c627b','#ab7238','#805b66','#525043']
 for j in range(5):
  for i in range(6):
   x=(i-3)*.74+.025
   while x<(i-2)*.74-.041:
    w=rng.uniform(.011,.026);y=rng.uniform(-.009,.012)
    B(x+w/2,y,.17+j*.355,w,.301,.314,rng.choice(colors))
    if rng.random()<.54:B(x+w/2,y-.152,.079+j*.355,w*.72,.003,.055,cream)
    x+=w+.002
 p.mesh('Album library','Studio',(2.44,-22.273,.526),0,.0007)
deejay()
for name,xyz,targ in [('Rentals',(21.55,-6.68,1.43),(20.32,-7.31,1.157)),('Food counter',(9.52,-12.98,1.69),(12.42,-8.9,1.21)),('Mixing desk',(2.04,-23.56,1.877),(2.48,-24.86,1.126)),('Vinyl',(2.64,-24.3,1.56),(2.5,-22.27,1.432)),('Arcade floor',(5.83,-21.45,1.72),(2.21,-17.9,1.04)),('Cabinets',(21,-20.2,1.51),(24.25,-20.16,1.03))]:
 ca=bpy.data.cameras.new(name);ca.lens={'Mixing desk':15,'Vinyl':16,'Cabinets':29}.get(name,20)
 o=link(bpy.data.objects.new(name,ca),'Cameras');o.location=xyz;aim(o,targ)
for pos,target,c,power in [((21.15,-7.5,2.28),(20.25,-7.5,1),'#ffdfbf',43),((11,-10.2,2.91),(12,-9.5,1),'#ffdda4',39),((2.22,-24,2.55),(2.5,-24.86,1.1),'#c8bfff',18),((2.5,-23.07,2.41),(2.48,-22.4,1.56),'#ffbc88',7)]:
 lamp('Task lamp','area',pos,c,power,1.32,target)
