from pathlib import Path
import bpy,math,json,traceback
from math import sin,cos,pi
from mathutils import Vector,Matrix
out=Path(__file__).resolve().parents[1]/'SourceArt'
manifest={};library={}
def material(key,hex='ffffff',rough=.38,metal=0,glow=.06,tex=''):
 name='M_GTE_'+key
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

def photo_uv(a,b):
 return (a/548,1-b/770)

def map_plate(w,h,front_area,side_area):
 # Each plane gets its own UV island so no printed text, cord or furniture
 # from the reference wraps around the model when viewed from the side.
 for f,face in enumerate(ff):
  a,b,c,d=front_area if f==2 else side_area
  for k,index in enumerate(face):
   x,y,z=vv[index]
   u=(x-min(p[0] for p in vv))/w if f not in (3,5) else int(index in (2,3,6,7))
   v=(max(p[2] for p in vv)-z)/h if f>1 else int(index in (2,3,6,7))
   uv[f*4+k]=photo_uv(a+(c-a)*u,b+(d-b)*v)

def receiver_uv(start,first,last,bounds):
 a,b,c,d=bounds
 points=vv[first:last]
 low=[min(p[i] for p in points) for i in range(3)]
 high=[max(p[i] for p in points) for i in range(3)]
 k=sum(map(len,ff[:start]))
 for face in ff[start:]:
  for j in face:
   x,y,z=vv[j]
   u=(x-low[0])/(high[0]-low[0])
   v=(high[2]-z)/(high[2]-low[2])
   uv[k]=photo_uv(a+(c-a)*u,b+(d-b)*v)
   k+=1

def build():
 global parent
 lobby=bpy.data.collections['Lobby']
 old=bpy.data.objects['Coin telephone']
 origin=old.location.copy();angle=old.rotation_euler.copy()
 for o in list(lobby.objects):
  if o==old or (o.type=='FONT' and -12.05<o.location.y<-11.5):bpy.data.objects.remove(o,do_unlink=True)
 parent=bpy.data.objects.new('GTE coin telephone',None);lobby.objects.link(parent)
 parent.location=origin;parent.rotation_euler=angle
 enamel=material('Enamel','313742',.32,.28,.11)
 back=material('Back','262932',.4,.29,.085)
 rim=material('Rim','757d87',.31,.64,.1)
 steel=material('Plate','afb7c1',.37,.64,.17)
 chrome=material('Chrome','e3e5ea',.18,.85,.13)
 plastic=material('Receiver','1c1e25',.29,.03,.1)
 black=material('Recess','07080c',.53)
 ferrule=material('Collar','254e54',.36,.17)
 decal=material('Decals',rough=.43,glow=.23,tex='GTE_Decals.png')
 def photo(key,rough,metal,glow=.04):
  tint,amount={
   'Bakelite':('121721',.066),'Earpiece':('161a21',.16),
   'CastEnamel':('252e3b',.24),'RearEnamel':('242735',.36),
   'ScuffedSteel':('95a2b2',.34),'WornEdges':('515c6a',.27),
   'ReturnChrome':('9aa5af',.57)
  }[key]
  m=material(key,tint,rough,metal,glow,'GTE_Vintage.png')
  spec=manifest[m.name];spec['wear']=amount
  tree=m.node_tree
  bs=tree.nodes.get('Principled BSDF')
  tx=next(n for n in tree.nodes if n.type=='TEX_IMAGE')
  mix=tree.nodes.new('ShaderNodeMixRGB')
  mix.inputs[0].default_value=amount
  mix.inputs[1].default_value=(*spec['color'],1)
  mix.location=(-220,300)
  tree.links.new(tx.outputs[0],mix.inputs[2])
  for pin in ('Base Color','Emission Color'):tree.links.new(mix.outputs[0],bs.inputs[pin])
  return m
 shell=photo('CastEnamel',.44,.31)
 dark=photo('RearEnamel',.46,.24)
 polished=photo('ScuffedSteel',.29,.52,.125)
 edge=photo('WornEdges',.34,.44)
 grip=photo('Bakelite',.36,.02,.02)
 cup=photo('Earpiece',.28,.015,.022)
 returnMetal=photo('ReturnChrome',.26,.49,.075)
 enamelSide=(427,38,467,482)
 regions={
  'Rear casing':(dark,(475,62,509,644),(478,50,508,648)),
  'Upper shell':(shell,(406,31,422,510),enamelSide),
  'Vault':(shell,(367,514,420,562),(433,530,464,674)),
  'Vault door':(dark,(302,515,359,681),(246,526,258,643)),
  'Cash box':(shell,(304,524,352,672),(255,525,273,606)),
  'Faceplate lip':(edge,(396,61,406,469),(404,74,410,452)),
  'Brushed stainless':(polished,(338,178,401,381),(374,186,400,375)),
  'Dial bezel':(returnMetal,(354,182,369,224),(360,181,370,224)),
  'Coin return frame':(returnMetal,(371,568,411,686),(373,572,379,679)),
  'Return flap':(returnMetal,(380,576,403,638),(382,622,402,634)),
  'Return ledge':(edge,(377,672,403,681),(373,573,379,676)),
  'Cradle':(returnMetal,(309,189,347,213),(351,185,369,222)),
  'Cradle ear':(returnMetal,(351,185,369,222),(307,190,335,209)),
  'Switch hook bracket':(edge,(307,190,335,209),(351,185,369,222))
 }
 def plate(name,x,d,z,w,t,h,m,r):
  begin()
  if name in regions:
   m,q,side=regions[name]
   box(x,-d,z,w,t,h,m)
   map_plate(w,h,q,side)
  else:box(x,-d,z,w,t,h,m)
  finish(name,r)
 def cyl(x,d,z,r,l,m,n=32):rod((x,-d,z),(x,-d-l,z),r,m,n)
 def tag(x,d,z,w,h,q):front(decal,-d,z,w,h,rect(*q),(1024,2048),x)
 plate('Mount',0,.015,1.41,.226,.034,.778,black,.009)
 plate('Rear casing',0,.063,1.408,.26,.105,.81,back,.014)
 plate('Upper shell',0,.144,1.533,.268,.108,.568,enamel,.013)
 plate('Vault',0,.145,1.125,.264,.102,.245,enamel,.012)
 plate('Vault seam',0,.146,1.248,.251,.09,.008,black,.002)
 plate('Faceplate lip',0,.199,1.543,.246,.012,.511,rim,.005)
 plate('Brushed stainless',0,.206,1.543,.237,.007,.504,steel,.003)
 plate('Vault seal',-.034,.196,1.126,.165,.015,.219,black,.007)
 plate('Vault door',-.034,.204,1.126,.155,.026,.208,back,.011)
 plate('Cash box',-.034,.215,1.126,.144,.012,.198,enamel,.005)
 plate('Coin return frame',.08,.201,1.106,.056,.021,.137,chrome,.007)
 plate('Return recess',.08,.211,1.106,.045,.011,.119,black,.004)
 plate('Return flap',.08,.217,1.119,.04,.009,.082,steel,.003)
 plate('Return ledge',.08,.221,1.067,.046,.022,.008,chrome,.003)
 plate('Card trim',0,.212,1.684,.226,.009,.066,chrome,.003)
 plate('Dial card trim',0,.212,1.344,.222,.009,.09,chrome,.003)
 plate('Dial bezel',.033,.215,1.483,.096,.023,.13,chrome,.006)
 plate('Key well',.033,.227,1.483,.089,.006,.121,black,.002)
 plate('Incoming lamp',-.082,.216,1.757,.061,.02,.051,chrome,.006)
 plate('Switch hook bracket',-.054,.24,1.599,.089,.066,.033,rim,.006)
 for s in [-1,1]:
  plate('Cradle',-.054+s*.04,.265,1.615,.014,.066,.049,chrome,.006)
  plate('Cradle ear',-.054+s*.04,.292,1.632,.016,.017,.033,chrome,.006)
 begin()
 tag(0,.217,1.684,.219,.057,(0,0,1024,243))
 tag(0,.217,1.344,.216,.083,(0,270,1024,653))
 tag(-.082,.227,1.764,.052,.024,(0,661,1024,815))
 tag(.002,.2103,1.733,.079,.011,(0,830,1024,950))
 tag(.076,.2103,1.734,.065,.011,(0,966,1024,1127))
 tag(.08,.2225,1.093,.039,.012,(0,1930,1024,2048))
 cyl(-.082,.227,1.747,.008,.004,ferrule)
 cyl(-.082,.231,1.747,.005,.002,steel)
 cyl(-.022,.209,1.76,.021,.012,chrome)
 cyl(-.022,.221,1.76,.014,.01,rim)
 rod((-.022,-.232,1.76),(.029,-.232,1.764),.006,chrome)
 rod((.024,-.232,1.764),(.038,-.232,1.765),.009,back)
 for x,z,d in [(-.034,1.127,.221),(.093,1.404,.21)]:
  cyl(x,d,z,.011,.002,rim);cyl(x,d+.002,z,.008,.002,chrome)
  box(x,-d-.0046,z,.002,.001,.011,black)
 for s in [-1,1]:
  for z in [1.301,1.641,1.785]:
   cyl(s*.111,.209,z,.0036,.002,chrome,16)
   box(s*.111,-.2114,z,.004,.0006,.0008,black)
  for z,r in [(1.418,.016),(1.683,.005)]:
   rod((s*.132,-.142,z),(s*.135,-.142,z),r,rim)
   rod((s*.135,-.142,z),(s*.1355,-.142,z),r*.81,black)
 finish('Coin release and instructions')
 plate('Coin guide',.077,.212,1.763,.024,.008,.045,chrome,.003)
 plate('Coin slot',.077,.217,1.763,.005,.005,.035,black,.002)
 begin()
 for j in range(12):
  x=.033+.029*(j%3-1);z=1.526-.0285*(j//3)
  box(x,-.235,z,.026,.015,.025,steel)
 finish('Twelve metal keys',.003)
 begin()
 for j in range(12):
  x=.033+.029*(j%3-1);z=1.526-.0285*(j//3);u=256*(j%4);v=1140+260*(j//4)
  tag(x,.2427,z,.021,.019,(u,v,u+256,v+260))
 finish('Key markings')
 # Molded grip and flared receiver ends. Axis runs toward the wall.
 begin()
 rows=[]
 for i in range(45):
  t=i/44;f=sin(t*pi)
  z=1.372+.246*t;d=.298+.019*f
  rx=.024+.01*(1-f)**4;ry=.02+.009*(1-f)**4
  def sp(x):return math.copysign(abs(x)**.67,x)
  rows.append([(-.054+rx*sp(cos(k*pi/16)),-d+ry*sp(sin(k*pi/16)),z) for k in range(32)])
 loft(rows,grip)
 receiver_uv(0,0,len(vv),(250,208,273,348))
 for z in [1.373,1.618]:
  profile=[(.333,.009),(.329,.022),(.321,.031),(.306,.04),(.284,.043),(.267,.042),(.262,.044),(.256,.044),(.251,.04),(.249,.032)]
  start,first=len(ff),len(vv)
  loft([[(-.054+r*cos(i*pi/24),-d,z-r*sin(i*pi/24)) for i in range(48)] for d,r in profile],cup)
  receiver_uv(start,first,len(vv),(294,367,324,410) if z<1.5 else (284,157,312,187))
  cyl(-.054,.263,z,.0427,.0014,black,48)
  for k in range(9):
   a=k*pi/4
   cyl(-.054+.016*cos(a)*(k!=8),.248,z+.016*sin(a)*(k!=8),.002,.002,black,10)
 turn(-.054,-.297,1.288,[(0,.008),(.012,.009),(.033,.012),(.041,.014),(.045,.015),(.05,.015)],ferrule)
 finish('Molded handset')
 # Armored cable with individual metallic ribs along a hanging U.
 begin()
 points=[]
 for p0,p1,p2,p3 in [[(-.054,-.297,1.294),(-.04,-.307,1.045),(-.084,-.344,.83),(-.218,-.322,.827)],[(-.218,-.322,.827),(-.407,-.291,.82),(-.135,-.116,1.193),(-.135,-.116,1.391)]]:
  for i in range(101):
   if points and i==0:continue
   t=i/100
   points.append(sum((Vector(p)*w for p,w in zip([p0,p1,p2,p3],[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3])),Vector()))
 lengths=[0]
 for a,b in zip(points,points[1:]):lengths.append(lengths[-1]+(a-b).length)
 j=0;axis=Vector((1,0,0));rings=[]
 for i in range(int(lengths[-1]/.0013)):
  d=i*.0013
  while lengths[j+1]<d:j+=1
  t=(d-lengths[j])/(lengths[j+1]-lengths[j])
  p=points[j].lerp(points[j+1],t)
  tangent=(points[j+1]-points[j]).normalized()
  side=tangent.cross(axis).normalized();axis=side.cross(tangent).normalized()
  r=(.0048,.006,.0063,.006)[i%4]
  rings.append([p+r*(axis*cos(a*pi/7)+side*sin(a*pi/7)) for a in range(14)])
 loft(rings,chrome)
 rod((-.135,-.116,1.363),(-.135,-.116,1.406),.013,black)
 finish('Armored cable')
 bpy.context.view_layer.update()
 bpy.ops.wm.save_as_mainfile(filepath=str(out.parents[1]/'Blender'/'The Loop - Textured GTE.blend'),compress=True)
 table={v['name']:k for k,v in json.loads((out/'scene.json').read_text())['materials'].items()}
 bpy.ops.object.select_all(action='DESELECT')
 for ob in lobby.objects:
  if ob.type!='MESH':continue
  for slot in ob.material_slots:
   m=slot.material
   if m.name in table:m.name=table[m.name]
   assert m.name in manifest or m.name.startswith('M_Loop_'),m.name
  ob.select_set(True)
 bpy.context.view_layer.objects.active=parent.children[0]
 bpy.ops.export_scene.fbx(filepath=str(out/'SM_LobbyVintage.fbx'),use_selection=True,bake_anim=False,mesh_smooth_type='FACE',use_triangles=True,add_leaf_bones=False)
 (out/'phone.json').write_text(json.dumps(manifest,indent=1))
try:build()
except Exception:
 (out/'phone_error.txt').write_text(traceback.format_exc())
 raise
