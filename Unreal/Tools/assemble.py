exec((root/'Tools'/'materials.py').read_text('utf-8-sig'))
import math
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
assert editor.load_level(path)
def spawn(cls,pos,label,rot=None):
 actor=actors.spawn_actor_from_class(cls,pos,rot or u.Rotator())
 assert actor,label
 actor.set_actor_label('Loop | '+label)
 return actor
def put(obj,prop,value):
 try:obj.set_editor_property(prop,value)
 except Exception as exc:log(('optional',prop,str(exc)[:180]))
meshes={}
uprights=json.loads((src/'uprights.json').read_text()) if (src/'uprights.json').exists() else {}
d['materials'].update(uprights.get('materials',{}))
for key in d['meshes']:
 mesh=get('/Game/Loop/Meshes/'+key)
 if key=='SM_Lobby' and get('/Game/Loop/Meshes/SM_LobbyVintage'):
  mesh=get('/Game/Loop/Meshes/SM_LobbyVintage')
  d['materials'].update(json.loads((src/'phone.json').read_text()))
 if key in uprights.get('models',{}):
  mesh=get('/Game/Loop/Meshes/'+uprights['models'][key]) or mesh
 if key=='SM_Service' and get('/Game/Loop/Meshes/SM_RestroomFixed'):
  mesh=get('/Game/Loop/Meshes/SM_ServiceCounters')
 assert mesh,key
 meshes[key]=mesh
# Establish the FBX axis conversion from a known off-center landmark.
origin=meshes['SM_Faceted_mirror_1'].get_bounds().origin
swap=abs(origin.x)>abs(origin.y)
sx=1 if origin.x>0 else -1
sy=1 if origin.y>0 else -1
def pos(x,y,z):
 if swap:x,y=y,x
 return u.Vector(sx*x*100,sy*y*100,z*100)
def direction(x,y,z):
 return u.MathLibrary.find_look_at_rotation(u.Vector(),pos(x,y,z))
log(('landmark',origin,swap,sx,sy))
expected=pos(10.125,36.5,2.95)
assert abs(expected.x-origin.x)<2 and abs(expected.y-origin.y)<2 and abs(expected.z-origin.z)<2
for a in actors.get_all_level_actors():
 if a.get_actor_label().startswith('Loop | ') and not a.get_actor_label().startswith(('Loop | DJ player','Loop | Restrooms ')):actors.destroy_actor(a)
for key,mesh in meshes.items():
 actor=spawn(u.StaticMeshActor,u.Vector(),key[3:])
 comp=actor.static_mesh_component
 comp.set_static_mesh(mesh)
 for i,slot in enumerate(mesh.static_materials):
  n=str(slot.material_slot_name)
  if n not in d['materials']:n=str(slot.imported_material_slot_name)
  assert n in d['materials'],(key,n)
  comp.set_material(i,finish(n))
 if key.startswith(('SM_Floor','SM_Walls','SM_Bench','SM_Booth','SM_Service','SM_Locker','SM_Ceiling','SM_Door')):
  body=mesh.get_editor_property('body_setup')
  if body:
   body.set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
   lib.save_loaded_asset(mesh,False)
 log(('placed',key,len(instances)))
start=pos(10.125,28.7,1.43)
facing=direction(.07,1,.05)
spawn(u.PlayerStart,start,'Rink entrance',facing)
assert editor.save_current_level()
log('geometry saved')
for j,L in enumerate(d['lights']):
 x,y,z=L['xyz'];spot=L['kind']=='SPOT'
 dx,dy,dz=L['direction']
 a=spawn(u.SpotLight if spot else u.PointLight,pos(x,-y,z-.09),L['name'],direction(dx,-dy,dz))
 c=a.light_component
 c.set_mobility(u.ComponentMobility.MOVABLE)
 c.set_cast_shadows(False)
 c.set_light_color(u.LinearColor(*L['rgb'],1))
 c.set_intensity(min(1800,L['watts']*1.1) if spot else min(64,L['watts']*.6))
 c.set_attenuation_radius(1100 if spot else (540 if L['name'].startswith('House') else 365))
 if spot:
  c.set_outer_cone_angle(math.degrees(L['cone'])*.5)
  c.set_inner_cone_angle(math.degrees(L['cone'])*.29)
pp=spawn(u.PostProcessVolume,pos(10,40,1),'Rink exposure')
put(pp,'unbound',True)
st=pp.get_editor_property('settings')
for prop,val in [('auto_exposure_min_brightness',1.),('auto_exposure_max_brightness',1.),('auto_exposure_bias',0.),('bloom_intensity',.36),('motion_blur_amount',0.)]:
 put(st,'override_'+prop,True);put(st,prop,val)
pp.set_editor_property('settings',st)
actors.select_nothing()
assert editor.save_current_level()
log(('LOOP_READY',len(actors.get_all_level_actors()),len(instances),start,facing))

