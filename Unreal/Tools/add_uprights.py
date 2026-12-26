from pathlib import Path
base=Path(__file__).resolve().parent
exec((base/'import_loop.py').read_text('utf-8-sig').split('try:\n log')[0])
data=json.loads((src/'uprights.json').read_text())
d['meshes']=list(data['models'].values())
d['images']=[f.name for f in src.glob('Arcade*.png')]
d['materials'].update(data['materials'])
imports()
exec((base/'materials.py').read_text('utf-8-sig'))
assert editor.load_level(path)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
lookup={a.get_actor_label():a for a in actors.get_all_level_actors()}
for key,target in data['models'].items():
 c=lookup['Loop | '+key[3:]].static_mesh_component
 mesh=get('/Game/Loop/Meshes/'+target)
 assert mesh and len(mesh.static_materials)>8
 log((target,mesh.get_bounds(),len(mesh.static_materials)))
 c.set_editor_property('override_materials',[])
 c.set_static_mesh(mesh)
 for i,slot in enumerate(mesh.static_materials):
  c.set_material(i,finish(str(slot.material_slot_name)))
 mesh.get_editor_property('body_setup').set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
 lib.save_loaded_asset(mesh,False)
actors.select_nothing()
assert editor.save_current_level()
exec((base/'verify.py').read_text('utf-8-sig'))
