from pathlib import Path
base=Path(__file__).resolve().parent
exec((base/'import_loop.py').read_text('utf-8-sig').split('try:\n log')[0])
d['meshes']=['SM_DJPlayer']
d['images']=[f.name for f in src.glob('DJ_*.png')]
imports()
exec((base/'materials.py').read_text('utf-8-sig'))
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
assert editor.load_level(path)
mesh=get('/Game/Loop/Meshes/SM_DJPlayer')
assert mesh
a=next((o for o in actors.get_all_level_actors() if o.get_actor_label()=='Loop | DJ player'),None)
if not a:a=actors.spawn_actor_from_class(u.StaticMeshActor,u.Vector())
a.set_actor_label('Loop | DJ player')
comp=a.static_mesh_component
comp.set_static_mesh(mesh)
comp.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
for i,slot in enumerate(mesh.static_materials):
 name=str(slot.material_slot_name)
 meter=name.startswith('Level_')
 if meter:
  j=int(name.split('_')[-1])
  color=([.02,1,.2] if j<3 else [1,.48,.04] if j==3 else [1,.02,.01])
 else:color=[1,1,1]
 d['materials'][name]=dict(name=name,tex='' if meter else 'DJ_'+name+'.png',color=color,alpha=1,metal=0.,rough=.8,glow=.06 if meter else 1.,mask=False)
 comp.set_material(i,finish(name))
assert editor.save_current_level()
log(('DJ READY',len(mesh.static_materials)))
