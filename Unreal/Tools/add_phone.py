from pathlib import Path
base=Path(__file__).resolve().parent
exec((base/'import_loop.py').read_text('utf-8-sig').split('try:\n log')[0])
d['meshes']=['SM_LobbyVintage']
d['images']=['GTE_Decals.png','GTE_Vintage.png']
d['materials'].update(json.loads((src/'phone.json').read_text()))
imports()
exec((base/'materials.py').read_text('utf-8-sig'))
assert editor.load_level(path)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
c=next(a for a in actors.get_all_level_actors() if a.get_actor_label()=='Loop | Lobby').static_mesh_component
mesh=get('/Game/Loop/Meshes/SM_LobbyVintage')
slots=[str(s.material_slot_name) for s in mesh.static_materials]
assert 'M_GTE_Decals' in slots and all('M_Loop_'+str(i) in slots for i in range(410,418)),slots
c.set_editor_property('override_materials',[])
c.set_static_mesh(mesh)
for i,n in enumerate(slots):c.set_material(i,finish(n))
mesh.get_editor_property('body_setup').set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
lib.save_loaded_asset(mesh,False)
actors.select_nothing()
assert editor.save_current_level()
exec((base/'verify.py').read_text('utf-8-sig'))

