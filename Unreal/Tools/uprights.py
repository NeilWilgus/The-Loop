"""Five custom upright cabinets, laid out in the original scene's local frames."""
import bpy,math,json,traceback
from math import pi,cos,sin,sqrt
from mathutils import Vector,Matrix
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'SourceArt'
manifest={};catalog={};library={}
def material(key,hex='ffffff',rough=.38,metal=0,glow=.06,tex=''):
 name='M_Cab_'+key
 if name in library:return library[name]
 color=[(i/255)**2.2 for i in bytes.fromhex(hex)]
 manifest[name]=dict(name=key,color=color,metal=metal,glow=glow,rough=rough,tex=tex,alpha=1,mask=False)
 m=bpy.data.materials.new(name);m.use_nodes=True;library[name]=m
 t=m.node_tree;b=t.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*color,1)),('Emission Color',(*color,1)),('Metallic',metal),('Roughness',rough),('Emission Strength',glow)]:b.inputs[k].default_value=v
 if tex:
  tx=t.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(out/tex),check_existing=True)
  if not tx.image.packed_file:tx.image.pack()
  tx.location=(-450,300)
  for k in ('Base Color','Emission Color'):t.links.new(tx.outputs[0],b.inputs[k])
 return m
def art(tag,amt=.37):
 tex=('T_Loop_%03d'%tag+('.png' if tag==11 else '.jpg')) if isinstance(tag,int) else 'Arcade'+tag+'.png'
 return material('Ink'+str(tag)+'_'+str(round(amt*100)),rough=.32 if amt<1 else .21,glow=amt,tex=tex)
body=material('Laminate','19191e',.4);black=material('Shadow','07070c',.55);rubber=material('Tband','34343e',.24)
nickel=material('Nickel','bfc5ce',.23,.82);steel=material('Gunmetal','53535b',.33,.57)
red=material('Cherry','fa231a',.21,0,.32);amber=material('Honey','ffae10',.22,0,.42)
blue=material('Blue','134cca',.22,0,.27);aqua=material('BlueShell','3799bc',.37,0,.14)
white=material('Ivory','ede4cd',.28);green=material('Green','29a64a',.22,0,.28)
bulb=material('CoinLight','ff350b',.24,0,2.5);gold=material('Gold','ffdd68',.28,0,.6)
glass=material('Glass','111527',.12,.32)
def begin():
 global vv,ff,mi,sm,uv,mats
 vv=[];ff=[];mi=[];sm=[];uv=[];mats=[]
def emit(v,f,m,s=False,coords=None):
 if m not in mats:mats.append(m)
 k=len(vv);vv.extend(v)
 for face in f:
  ff.append([k+j for j in face]);mi.append(mats.index(m));sm.append(s)
  if coords:uv.extend(coords[j] for j in face)
  else:uv.extend([(cos(j*2*pi/len(face)),sin(j*2*pi/len(face))) for j in range(len(face))])
def finish(name,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(vv,[],ff)
 for m in mats:me.materials.append(m)
 for f,i,s in zip(me.polygons,mi,sm):f.material_index=i;f.use_smooth=s
 layer=me.uv_layers.new();layer.data.foreach_set('uv',[a for p in uv for a in p])
 ob=bpy.data.objects.new(parent.name+' | '+name,me);parent.users_collection[0].objects.link(ob);ob.parent=parent
 if bevel:
  mod=ob.modifiers.new('Edge radius','BEVEL');mod.width=bevel;mod.segments=3;mod.harden_normals=True;mod.use_clamp_overlap=False
  ob.modifiers.new('Panel normals','WEIGHTED_NORMAL')
def box(x,y,z,w,d,h,m,ax=0):
 M=Matrix.Rotation(ax,3,'X')
 pts=[Vector((x,y,z))+M@Vector((i*w/2,j*d/2,k*h/2)) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 emit(pts,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m)
def loft(rows,m,s=True):
 n=len(rows[0]);faces=[]
 for j in range(len(rows)-1):
  for i in range(n):
   a=j*n;b=a+n;h=(i+1)%n;faces.append((a+i,a+h,b+h,b+i))
 emit(sum(rows,[]),faces,m,s)
 for r in (rows[0][::-1],rows[-1]):emit(r,[range(n)],m)
def rod(a,b,r,m,n=16):
 d=(Vector(b)-Vector(a)).normalized();X=d.orthogonal().normalized()*r;Y=d.cross(X)
 loft([[Vector(p)+X*cos(i*2*pi/n)+Y*sin(i*2*pi/n) for i in range(n)] for p in (a,b)],m)
def turn(x,y,z,profile,m,n=28):
 loft([[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),z+h) for i in range(n)] for h,r in profile],m)
def joystick(x,y,col):
 z=1.035
 turn(x,y,z,[(0,.035),(.003,.036),(.005,.034),(.006,.015)],black)
 turn(x,y,z,[(.005,.011),(.012,.01),(.014,.007),(.066,.007)],nickel)
 turn(x,y,z,[(.074-.026*cos(i*pi/18),.026*sin(i*pi/18)) for i in range(1,18)],col,36)
def button(x,y,col,r=.018):
 z=1.035
 turn(x,y,z,[(0,r*1.14),(.003,r*1.14),(.005,r),(.006,r*.79)],black)
 turn(x,y,z,[(.005,r*.82),(.01,r*.82),(.013,r*.71),(.013,r*.57),(.011,r*.36),(.011,r*.08)],col)
def rect(x,y,X,Y):return [(x,y),(X,y),(X,Y),(x,Y)]
def patch(m,points,q=None,size=(1,1),n=10,warp=None,flip=False):
 q=q or rect(0,0,*size)
 def interp(c,u,v):return [a*(1-u)*(1-v)+b*u*(1-v)+d*(1-u)*v+e*u*v for a,b,e,d in zip(*c)]
 vs=[];uvs=[];fs=[]
 for j in range(n+1):
  for i in range(n+1):
   u=i/n;v=j/n
   p=interp(points,u,v)
   if warp:p=warp(p,u,v)
   vs.append(p);a,b=interp(q,u,v);uvs.append((a/size[0],1-b/size[1]))
   if i*j:
    k=len(vs)-1;face=(k-n-2,k-1,k,k-n-1)
    fs.append(face[::-1] if flip else face)
 emit(vs,fs,m,True,uvs)
def front(m,y,z,w,h,q=None,size=(1,1),x=0):
 patch(m,[(x+dx*w/2,y,z+dz*h/2) for dx,dz in [(-1,1),(1,1),(1,-1),(-1,-1)]],q,size)
def side(m,ya,yb,za,zb,q,size):
 for s in [-1,1]:
  a,b=(ya,yb) if s==1 else (yb,ya)
  patch(m,[(s*(W/2+.0009),y,z) for y,z in [(a,zb),(b,zb),(b,za),(a,za)]],q,size,18,flip=s<0)
def rounded(path):
 pts=[]
 for i,pt in enumerate(path):
  a,b,c=Vector(path[i-1]),Vector(pt),Vector(path[(i+1)%len(path)])
  r=min(.036,.35*(a-b).length,.35*(c-b).length)
  p=b+(a-b).normalized()*r;q=b+(c-b).normalized()*r
  for j in range(6):
   t=j/5;pts.append(tuple((1-t)**2*p+2*(1-t)*t*b+t*t*q))
 return pts
def cabinet(i):
 global W
 multi=i==4;gal=i==2;dl=i==1;sinistar=i==3;bike=i==0
 W=[.703,.731,.641,.699,.974][i];w=W-.044
 shell=aqua if bike else body;trim=white if bike else rubber
 fy=[-.366,-.408,-.399,-.385,-.417][i]
 my=[-.399,-.436,-.417,-.428,.115][i]
 paths=[
 [(-.365,.75),(-.44,.83),(-.461,1.04),(-.311,1.145),(-.257,1.232),(-.22,1.525),(-.397,1.641)],
 [(-.407,.835),(-.477,.94),(-.477,1.052),(-.389,1.22),(-.302,1.495),(-.302,1.604),(-.44,1.664)],
 [(-.399,.82),(-.418,.884),(-.486,1.037)]+[(-.486+.187*(1-(1-j/18)**2),1.037+.613*j/18) for j in range(1,19)],
 [(-.384,.844),(-.477,.923),(-.48,1.045),(-.342,1.135),(-.24,1.53),(-.265,1.578),(-.434,1.664)],
 [(-.417,.856),(-.49,.973),(-.49,1.044),(-.173,1.095),(.101,1.532)]]
 if gal:my=-.298
 top=1.898 if not multi else 1.826
 outline=rounded([(fy,.02)]+paths[i]+[(my-.008,top),(.112 if not multi else .3,top-.006),(.26 if not multi else .38,top-.034),(.435,top-.129),(.435,.036),(.393,.02)])
 begin()
 for s in (-1,1):
  loft([[(x,y,z) for y,z in reversed(outline)] for x in (s*(W/2-.011)-.011,s*(W/2-.011)+.011)],shell,False)
  # continuous edge band round the curved cheek
  rings=[]
  for j,(y,z) in enumerate(outline):
   p=Vector(outline[j-1]);q=Vector(outline[(j+1)%len(outline)]);dy,dz=(q-p).normalized()
   rings.append([(s*(W/2-.011)+.0125*cos(t*pi/7),y-.0068*dz*sin(t*pi/7),z+.0068*dy*sin(t*pi/7)) for t in range(14)])
  loft(rings+[rings[0]],trim)
 finish('Profile and T molding')
 begin()
 box(0,.011,.046,W-.024,.77,.082,black)
 box(0,.411,.907,w,.042,1.727,body)
 box(0,fy+.017,.498,w,.031,.884,shell)
 box(0,fy-.002,.096,w,.015,.057,rubber)
 box(0,(.349+my)/2,top-.057,w,.349-my,.058,black)
 box(0,.382,1.22,w,.042,.71,black)
 # Control housing and rolled lip
 frontY=-.477 if not bike else -.452
 backY=-.149 if not multi else -.105
 box(0,(frontY+backY)/2,.982,w,backY-frontY,.104,body)
 box(0,frontY+.006,.977,w,.022,.115,shell)
 box(0,frontY-.005,.922,w,.018,.014,rubber)
 box(0,frontY-.002,1.031,w,.018,.014,trim)
 box(0,fy+.038,.923,w,.196,.061,black)
 # Boxed illuminated header and rails
 mh=[.184,.193,.205,.207,.267][i]
 mz=top-.045-mh/2
 box(0,my+.071,mz,w,.135,mh+.035,black)
 for s in (-1,1):box(0,my-.004,mz+s*(mh/2+.009),w,.032,.021,rubber)
 box(0,my+.104,mz-mh/2-.048,w,.225,.048,black)
 for s in (-1,1):
  for y in [-.282,.31]:box(s*(W/2-.062),y,.014,.07,.072,.026,black)
 finish('Joinery',.0035)
 begin()
 headers=[('Bike',None,(1,1)),(9,rect(291,69,622,160),(900,1200)),('Reference',[(453,55),(734,74),(734,177),(457,166)],(1080,1080)),(13,[(88,46),(514,10),(510,148),(80,161)],(600,800)),(15,[(85,47),(409,73),(412,241),(97,244)],(741,1280))]
 tag,q,sz=headers[i]
 front(art(tag,[1.22,1.45,1.28,1.75,.82][i]),my-.002,mz,w-.007,mh,q,sz)
 if gal:
  ref=art('Reference',.5)
  front(ref,fy-.005,.303,w-.006,.35,[(503,792),(767,733),(767,918),(504,989)],(1080,1080))
  side(ref,-.244,.358,.666,1.796,[(306,84),(428,68),(441,730),(318,661)],(1080,1080))
  front(ref,frontY-.007,.977,w-.009,.09,[(512,529),(786,509),(779,547),(509,583)],(1080,1080))
  for s in (-1,1):
   box(s*(w/2-.074),my+.011,1.596,.086,.072,.007,rubber)
 elif bike:
  side(art(8,.48),-.188,.343,.925,1.752,[(751,107),(946,119),(897,493),(736,567)],(980,980))
  for j in range(9):box(-.215+j*.012,frontY-.006,.976,.005,.006,.086-.009*abs(j-4),black)
 elif dl:
  side(art(10,.46),-.247,.344,.692,1.679,[(64,84),(105,100),(110,213),(66,194)],(270,307))
  front(art(9,.58),frontY-.007,.977,w-.009,.09,rect(272,628,628,679),(900,1200))
  box(0,-.206,1.538,w,.114,.204,black)
  front(art(9,.72),-.265,1.535,w-.07,.181,rect(302,227,613,373),(900,1200))
 elif sinistar:
  side(art(14,.58),-.201,.382,.691,1.582,[(363,187),(494,198),(484,483),(344,477)],(515,800))
  side(art(14,.58),-.331,.38,.213,.666,[(266,511),(478,486),(466,752),(267,765)],(515,800))
  front(art(13,.52),frontY-.007,.977,w-.009,.092,[(78,571),(484,639),(475,719),(79,646)],(600,800))
 else:
  side(art(16,.53),-.365,.383,.072,.978,[(115,502),(475,727),(451,1204),(112,973)],(756,1280))
  front(art(15,.52),fy-.006,.818,w-.044,.174,[(353,674),(681,603),(673,707),(362,771)],(741,1280))
 # Graphic control overlays
 tag,q,sz=['Vs','Sword','Flight','Circuit','Dungeon'][i],None,(1,1)
 patch(art(tag,.61),[(-w/2,backY,1.035),(w/2,backY,1.035),(w/2,frontY+.009,1.035),(-w/2,frontY+.009,1.035)],q,sz)
 # Monitor cradle, offset bezel and convex glass tube
 tilt=[.44,.74,.83,.26,.693][i]
 sh=[.37,.328,.468,.452,.413][i];sw=[.486,.43,.352,.342,.558][i]
 length=[.594,.534,.684,.591,.641][i]
 by=backY-.046
 N=Vector((0,-cos(tilt),sin(tilt)));up=Vector((0,sin(tilt),cos(tilt)))
 center=Vector((0,by,1.049))+up*(length/2)
 def local(x,h,d):return center+Vector((x,0,0))+up*h+N*d
 def screenbox(x,h,d,a,b,t,m):box(*local(x,h,d),a,t,b,m,-tilt)
 screenbox(0,0,-.054,w,length,.102,black)
 for s in (-1,1):
  screenbox(s*(w+sw)/4,0,.009,(w-sw)/2,length,.026,body)
  screenbox(0,s*(length+sh)/4,.009,sw,(length-sh)/2,.026,body)
  screenbox(s*(sw/2+.004),0,.022,.012,sh+.018,.012,rubber)
  screenbox(0,s*(sh/2+.004),.022,sw,.013,.012,rubber)
  if sinistar or gal:
   a,b=sorted([s*(w/2-.006),s*(sw/2+.012)])
   q=(rect(150,215,206,490) if s<0 else rect(441,216,501,513)) if sinistar else rect(271,371,331,398)
   patch(art(13 if sinistar else 11,.4),[local(x,h,.023) for x,h in [(a,sh/2),(b,sh/2),(b,-sh/2),(a,-sh/2)]],q,(600,800) if sinistar else (596,1080))
 face=[local(x*sw/2,h*sh/2,.003) for x,h in [(-1,1),(1,1),(1,-1),(-1,-1)]]
 patch(art([8,'Castle','Fleet','Orbit','Maze'][i],1.85),face,rect(0,328,435,649) if bike else None,(980,980) if bike else (1,1),32,lambda p,u,v:Vector(p)+N*.019*(1-((2*u-1)**2+(2*v-1)**2)/2))
 # Fill behind tube up to underside of header.
 topedge=local(0,length/2,-.016)
 if topedge.z<mz-mh/2:box(0,topedge.y+.012,(topedge.z+mz-mh/2)/2,w,.024,mz-mh/2-topedge.z+.01,black)
 if multi:
  for x in [-.36,-.325,-.29,.29,.325,.36]:
   for s in (-1,1):rod((x,my-.004,mz+s*.11),(x,my-.01,mz+s*.11),.004,steel,10)
 finish('Printed panels and curved CRT')
 begin()
 if gal:
  joystick(-.122,-.307,red);button(.081,-.313,red)
  for j in [0,1]:button(.219,-.245-j*.109,amber)
 elif dl:
  joystick(0,-.366,red)
  for s in (-1,1):button(s*.17,-.35,red)
  for y in [-.345,-.415]:button(-.278,y,white)
 elif sinistar:
  joystick(-.019,-.287,red)
  for s in [-1,1]:
   for x,y,c in [(.118,-.205,blue),(.178,-.273,amber),(.127,-.368,red)]:button(-.019+s*x,y,c)
 elif bike:
  for x in [-.158,.158]:
   joystick(x-.074,-.323,black);button(x+.025,-.327,red);button(x+.089,-.304,black)
  button(-.035,-.19,blue);button(.035,-.19,green)
 else:
  for j,(x,y) in enumerate([(-.294,-.212),(-.09,-.344),(.183,-.347),(.313,-.185)]):
   joystick(x,y,black)
   for k in [0,1]:button(x+(.109 if j==3 else -.096),y-.075*k,black)
 for s in (-1,1):
  for y in (frontY+.034,backY-.015):rod((s*(w/2-.02),y,1.034),(s*(w/2-.02),y,1.04),.005,nickel)
  for z in [mz-mh/2-.008,mz+mh/2+.008]:rod((s*(w/2-.03),my-.022,z),(s*(w/2-.03),my-.018,z),.004,nickel)
 finish('Lathed controls')
 for x in ([-.202,.202] if multi else [0]):
  begin()
  z=.527 if multi else .655
  box(x,fy-.009,z,.314,.026,.315,black);box(x,fy-.026,z,.296,.017,.299,steel)
  box(x,fy-.036,z,.286,.013,.288,body)
  for s in [-1,1]:
   for t in [-1,1]:box(x+s*.069,fy-.049,z+t*.077,.069,.027,.065,black)
   box(x+s*.069,fy-.062,z+.077,.054,.015,.054,nickel)
   box(x+s*.069,fy-.072,z+.077,.04,.009,.044,bulb)
   box(x+s*.069,fy-.078,z+.077,.006,.006,.031,black)
   box(x+s*.069,fy-.061,z-.077,.056,.012,.047,steel)
   box(x+s*.069,fy-.069,z-.077,.05,.012,.037,black)
   box(x+s*.069,fy-.075,z-.06,.057,.02,.009,rubber)
  if multi:
   box(x,fy-.019,.245,.307,.038,.229,steel);box(x,fy-.04,.245,.292,.013,.212,body)
  finish('Coin housing',.0028)
  begin()
  for s in (-1,1):
   for t in (-1,1):rod((x+s*.127,fy-.043,z+t*.127),(x+s*.127,fy-.047,z+t*.127),.004,nickel)
   for t in [0,1]:rod((x+s*.07,fy-.043,z-.002),(x+s*.07,fy-.056-t*.006,z-.002),.011-t*.004,nickel)
   front(art('Plate',1.18),fy-.044,z+.08,.037,.032,rect(52,34,154,132),(1024,256),x+s*.126)
  for zz in ([z,.243] if multi else [z]):
   rod((x+.117,fy-.042,zz),(x+.117,fy-.056,zz),.014,nickel)
   box(x+.117,fy-.057,zz,.004,.003,.017,black)
  front(art('Plate',.65),fy-.044,z,.102,.035,rect(352,76,672,184),(1024,256),x)
  finish('Locks and coin labels')
def build():
 global parent
 for i,(name,key) in enumerate(zip(['Excitebike',"Dragon's Lair",'Galaga','Sinistar','Gauntlet II'],['Excitebike','Dragon_s_Lair','Galaga','Sinistar','Gauntlet_II'])):
  parent=bpy.data.objects[name]
  for child in list(parent.children_recursive):bpy.data.objects.remove(child,do_unlink=True)
  cabinet(i)
  bpy.ops.object.select_all(action='DESELECT')
  for ob in parent.children:ob.select_set(True)
  bpy.context.view_layer.objects.active=parent.children[0]
  target='SM_Upright_'+key+'_Deluxe'
  catalog['SM_'+key]=target
  bpy.ops.export_scene.fbx(filepath=str(out/(target+'.fbx')),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
 (out/'uprights.json').write_text(json.dumps(dict(materials=manifest,models=catalog),indent=1))
 bpy.ops.wm.save_as_mainfile(filepath=str(out.parents[1]/'Blender'/'The Loop - Arcade Uprights.blend'),compress=True)
try:build()
except Exception:
 (out/'upright_error.txt').write_text(traceback.format_exc())
 raise

