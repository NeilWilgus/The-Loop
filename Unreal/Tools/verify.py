import unreal as u
from pathlib import Path
import json
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
d=json.loads((root/'SourceArt/scene.json').read_text())
assert u.get_editor_subsystem(u.LevelEditorSubsystem).load_level('/Game/Maps/TheLoop')
actors=u.get_editor_subsystem(u.EditorActorSubsystem).get_all_level_actors()
meshes=[a.static_mesh_component for a in actors if isinstance(a,u.StaticMeshActor)]
assigned=[c.get_material(i) for c in meshes for i in range(c.get_num_materials())]
report=dict(meshes=len(meshes),lights=sum(isinstance(a,u.Light) for a in actors),player_starts=[str(a.get_actor_location()) for a in actors if isinstance(a,u.PlayerStart)],slots=len(assigned),missing=[str(m) for m in assigned if not m or not m.get_path_name().startswith('/Game/Loop/')],materials=len(set(m.get_path_name() for m in assigned if m)),textures=len(u.EditorAssetLibrary.list_assets('/Game/Loop/Textures')))
(root/'Tools'/'verified.json').write_text(json.dumps(report,indent=1))
assert sum(c.static_mesh.get_name()=='SM_StallDoor' for c in meshes)==5
if any(c.static_mesh.get_name().startswith('SM_Upright_') for c in meshes):
 assert sum(c.static_mesh.get_name().startswith('SM_Upright_') for c in meshes)==5
extras=sum(len(list((root/'SourceArt').glob(pattern))) for pattern in ['DJ_*.png','Arcade*.png','GTE_Decals.png','GTE_Vintage.png'])
assert report['meshes']==len(d['meshes'])+7 and report['textures']==len(d['images'])+extras and not report['missing'] and report['player_starts'] and report['lights']>=len(d['lights'])+4
u.log('LOOP_VERIFIED')

