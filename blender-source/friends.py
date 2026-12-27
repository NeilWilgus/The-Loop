from pathlib import Path
import bpy as b,traceback
base=Path(__file__).resolve().parent
root=base.parent
log=(base/'friends.log').open('w')
def status(*args):print(*args,file=log,flush=True)
names=['Mike','Billy','Scott']
# Build from Neil's rig and geometry helpers, changing only the personal features.
haircode="""
 import random
 rng=random.Random(1988)
 if idx==0:
  ball('Crop',(0,.022,1.488),(.155,.151,.121),hair)
  ball('Taper',(0,.079,1.42),(.137,.094,.111),hair)
  for j in range(5):
   a=.22+j*.292
   count=round(23*sin(a))
   for i in range(count):
    u=(i+j*.48)*2*pi/count
    r=rng.uniform(.022,.037)
    ball('Curl',(.142*sin(a)*cos(u),.02+.133*sin(a)*sin(u),1.493+.108*cos(a)),(r,r*.97,r*.94),hair,n=12)
  for s in (-1,1):
   for j in range(5):ball('Short curls',(s*.138,.08-.034*j,1.45-.028*cos(j)),(.022,.032,.045),hair,n=12)
 elif idx==1:
  ball('Feathered crown',(0,.025,1.50),(.177,.17,.148),hair)
  ball('Nape',(0,.096,1.381),(.145,.109,.138),hair)
  for s in (-1,1):
   for i in range(5):
    ball('Feathered sides',(s*(.126+.016*sin(i)),.124-i*.039,1.389+i*.021),(.042,.071,.115),hair,.45,'X')
  for i in range(8):
   x=(i-3.5)*.037
   ball('Swept bangs',(x,-.137+.065*(x/.13)**2,1.515+.011*sin(2*i)),(.044,.055,.094),hair,.34+.29*sin(i))
 else:
  ball('Crown',(0,.026,1.482),(.16,.153,.134),hair)
  ball('Nape',(0,.083,1.403),(.135,.094,.118),hair)
  for s in (-1,1):
   ball('Taper',(s*.125,-.016,1.455),(.031,.112,.086),hair)
  for i in range(7):
   x=(i-3)*.039
   ball('Short fringe',(x,-.104+.048*(x/.12)**2,1.51+.007*cos(i*3)),(.042,.052,.064),hair,-.43+.14*sin(i))
"""
clothes="""
 fabric=mat('Jacket' if idx==0 else 'Oxford' if idx==1 else 'Polo',['406680','f5f4e9','83cdea'][idx])
 def pattern(m,kind):
  t=m.node_tree
  new=t.nodes.new; wire=t.links.new
  coords=new('ShaderNodeTexCoord')
  sep=new('ShaderNodeSeparateXYZ');wire(coords.outputs['Generated'],sep.inputs[0])
  mix=new('ShaderNodeMixRGB');mix.inputs[1].default_value=m.diffuse_color
  if kind==0:
   noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=17;noise.inputs['Detail'].default_value=6
   wire(coords.outputs['Generated'],noise.inputs[0])
   ramp=new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.36;ramp.color_ramp.elements[1].position=.64
   wire(noise.outputs[0],ramp.inputs[0]);wire(ramp.outputs[0],mix.inputs[0])
   mix.inputs[2].default_value=(.20,.37,.47,1)
  elif kind==1:
   wave=new('ShaderNodeTexWave');wave.inputs['Scale'].default_value=5;wave.inputs['Distortion'].default_value=.24
   wire(coords.outputs['Generated'],wave.inputs[0])
   step=new('ShaderNodeMath');step.operation='GREATER_THAN';step.inputs[1].default_value=.89
   wire(wave.outputs[0],step.inputs[0]);wire(step.outputs[0],mix.inputs[0])
   mix.inputs[2].default_value=(.37,.55,.52,1)
  else:
   step=new('ShaderNodeMath');step.operation='COMPARE';step.inputs[1].default_value=.36;step.inputs[2].default_value=.167
   wire(sep.outputs['Z'],step.inputs[0]);wire(step.outputs[0],mix.inputs[0])
   mix.inputs[2].default_value=(.99,.85,.205,1)
  wire(mix.outputs[0],next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'])
 pattern(fabric,idx)
 trim=mat('Collar trim',['345472','edece3','589cca'][idx])
 undershirt=mat('Apricot tee','f6c786')
 shirt.data.materials[0]=undershirt if idx==0 else fabric
 shirt.name=['Peach undershirt','Pinstripe shirt','Colour block polo'][idx]
 def torso(p):
  a=min(1,max(0,(p[2]-.815)/.135))
  return {'Spine':a,'Pelvis':1-a}
 if idx==0:
  v=[];f=[]
  for j,(z,a,d) in enumerate(rows):
   for i in range(45):
    ang=.42+(2*pi-.84)*i/44
    v.append(((a+.013)*sin(ang),-(d+.013)*cos(ang),z+(.01 if j>=6 else -.008)))
    h=len(v)-1
    if i and j:f.append((h-46,h-45,h,h-1))
  jacket=geo('Open acid wash jacket',v,f,fabric,2,torso)
  jacket.modifiers.new('Denim weight','SOLIDIFY').thickness=.005
  for s in (-1,1):ball('Denim shoulder',(s*.102,0,1.127),(.079,.088,.053),fabric)
  for j in (3,4,5,6):
   x,y,z=v[j*45];ball('Brass snap',(x+.008,y-.003,z),(.006,.004,.006),gold)
 else:
  tube('Placket',[(0,-d-.001,z) for z,a,d in rows[4:]],.008,trim)
  for z,y in [(1.12,-.097),(1.049,-.106),(.982,-.104)]:
   ball('Button',(0,y-.003,z),(.006,.004,.006),eye)
 for s in (-1,1):
  pts=[(s*x,y,z) for x,y,z in [(.012,-.064,1.164),(.064,-.03,1.187),(.111,-.084,1.132),(.072,-.119,1.078),(.052,-.11,1.133)]]
  collar=geo('Point collar',pts,[(0,1,4),(1,2,4),(2,3,4)],trim)
  collar.modifiers.new('Fold','SOLIDIFY').thickness=.005
  bv=collar.modifiers.new('Edge','BEVEL');bv.width=.002;bv.segments=3
 tube('Neck band',[(.058*cos(i*pi/20),.053*sin(i*pi/20),1.17+.012*sin(i*pi/20)) for i in range(42)],.009,trim)
"""
sleeves="""
  if idx!=2:
   def elbow(p):
    a=min(1,max(0,(p[2]-.875)/.09))
    return {'Arm'+k:a,'Forearm'+k:1-a}
   loft('Long sleeve',[(z,r,r,s*x,0) for z,r,x in [(.791,.05,.26),(.819,.06,.252),(.844,.069,.246),(.868,.062,.238),(.92,.061,.226),(.99,.069,.203),(1.045,.073,.19),(1.106,.09,.16),(1.149,.079,.129),(1.159,.046,.111)]],fabric,2,elbow)
   rod((s*.263,0,.793),(s*.252,0,.838),.059,trim,'Wrist cuff')
"""
loopshirt="""
 fabric=mat('Light blue cotton','8dd2f5',.78)
 trim=mat('Crew neck rib','68b3de')
 shirt.data.materials[0]=fabric
 shirt.name='The Loop | staff blue tee'
 ink=fabric.copy();ink.name='The Loop | blue screen print'
 shirt.data.materials.append(ink)
 t=ink.node_tree
 tex=t.nodes.new('ShaderNodeTexImage')
 tex.image=b.data.images.load(str(root/'images'/'loop.png'));tex.image.pack();tex.extension='EXTEND'
 mix=t.nodes.new('ShaderNodeMixRGB')
 mix.inputs[1].default_value=(.006,.034,.28,1)
 mix.inputs[2].default_value=fabric.diffuse_color
 coords=t.nodes.new('ShaderNodeTexCoord')
 sep=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(coords.outputs['UV'],sep.inputs[0])
 mask=t.nodes.new('ShaderNodeMath');mask.operation='LESS_THAN';mask.inputs[1].default_value=.332
 t.links.new(sep.outputs['Y'],mask.inputs[0])
 combine=t.nodes.new('ShaderNodeMath');combine.operation='MAXIMUM'
 t.links.new(tex.outputs[0],combine.inputs[0]);t.links.new(mask.outputs[0],combine.inputs[1])
 t.links.new(combine.outputs[0],mix.inputs[0])
 t.links.new(mix.outputs[0],next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED').inputs['Base Color'])
 uv=shirt.data.uv_layers.new()
 for p in shirt.data.polygons:
  if p.center.y<-.015:
   p.material_index=1
   for i in p.loop_indices:
    x,y,z=shirt.data.vertices[shirt.data.loops[i].vertex_index].co
    uv.data[i].uv=(.5+atan2(x*.73,-y)*.50,.52+(z-1.01)*4.65)
 tube('Crew neck',[(.058*cos(i*pi/20),.053*sin(i*pi/20),1.17+.012*sin(i*pi/20)) for i in range(42)],.009,trim)
"""
def build(idx,name):
 code=(base/'neil_build.py').read_text('utf-8-sig')
 code=code[:code.index(" status('saved')")]
 code=code[:code.index("log=")]+code[code.index("def run()"):]
 code=code[:code.index(" ball('Hair cap'")]+haircode+code[code.index(" bone='Spine'"):]
 code=code[:code.index(" # Map the original")]+(loopshirt if idx==2 else clothes)+code[code.index(" bone='Pelvis'"):]
 code=code.replace("],white,2,24)","],fabric,2,24)").replace(".0715,white",".0715,trim")
 start=code.index("  def elbow(p):")
 short="""  tube('Sleeve',[(x*s,0,z) for x,z in [(.097,1.122),(.144,1.11),(.183,1.07),(.206,1.014),(.21,1.006)]],[.077,.09,.078,.071,.071],fabric,2,24)
  tube('Sleeve hem',[(x*s,0,z) for x,z in [(.203,1.022),(.205,1.018),(.21,1.008),(.211,1.006)]],.0715,trim,1,24)
"""
 code=code[:start]+(short if idx==2 else '')+code[code.index("  rod((.176*s"):]
 if idx==0:
  code=code.replace("Labeda speed boot","Rental high top").replace("(.217,.065,.073,.008),(.231,.065,.074,.008)","(.207,.069,.079,.006),(.249,.071,.08,.006)").replace("(.198,.078),(.20,.089),(.206,.09),(.256,.09),(.262,.087),(.263,.078)","(.237,.078),(.24,.089),(.244,.09),(.29,.09),(.296,.087),(.297,.078)").replace("(.2,.067,.067","(.244,.067,.067").replace("range(7):\n   y,z","range(9):\n   y,z").replace("(-.071,.19)]","(-.071,.19),(-.07,.207),(-.07,.224)]").replace(".034,.079,.036",".041,.077,.036").replace(".078,.081,.023",".076,.081,.015")

 code=code.replace("  if s==-1:",sleeves+"  if s==-1 and idx==0:")
 code=code.replace("x+.009","x+[.013,-.012,-.008][idx]").replace("x+.006,-.161","x+[.010,-.015,-.011][idx],-.161")
 code=code.replace("z=1.275+.002*t*t+.0008*t+offset","z=1.285+.015*t*t+.005*t+offset")
 code=code.replace("smile(mouth,.038,0,.005)",["smile(mouth,.067,0,.041);smile(eye,.058,-.003,.026)","smile(mouth,.038,0,.012)","smile(mouth,.052,0,.021);smile(eye,.044,-.003,.013)"][idx])
 code=code.replace(".128,.133","[.139,.126,.118][idx],.133").replace(".087,.10","[.096,.084,.077][idx],.10")
 code=code.replace("if m==eye","if m==eye").replace("-.14*sin(phase)-.13","-.12*sin(phase)+[.23,-.19,-.27][idx]").replace(".57*cos(t)","[.7,.44,.52][idx]*cos(t)").replace("-.47+.23","[-.59,-.38,-.51][idx]+.23")
 code=code.replace("phase=2*pi*(f-1)","phase=2*pi*(f-1+[8,19,28][idx])")
 for token,colors in [('412428',['492e22','30201b','241b20']),('93cfef',['bf8854','93cfef','faf9ec']),('732795',['ed7021','732795','2978bd']),('702b8d',['f7f5eb','702b8d','245080']),('446191',['415769','3c4b68','5e80a2']),('f6a475',['fab78a','f2b188','df9263'])]:
  code=code.replace(token,colors[idx])
 code=code.replace('Neil',name).replace('Purple urethane','Urethane').replace(" sc.frame_set(3)"," rig.scale=([1.01,1.045,.966][idx],)*3\n rig['photo']='Picture5.png | '+['left','center','right'][idx]\n sc.frame_set(3)")
 exec(compile(code+'\nrun()','skater','exec'),dict(globals(),idx=idx,name=name))
 status('Saved',name)
def append(name):
 with b.data.libraries.load(str(root/'Blender'/('The Loop - '+name+'.blend')),link=False) as (src,dst):
  dst.collections=[name+' | 1988']
 col=dst.collections[0];b.context.scene.collection.children.link(col)
 return next(o for o in col.objects if o.type=='ARMATURE')
def group():
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/'The Loop - Neil on the Rink.blend'))
 sc=b.context.scene
 path=b.data.objects['Neil | 30 second circuit']
 for name,x,y in zip(names,[-1.5,-.5,.5],[.15,-.15,.24]):
  rig=append(name);rig.parent=path;rig.location=(x,y,0)
 b.data.objects['Neil | Skate rig'].location=(1.5,0,0)
 from mathutils import Vector
 cam=sc.camera;cam.location=(0,-5.4,1.13);cam.rotation_euler=(Vector((0,0,.79))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=39
 for key in ('Face','Rim'):
  o=b.data.objects['Neil | '+key];o.data.size=4.6;o.data.energy*=4
 sc.render.resolution_x=1500;sc.render.resolution_y=680;sc.render.resolution_percentage=100
 sc.render.filepath='//../images/Friends at The Loop.png'
 sc.frame_set(8)
 dest=str(root/'Blender'/'The Loop - Friends.blend')
 b.ops.wm.save_as_mainfile(filepath=dest)
 b.ops.wm.open_mainfile(filepath=dest)
 sc=b.context.scene
 rigs=[b.data.objects[n+' | Skate rig'] for n in names+['Neil']]
 for f in list(range(1,38))+[180,360,540,721]:
  sc.frame_set(f)
  for rig in rigs:
   z=min((rig.matrix_world@p.head).z for p in rig.pose.bones if p.name.startswith('Axle'))-.036*rig.scale.x
   assert abs(z+.2032)<.0002,(f,rig.name,z)
 status('Verified all four rigs')
 sc.frame_set(8);sc.cycles.samples=6;sc.cycles.max_bounces=4
 sc.render.filepath=str(root/'images'/'Friends at The Loop.png')
 b.ops.render.render(write_still=True)
 status('Rink rendered')
def portrait():
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/'The Loop - Billy.blend'))
 sc=b.context.scene
 append('Mike').location.x=-1
 append('Scott').location.x=1
 from mathutils import Vector
 cam=sc.camera;cam.location=(0,-6,1.2);cam.rotation_euler=(Vector((0,0,.79))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=3.16
 sc.render.resolution_x=1350;sc.render.resolution_y=800;sc.cycles.samples=8;sc.frame_set(8)
 sc.render.filepath=str(root/'images'/'Mike Billy Scott.png')
 b.ops.render.render(write_still=True)
 status('Portrait rendered')
try:
 for idx,name in enumerate(names):build(idx,name)
 portrait()
 group()
except Exception:
 traceback.print_exc(file=log);log.flush();raise

