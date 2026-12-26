from pathlib import Path
base=Path(__file__).resolve().parent
exec((base/'import_loop.py').read_text('utf-8-sig').split('try:\n log')[0])
d['meshes']=['SM_RestroomFixed','SM_StallDoor','SM_ServiceCounters']
d['images']=[]
d['materials'].update(json.loads((src/'restrooms.json').read_text()))
imports()
exec((base/'materials.py').read_text('utf-8-sig'))
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
assert editor.load_level(path)
mesh=get('/Game/Loop/Meshes/SM_RestroomFixed')
assert mesh
log(('restrooms',mesh.get_bounds()))
def place(cls,name,pos):
 label='Loop | Restrooms '+name
 obj=next((o for o in actors.get_all_level_actors() if o.get_actor_label()==label),None)
 if not obj:obj=actors.spawn_actor_from_class(cls,pos)
 obj.set_actor_label(label)
 return obj
comp=place(u.StaticMeshActor,'fixtures',u.Vector()).static_mesh_component
comp.set_editor_property('override_materials',[])
comp.set_static_mesh(mesh)
for i,s in enumerate(mesh.static_materials):
 comp.set_material(i,finish(str(s.material_slot_name)))
mesh.get_editor_property('body_setup').set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
lib.save_loaded_asset(mesh,False)
door=get('/Game/Loop/Meshes/SM_StallDoor')
log(('stall mesh',door.get_bounds()))
assert abs(door.get_bounds().origin.x-41.8)<2
door.get_editor_property('body_setup').set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
lib.save_loaded_asset(door,False)
for h in json.loads((src/'stalls.json').read_text()):
 pos=u.Vector(h['x']*100,h['y']*100,0)
 a=place(u.StaticMeshActor,h['name'],pos)
 c=a.static_mesh_component
 c.set_mobility(u.ComponentMobility.MOVABLE)
 c.set_static_mesh(door)
 for i,s in enumerate(door.static_materials):c.set_material(i,finish(str(s.material_slot_name)))
 a.set_actor_location_and_rotation(pos,u.Rotator(0,0,h['yaw']),False,True)
counters=get('/Game/Loop/Meshes/SM_ServiceCounters')
service=next(a for a in actors.get_all_level_actors() if a.get_actor_label()=='Loop | Service').static_mesh_component
service.set_editor_property('override_materials',[])
service.set_static_mesh(counters)
for i,s in enumerate(counters.static_materials):
 service.set_material(i,finish(str(s.material_slot_name)))
counters.get_editor_property('body_setup').set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
lib.save_loaded_asset(counters,False)
for name,y in [('Men',511),('Women',1011)]:
 for tag,x,dy,z,power,r in [('overhead',278,228,344,16,365),('vanity',342,32,219,4,185)]:
  c=place(u.PointLight,name+' '+tag,u.Vector(x,y+dy,z)).light_component
  c.set_mobility(u.ComponentMobility.MOVABLE)
  c.set_light_color(u.LinearColor(.93,.986,1.,1))
  c.set_intensity(power)
  c.set_attenuation_radius(r)
  c.set_cast_shadows(True)
  c.set_editor_property('source_radius',14.)
  if tag=='vanity':c.set_editor_property('specular_scale',0.)
actors.select_nothing()
assert editor.save_current_level()
log(('RESTROOMS READY',len(mesh.static_materials)))
exec((base/'verify.py').read_text('utf-8-sig'))
