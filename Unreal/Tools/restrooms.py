"""Meter-scale bathroom fit-out. Local +Y faces the room, plan Y becomes Blender -Y."""
import bpy,bmesh,json
from math import pi,cos,sin,radians,ceil
from mathutils import Vector,Matrix
from pathlib import Path
root=Path(__file__).resolve().parents[1]
out=root/'SourceArt'
old=bpy.data.objects['Restrooms']
assert old.users_collection[0].name=='Service'
bpy.data.objects.remove(old,do_unlink=True)
palette={}
def mat(key,col,rough=.38,metal=0,glow=.02):
 c=[(i/255)**2.2 for i in bytes.fromhex(col)]
 name='M_WC_'+key
 palette[name]=dict(color=c,metal=metal,glow=glow,rough=rough,tex='',name=key,alpha=1,mask=False)
 m=bpy.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',rough),('Emission Color',(*c,1)),('Emission Strength',glow)]:bs.inputs[k].default_value=v
 return m
china=mat('Vitreous','fffdf4',.18);steel=mat('Steel','acb5b5',.29,.8);chrome=mat('Chrome','e0e5e7',.115,.94)
dark=mat('Bakelite','222126',.34);mirror=mat('Mirror','f6fcff',.024,1,0)
water=mat('Water','9fc3c4',.075,.32);teal=mat('Enamel','487574',.34,.14);edge=mat('Trim','234747')
tile=mat('Glaze','edece3',.28);grout=mat('Grout','a4a49c',.67);paper=mat('Paper','f7f2dd',.73)
lamp=mat('Fluorescent','fff9e3',.23,0,11);hot=mat('Hot','c63527');cold=mat('Cold','2458ab');soap=mat('Soap','e3ae66')
coll=bpy.data.collections.new('Restroom interiors');bpy.context.scene.collection.children.link(coll)
objs=[]
def frame(x=0,y=0,a=0):
 global T
 T=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
def mesh(name):
 global vs,fs,mats,smooth,parts,label
 vs=[];fs=[];mats=[];smooth=[];parts=[];label=name
def emit(points,faces,m,s=False,bevel=0):
 k=len(vs)
 for p in points:
  x,y,z=T@Vector(p);vs.append((x,-y,z))
 if m not in parts:parts.append(m)
 for f in faces:
  fs.append([k+i for i in reversed(f)]);mats.append(parts.index(m));smooth.append(s)
def finish(bevel=0):
 me=bpy.data.meshes.new(label);me.from_pydata(vs,[],fs)
 for m in parts:me.materials.append(m)
 for f,i,s in zip(me.polygons,mats,smooth):f.material_index=i;f.use_smooth=s
 ob=bpy.data.objects.new(label,me);coll.objects.link(ob);objs.append(ob)
 if bevel:
  b=ob.modifiers.new('Soft edges','BEVEL');b.width=bevel;b.segments=3;b.harden_normals=True;b.use_clamp_overlap=False
  ob.modifiers.new('Face normals','WEIGHTED_NORMAL')
def box(x,y,z,w,d,h,m,ang=0):
 pts=[(x+i*w*.5*cos(ang)-j*d*.5*sin(ang),y+i*w*.5*sin(ang)+j*d*.5*cos(ang),z+k*h*.5) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 emit(pts,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m)
def strip(rows,m,cap=True,loop=False):
 n=len(rows[0]);l=len(rows)
 faces=[]
 for j in range(l if loop else l-1):
  for i in range(n):
   k=(i+1)%n;a=j*n;b=(j+1)%l*n;faces.append((a+i,a+k,b+k,b+i))
 emit(sum(rows,[]),faces,m,True)
 if cap:
  for r in (rows[0][::-1],rows[-1]):emit(r,[range(n)],m)
def bowl(x,y,profile,m,power=1,n=48,loop=False):
 def p(t):return abs(t)**power*(1 if t>=0 else -1)
 strip([[(x+a*p(cos(i*2*pi/n)),y+dy+b*p(sin(i*2*pi/n)),z) for i in range(n)] for z,a,b,dy in profile],m,not loop,loop)
def rod(a,b,r,m=chrome,n=20):
 d=(Vector(b)-Vector(a)).normalized();X=d.orthogonal().normalized()*r;Y=d.cross(X)
 strip([[Vector(p)+X*cos(2*pi*i/n)+Y*sin(2*pi*i/n) for i in range(n)] for p in (a,b)],m)
def tube(pts,r,m=chrome):
 for a,b in zip(pts,pts[1:]):rod(a,b,r,m)
def drain(x,y,z):
 rod((x,y,z),(x,y,z+.006),.034,chrome)
 for i in range(8):
  a=i*pi/4;xx=x+.02*cos(a);yy=y+.02*sin(a)
  rod((xx,yy,z+.006),(xx,yy,z+.007),.004,dark,8)
def valve(z):
 rod((0,0,z),(0,.165,z),.021)
 rod((0,0,z),(0,.02,z),.054)
 rod((0,.166,z-.32),(0,.166,z+.035),.019)
 for h,r,d in [(0,.041,.106),(.054,.048,.02),(.072,.035,.018),(-.08,.028,.032),(-.26,.03,.024)]:
  rod((0,.166,z+h-d/2),(0,.166,z+h+d/2),r)
 rod((0,.166,z),(.151,.166,z+.034),.013)
 rod((.103,.166,z+.023),(.154,.166,z+.035),.018)
def toilet():
 bowl(0,.41,[(.001,.148,.24,-.062),(.024,.15,.24,-.062),(.055,.127,.21,-.063),(.18,.101,.166,-.07),(.235,.118,.177,-.056),(.27,.144,.22,-.023),(.326,.178,.267,0),(.37,.19,.28,0),(.389,.188,.275,0),(.394,.163,.242,0),(.376,.143,.215,.009),(.32,.124,.174,.005),(.205,.067,.081,-.05)],china)
 bowl(0,.41,[(.262,.091,.121,-.024),(.266,.094,.125,-.024)],water)
 bowl(0,.425,[(.41,.164,.236,0),(.414,.181,.253,0),(.431,.182,.254,0),(.439,.173,.241,0),(.439,.126,.191,0),(.429,.116,.178,0),(.41,.12,.183,0)],dark,loop=True)
 box(0,.153,.348,.28,.235,.086,china)
 for s in [-1,1]:
  rod((s*.08,.198,.391),(s*.08,.198,.43),.019)
  rod((s*.13,.31,.042),(s*.13,.31,.064),.012)
 valve(.703)
 # wall-mounted paper roll
 box(.634,.86,.605,.028,.24,.17,steel)
 for j in [-1,1]:box(.582,.86+j*.095,.605,.102,.014,.08,chrome)
 rod((.565,.761,.605),(.565,.96,.605),.015)
 rod((.565,.789,.605),(.565,.931,.605),.066,paper,36)
 box(.501,.86,.539,.004,.136,.134,paper)
def urinal():
 bowl(0,.218,[(.326,.075,.10,-.068),(.382,.128,.162,-.038),(.423,.185,.201,-.006),(.468,.209,.213,0),(.486,.206,.21,0),(.49,.193,.19,0),(.473,.173,.165,0),(.424,.092,.091,-.014)],china,.73)
 drain(0,.215,.425)
 # Curved integral back and side cheeks
 rows=[]
 for z,w,d in [(.43,.176,.216),(.5,.209,.269),(.64,.205,.213),(.87,.191,.165),(.926,.176,.18)]:
  rows.append([(w*cos(a),d-(d-.012)*sin(a),z) for a in [pi-i*pi/24 for i in range(25)]]+[((w-.026)*cos(a),d-(d-.076)*sin(a),z) for a in [i*pi/24 for i in range(25)]])
 strip(rows,china)
 bowl(0,.111,[(.89,.182,.107,0),(.934,.191,.11,0),(.951,.17,.095,0)],china,.43)
 valve(1.254)
def sink():
 bowl(0,.315,[(.575,.102,.098,0),(.6,.187,.132,0),(.694,.298,.201,0),(.794,.352,.247,0),(.832,.351,.246,0),(.844,.342,.24,0),(.844,.294,.192,.011),(.828,.272,.175,.011),(.731,.214,.144,.011),(.68,.138,.097,.006),(.672,.056,.05,0)],china,.6)
 box(0,.081,.793,.686,.156,.098,china);box(0,.024,.875,.685,.045,.118,china)
 drain(0,.315,.672)
 rod((0,.148,.781),(0,.16,.781),.016,dark)
 tube([(0,.315,.59),(0,.315,.385),(0,.289,.348),(0,.22,.348),(0,.19,.382),(0,.19,.45),(0,0,.45)],.023)
 rod((0,0,.45),(0,.024,.45),.054)
 box(0,.099,.854,.316,.073,.02,chrome)
 tube([(0,.102,.855),(0,.102,.944),(0,.12,.97),(0,.155,.98),(0,.247,.98),(0,.265,.966),(0,.265,.944)],.02)
 rod((0,.265,.93),(0,.265,.956),.023)
 for s,c in [(-1,hot),(1,cold)]:
  x=s*.119
  rod((x,.099,.85),(x,.099,.919),.028)
  rod((x,.099,.908),(s*.205,.099,.925),.012)
  rod((x,.099,.919),(x,.099,.923),.016,c)
  tube([(x,.1,.77),(x,.1,.49),(x,0,.49)],.01)
  rod((x,0,.49),(x,.017,.49),.033)
 # mirror with inset gasket, clips and strip light
 box(0,.025,1.571,1.01,.044,1.092,steel);box(0,.048,1.571,.967,.006,1.045,dark);box(0,.053,1.571,.952,.006,1.03,mirror)
 for s in [-1,1]:
  for j in [-1,1]:box(.38*s,.06,1.571+.51*j,.046,.018,.034,chrome)
 box(0,.073,2.224,1.1,.135,.128,steel);box(0,.13,2.212,1.026,.092,.103,lamp)
 # amber soap dispenser, folded towels and waste bin
 box(-.657,.065,1.258,.195,.125,.31,steel);box(-.657,.132,1.281,.065,.014,.155,soap)
 box(-.657,.148,1.157,.132,.046,.052,chrome);rod((-.657,.132,1.128),(-.657,.132,1.077),.013)
 box(.782,.101,1.421,.363,.201,.424,steel);box(.782,.203,1.262,.32,.008,.04,dark)
 box(.782,.211,1.202,.247,.009,.122,paper)
 box(.782,.19,.326,.42,.33,.65,steel);box(.782,.19,.652,.432,.342,.025,chrome);box(.782,.19,.667,.386,.297,.009,dark)
hinges=[]
for room,y0,y1,door,count in [('Men',5.11,9.89,7.75,2),('Women',10.11,14.64,12.5,3)]:
 frame();mesh(room+' tilework')
 def wall(x,y,angle,length,bottom=0):
  frame(x,y,angle)
  box(length/2,-.011,(3.655+bottom)/2,length,.018,3.655-bottom,grout)
  for i in range(ceil(length/.16)):
   dx=min(.16,length-.16*i)
   for j in range(23):
    z=max(bottom,j*.16);h=min(3.655,(j+1)*.16)-z
    if h>.004:box(.16*i+dx/2,-.002,z+h/2,dx-.003,.005,h-.003,teal if j in (0,11) else tile)
 wall(.09,y0,0,4.82);wall(4.91,y1,pi,4.82);wall(.11,y1,-pi/2,y1-y0)
 wall(4.89,y0,pi/2,door-.47-y0);wall(4.89,door+.47,pi/2,y1-door-.47);wall(4.89,door-.47,pi/2,.94,2.18)
 frame();box(2.78,(y0+y1)/2,3.61,.68,1.28,.061,steel);box(2.78,(y0+y1)/2,3.57,.61,1.21,.026,lamp)
 finish()
 mesh(room+' partitions')
 pitch=1.35;start=y0+.025
 for i in range(count+1):
  y=start+pitch*i
  box(.982,y,1.1,1.741,.035,1.78,teal)
  box(1.855,y,1.116,.054,.142,1.898,teal)
  box(1.855,y,.135,.061,.116,.27,steel)
  box(1.855,y,.029,.09,.16,.058,chrome)
  for z in (.36,1.81):box(.137,y,z,.055,.053,.124,chrome)
 box(1.852,start+count*pitch/2,2.071,.072,count*pitch+.148,.064,steel)
 for i in range(count):
  center=start+pitch*(i+.5)
  frame(.11,center,-pi/2)
  for s in (-1,1):box(s*.518,1.741,1.109,.188,.041,1.783,teal)
  for z in (.463,1.735):rod((-.425,1.718,z-.058),(-.425,1.718,z+.058),.016)
  hinges.append(dict(name=room+' stall '+str(i+1),x=1.828,y=center+.425,yaw=[-116,-169,-146][i]))
 finish(.003)
 for i in range(count):
  frame()
  mesh(room+' stall '+str(i+1))
  # pivot on hinge, local +X along leaf
  box(.418,0,1.108,.836,.036,1.77,teal)
  box(.821,0,1.108,.017,.04,1.77,edge)
  for s in (-1,1):
   rod((.752,.018*s,1.108),(.752,.036*s,1.108),.052)
   box(.752,.046*s,1.108,.076,.019,.016,chrome)
   tube([(.679,.018*s,1.045),(.679,.065*s,1.045),(.679,.065*s,1.2),(.679,.018*s,1.2)],.009)
  finish(.003)
 for i in range(count):
  frame(.11,start+pitch*(i+.5),-pi/2);mesh(room+' toilet '+str(i+1));toilet();finish(.0015)
 if count==2:
  for i,x in enumerate([.94,2.09]):
   frame(x,y1,pi);mesh('Urinal '+str(i+1));urinal();finish()
  frame();mesh('Privacy screen');box(1.515,y1-.294,1.07,.039,.586,1.37,teal)
  for z in (.537,1.58):box(1.515,y1-.037,z,.059,.074,.125,chrome)
  finish(.006)
 frame(3.415,y0);mesh(room+' vanity');sink();finish(.0015)
frame()
bpy.ops.object.select_all(action='DESELECT')
leaves={ob.name:ob for ob in objs if ' stall ' in ob.name}
for ob in objs:ob.select_set(ob.name not in leaves)
bpy.context.view_layer.objects.active=objs[0]
bpy.ops.export_scene.fbx(filepath=str(out/'SM_RestroomFixed.fbx'),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
bpy.ops.object.select_all(action='DESELECT')
leaf=next(iter(leaves.values()))
leaf.select_set(True)
bpy.context.view_layer.objects.active=leaf
bpy.ops.export_scene.fbx(filepath=str(out/'SM_StallDoor.fbx'),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
for h in hinges:
 ob=leaves[h['name']]
 ob.location=(h['x'],-h['y'],0)
 ob.rotation_euler.z=-radians(h['yaw'])
(out/'stalls.json').write_text(json.dumps(hinges,indent=2))
(out/'restrooms.json').write_text(json.dumps(palette))
bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/'Blender'/'The Loop - Hinged Stalls.blend'),compress=True)
# Preserve all the other service counters with their original Unreal material keys.
bpy.ops.object.select_all(action='DESELECT')
table={v['name']:k for k,v in json.loads((out/'scene.json').read_text())['materials'].items()}
for ob in bpy.data.collections['Service'].objects:
 if ob.type!='MESH' or ob.hide_render:continue
 for slot in ob.material_slots:
  m=slot.material
  if m.name in table:m.name=table[m.name]
 ob.select_set(True)
bpy.ops.export_scene.fbx(filepath=str(out/'SM_ServiceCounters.fbx'),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
