import bpy,bmesh,json,math,sys,os
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
root=Path(__file__).resolve().parent
revised='--revised' in sys.argv
arcade='--arcade' in sys.argv
src=json.loads((root/('revised.json' if revised else 'scene.json')).read_text('utf8'))
settings=src['settings']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='The Loop | Valparaiso'
sc.unit_settings.scale_length=1
def enum(obj,prop,key):
 return next(i.identifier for i in obj.bl_rna.properties[prop].enum_items if i.identifier.lower()==key.lower())
sc.unit_settings.system=enum(sc.unit_settings,'system','metric')
try:sc.render.engine='CYCLES'
except TypeError:print('Cycles unavailable')
sc.cycles.samples=40
sc.cycles.use_denoising=True
sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Night');sc.world.color=(.008,.009,.018)
sc.view_settings.exposure=-1.45
groups={}
def link(o,group):
 if group not in groups:
  col=bpy.data.collections.new(group)
  sc.collection.children.link(col);groups[group]=col
 groups[group].objects.link(o)
 return o
def color(c):
 if c=='white':c='#ffffff'
 return tuple((v/255)**2.2 for v in bytes.fromhex(c.lstrip('#')))
materials={}
def mat(key,mode):
 if (key,mode) in materials:return materials[key,mode]
 m=bpy.data.materials.new(key+' '+mode);materials[key,mode]=m
 m.use_nodes=True;n=m.node_tree.nodes;connect=m.node_tree.links.new
 bs=next(q for q in n if q.type=='BSDF_PRINCIPLED')
 def put(k,v):bs.inputs[k].default_value=v
 def node(typ,x,y):
  v=n.new(typ);v.location=(x,y);return v
 put('Roughness',.55)
 if key.startswith('#') or key=='white':
  rgba=(*color(key),1)
  put('Base Color',rgba);m.diffuse_color=rgba
  if mode=='glow':
   put('Emission Color',rgba);put('Emission Strength',2 if key=='#a48c70' else 2.8)
 else:
  path=root/(key+'.png') if key!='Carpet' else root.parent/'images'/'carpet.png'
  tx=node('ShaderNodeTexImage',-720,220);tx.image=bpy.data.images.load(str(path),check_existing=True)
  if key=='Emblem':
   sep=node('ShaderNodeSeparateXYZ',-430,240);connect(tx.outputs[0],sep.inputs[0])
   ramp=node('ShaderNodeValToRGB',-180,380);connect(sep.outputs[0],ramp.inputs[0])
   f=ramp.color_ramp.elements
   f[0].position=.064;f[0].color=(.006,.06,.65,0)
   f[1].position=.355;f[1].color=(.7,.79,.94,1)
   f.new(.09).color=(.006,.06,.65,1);f.new(.335).color=(.006,.06,.65,1)
   connect(ramp.outputs[1],bs.inputs['Alpha']);connect(ramp.outputs[0],bs.inputs['Base Color'])
   connect(ramp.outputs[0],bs.inputs['Emission Color']);put('Emission Strength',.42);put('Metallic',.84);put('Roughness',.28)
  else:
   connect(tx.outputs[0],bs.inputs['Base Color'])
   if mode=='glow' or key=='Carpet':
    connect(tx.outputs[0],bs.inputs['Emission Color']);put('Emission Strength',1.5 if mode=='glow' else .022)
  if key in ('Carpet','Umber','Camel','Ceiling','Ceramic','Pine'):
   bump=node('ShaderNodeBump',-270,-330);bump.inputs['Distance'].default_value=.002;bump.inputs['Strength'].default_value=.31
   if key=='Carpet':
    noise=node('ShaderNodeTexNoise',-610,-280);noise.inputs['Scale'].default_value=700
    coord=node('ShaderNodeTexCoord',-920,-330);connect(coord.outputs['UV'],noise.inputs[0]);connect(noise.outputs[0],bump.inputs['Height'])
   else:connect(tx.outputs[0],bump.inputs['Height'])
   connect(bump.outputs[0],bs.inputs['Normal']);put('Roughness',.88 if key not in ('Pine','Ceramic') else .37)
 if mode=='ice':
  noise=node('ShaderNodeTexNoise',-640,-120);noise.inputs['Scale'].default_value=2.6
  coord=node('ShaderNodeTexCoord',-930,-120);connect(coord.outputs['Object'],noise.inputs[0])
  ramp=node('ShaderNodeValToRGB',-340,-100);connect(noise.outputs[0],ramp.inputs[0])
  for el,val in zip(ramp.color_ramp.elements,[.035,.155]):el.color=(val,val,val,1)
  connect(ramp.outputs[0],bs.inputs['Roughness'])
 if mode=='mirror':put('Metallic',1);put('Roughness',.075)
 return m
parts=defaultdict(list)
for tag,*part in src['meshes']:
 if not (arcade and tag.startswith('Walls/') and tag!='Walls/Entry'):parts[tag].append(part)
if arcade:
 for tag,*part in json.loads((root/'joined-walls.json').read_text('utf8')):parts[tag].append(part)
for tag,items in parts.items():
 group,name=tag.split('/',1)
 if arcade and group=='Arcade':continue
 if arcade and tag=='Service/Skate rental':items=items[-10:-5]+items[-4:]
 if arcade and tag in ('Service/DJ console','Service/Concessions'):items=items[:1]
 verts=[];faces=[];uvs=[];indices=[];slots=[]
 for key,mode,pos,uv,ix in items:
  if revised and group=='Bench':key,mode='Umber','lit'
  if revised and group=='Locker row' and key=='#29333d':key='#313133'
  m=mat(key,mode)
  if revised and key=='Umber':m.diffuse_color=(*color('#78432c'),1)
  if m not in slots:slots.append(m)
  remap={};local=[]
  for j in range(0,len(pos),3):
   x,h,z=pos[j:j+3];point=(x,-z,h)
   if point not in remap:remap[point]=len(verts);verts.append(point)
   local.append(remap[point])
  ix=ix or list(range(len(local)))
  for j in range(0,len(ix),3):
   tri=ix[j:j+3]
   if tag in ('Floor/Carpet','Floor/Epoxy','Floor/Stage'):tri=tri[::-1]
   f=[local[k] for k in tri]
   if len(set(f))!=3:continue
   faces.append(f);indices.append(slots.index(m));uvs.extend([uv[2*k:2*k+2] for k in tri])
 center=Vector([(min(a)+max(a))/2 for a in zip(*verts)])
 me=bpy.data.meshes.new(name);me.from_pydata([Vector(v)-center for v in verts],[],faces)
 for m in slots:me.materials.append(m)
 me.polygons.foreach_set('material_index',indices)
 uv=me.uv_layers.new(name='UVMap')
 uv.data.foreach_set('uv',[v for pair in uvs for v in pair])
 me.validate();me.update()
 o=link(bpy.data.objects.new(name,me),group);o.location=center
 if group in ['Booth','Locker row','Arcade','Service','Walls']:
  mod=o.modifiers.new('Edge softness',enum(bpy.types.Modifier,'type','bevel'));mod.width=.006;mod.segments=3
def sphere(name,pos,r,m,group,seg=12):
 me=bpy.data.meshes.new(name);bm=bmesh.new()
 bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r,calc_uvs=True)
 bm.to_mesh(me);bm.free();me.materials.append(m)
 o=link(bpy.data.objects.new(name,me),group);o.location=pos;return o
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,kind,pos,c,power,size=.3,target=None):
 typ=enum(bpy.types.Light,'type',kind)
 data=bpy.data.lights.new(name,typ);data.color=color(c);data.energy=power
 o=link(bpy.data.objects.new(name,data),'Lighting');o.location=pos
 if kind=='area':data.size=size
 else:data.shadow_soft_size=size
 if target:aim(o,target)
 return o
for i,(x,h,z) in enumerate(settings['mirrorBalls']):
 ball=sphere('Faceted mirror '+str(i+1),(x,-z,h),.336,mat('#eef2ff','mirror'),'Disco',44)
 for shade in ['#212239','#48507a','#8794a9','#c4ddea']:
  ball.data.materials.append(mat(shade,'mirror'))
 ball.data.materials.append(mat('#d4eaff','glow'))
 for poly in ball.data.polygons:
  poly.material_index=5 if (poly.index*137%79)<6 else (poly.index*211%47)%5
 for j,c in enumerate(['#9a57ff','#ff426b','#499aff','#ffa748']):
  a=math.pi*j/2
  lamp('Disco wash','point',(x+2*math.cos(a),-z+2*math.sin(a),3.05),c,22,.62)
for x,z,c,k,phase in src['bulbs']:
 bulb=mat('#'+c,'glow')
 if revised:
  bulb=bulb.copy()
  bs=next(n for n in bulb.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Emission Strength'].driver_add('default_value').driver.expression=f'0.12+9*(0.5+0.5*cos(frame*{5.1/sc.render.fps}-{k*1.257+phase*math.pi/3}))**3'
 sphere('Bulb',(x,-z,3.2976),.082,bulb,'Bulbs')
for j,(x,h,z) in enumerate(settings['spotlights']):
 c=settings['gels'][j];pos=(x,-z,h);target=(x+3*math.cos(j*2.4),-z+3*math.sin(j*2.4),-.2032)
 o=lamp('Rotating spot '+str(j+1),'spot',pos,c,850,.055,target);o.data.spot_size=.37;o.data.spot_blend=.55
 if revised:
  o.rotation_euler=(.85,0,0)
  o.driver_add('rotation_euler',0).driver.expression=f'.85+.095*sin(frame*{.47/sc.render.fps}+{j*2.4})'
  o.driver_add('rotation_euler',2).driver.expression=f'{j*2.4}+frame*{(-1)**j*(.44+.027*j)/sc.render.fps}'
 sphere('Spot housing',Vector(pos)+Vector((0,0,.19)),.162,mat('#191720','lit'),'Disco')
for x,z in settings['blacklights']:lamp('Blacklight','area',(x,-z,3.35),'#9230ff',28,1.25)
for x in [2.4384+4.8768*i for i in range(7)]:
 for z in [3.048+6.096*i for i in range(11)]:
  if (x>25 and z>16) or (x<6 and 14<z<27):continue
  lamp('House','area',(x,-z,3.52),'#ffdea7' if z<24 else '#aaaaff',32 if z<24 else 2,1.26)
for name,pos,target in [('Rink',(11,-28,1.43),(10,-45,1.85)),('Arcade',(5.3,-20.5,1.5),(2,-17,1.35)),('Booths',(16,-20,1.6),(9,-13,1.3)),('Stage',(1.1,-68.7,2.82),(11,-42,1.5))]:
 ca=bpy.data.cameras.new(name);ca.lens=21;o=link(bpy.data.objects.new(name,ca),'Cameras');o.location=pos;aim(o,target)
 if name=='Rink':sc.camera=o
if arcade:
 for script in ('arcade.py','details.py','cabinet_detail.py','lobby.py','showcases.py','fountains.py','entry_floor.py','double_doors.py','memorabilia.py','lacing.py','speed_skates.py','suede.py','changer.py','hockey.py','menu.py','slush.py','dj_glass.py'):exec(compile((root/script).read_text('utf-8-sig'),script,'exec'))
if arcade:
 exec(compile((root/'booth_update.py').read_text('utf-8-sig'),'booth_update.py','exec'),{'__file__':str(root/'booth_update.py')})
for im in bpy.data.images:
 if im.filepath:im.pack();im.filepath='//../'+Path(im.filepath).relative_to(root.parent).as_posix()
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.overlay.show_overlays=False
  v.shading.color_type=enum(v.shading,'color_type','texture')
  v.region_3d.view_perspective=enum(v.region_3d,'view_perspective','camera')
exec((root/'mirror_lights.py').read_text(encoding='utf-8-sig'))
sc['Source plan']='JSON/The Loop - Cafeteria.json' if arcade else 'JSON/The Loop - Revised Rink.json' if revised else 'JSON/The Loop - Locker Ramp.json'
sc['Plan coordinates']='(x, y) -> (x, -y, elevation) in meters'
bpy.context.view_layer.update()
print('Built',len(sc.objects),len(materials),'materials',len(bpy.data.images),'images')
sc.render.filepath='//../images/Blender rink.png'
scenes=root.parent/'Blender'
dest=scenes/'The Loop.blend'
if revised:
 dest=scenes/'The Loop - Revised Rink.blend'
 sc.render.filepath='//../images/Revised rink.png'
if arcade:dest=scenes/'The Loop - East Arcade Build.blend'
if dest.exists():
 if '--refine' in sys.argv:dest=root/'Refined.blend'
 elif '--update-arcade' not in sys.argv or not arcade:raise FileExistsError(dest)
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)


